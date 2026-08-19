# Multi-stage production build for EcoTrack Full-Stack Web & API Server
FROM node:20-alpine AS builder

WORKDIR /app

# Copy root and package files
COPY package.json ./
COPY client/package.json ./client/
COPY server/package.json ./server/

# Install dependencies
RUN npm --prefix server install
RUN npm --prefix client install

# Copy source files
COPY . .

# Generate Prisma Client & Build Client & Server
RUN npm --prefix server run db:generate
RUN npm --prefix client run build
RUN npm --prefix server run build

# Production Runner Stage
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=5000

# Copy built artifacts and production dependencies
COPY package.json ./
COPY --from=builder /app/server/package.json ./server/
COPY --from=builder /app/server/node_modules ./server/node_modules
COPY --from=builder /app/server/dist ./server/dist
COPY --from=builder /app/server/prisma ./server/prisma
COPY --from=builder /app/client/dist ./client/dist

# Expose production port
EXPOSE 5000

# Push schema if SQLite or run migrations on startup
CMD ["sh", "-c", "npm --prefix server run db:push && node server/dist/server.js"]

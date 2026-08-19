import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes';
import activityRoutes from './routes/activityRoutes';
import dashboardRoutes from './routes/dashboardRoutes';
import analyticsRoutes from './routes/analyticsRoutes';
import challengeRoutes from './routes/challengeRoutes';
import rewardRoutes from './routes/rewardRoutes';
import leaderboardRoutes from './routes/leaderboardRoutes';
import achievementRoutes from './routes/achievementRoutes';
import notificationRoutes from './routes/notificationRoutes';
import adminRoutes from './routes/adminRoutes';
import { errorHandler } from './middleware/errorHandler';

import path from 'path';
import fs from 'fs';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Request logger for troubleshooting
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

// API Status / Healthcheck
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'EcoTrack API'
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/activities', activityRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/challenges', challengeRoutes);
app.use('/api/rewards', rewardRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/achievements', achievementRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);

// Static Client Serving (Production Web & PWA)
const possibleClientDistPaths = [
  path.resolve(__dirname, '../../client/dist'),
  path.resolve(__dirname, '../client/dist'),
  path.resolve(process.cwd(), 'client/dist'),
  path.resolve(process.cwd(), '../client/dist')
];

let clientDistPath = possibleClientDistPaths.find((p) => fs.existsSync(p));

if (clientDistPath) {
  console.log(`📦 Serving static client build from: ${clientDistPath}`);
  app.use(express.static(clientDistPath));

  // SPA Fallback for all non-API routes
  app.get('*', (req, res, next) => {
    if (req.originalUrl.startsWith('/api')) {
      return next();
    }
    res.sendFile(path.join(clientDistPath!, 'index.html'));
  });
} else {
  // Root API Welcome / Status when client is not built
  app.get('/', (req, res) => {
    res.send(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>EcoTrack API Server</title>
          <style>
            body { font-family: system-ui, -apple-system, sans-serif; background: #F5F9F5; color: #172018; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; }
            .card { background: white; padding: 2.5rem; border-radius: 1.5rem; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.05); border: 1px solid #DCFCE7; text-align: center; max-width: 480px; }
            h1 { color: #166534; margin: 0 0 0.5rem 0; }
            p { color: #4B5563; font-size: 0.95rem; line-height: 1.5; }
            .badge { display: inline-block; background: #DCFCE7; color: #166534; padding: 0.25rem 0.75rem; border-radius: 9999px; font-weight: bold; font-size: 0.75rem; margin-bottom: 1rem; }
            .btn { display: inline-block; background: #166534; color: white; text-decoration: none; padding: 0.75rem 1.5rem; border-radius: 0.75rem; font-weight: bold; font-size: 0.9rem; margin-top: 1.5rem; transition: background 0.2s; }
            .btn:hover { background: #14532d; }
            .endpoints { text-align: left; background: #F9FAFB; padding: 1rem; border-radius: 0.75rem; font-size: 0.8rem; margin-top: 1rem; font-family: monospace; }
          </style>
        </head>
        <body>
          <div class="card">
            <div class="badge">🟢 Backend API Active</div>
            <h1>EcoTrack Server</h1>
            <p>The backend REST API is running and healthy on port 5000.</p>
            <p>To use the <strong>EcoTrack Web Application</strong>, open the frontend:</p>
            <a href="http://localhost:5173" class="btn">Open EcoTrack App (Port 5173) →</a>
            <div class="endpoints">
              <strong>Key Endpoints:</strong><br>
              GET /api/health<br>
              POST /api/auth/login<br>
              GET /api/dashboard<br>
              GET /api/challenges
            </div>
          </div>
        </body>
      </html>
    `);
  });
}

// Error Handler
app.use(errorHandler);

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`🌿 EcoTrack Server running on http://localhost:${PORT}`);
  });
}

export default app;

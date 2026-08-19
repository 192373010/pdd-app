# EcoTrack — Carbon Tracking & Rewards Platform MVP

EcoTrack is a modern, full-stack sustainability platform that empowers individuals to measure their everyday carbon footprint, discover high-impact reduction opportunities, participate in gamified challenges, earn Eco Points, and redeem simulated rewards.

---

## 🌟 Product Vision & Core Loop

```text
Track  →  Understand  →  Reduce  →  Earn  →  Reward
```

1. **Track**: Log commutes, residential electricity, dietary choices, shopping habits, and waste recycling.
2. **Understand**: Automated server-side calculations show your exact estimated **kg CO₂e** emissions based on verified lifecycle factors.
3. **Reduce**: Uncover actionable insights (e.g. *"Switching to public transit saves 2.4 kg CO₂e daily"*).
4. **Earn**: Gain Eco Points for verified or green choices (walking, cycling, vegan meals, recycling).
5. **Reward**: Redeem points for sustainable store vouchers, tree donations, and eco discounts.

---

## 🚀 Technology Stack

### Frontend
- **Framework**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS (Custom `#166534`, `#10B981`, `#F5F9F5` design system)
- **Charts & Visuals**: Recharts, Canvas Confetti
- **Icons**: Lucide React
- **Routing**: React Router v6

### Backend
- **Runtime**: Node.js + Express + TypeScript
- **ORM & Database**: Prisma ORM (SQLite for zero-config local run / PostgreSQL ready)
- **Authentication**: JWT & Bcrypt password hashing
- **Validation**: Zod schema validation

---

## 📂 Project Structure

```text
PDD APP/
├── client/                     # Frontend React SPA
│   ├── src/
│   │   ├── components/         # Modals, Badges, StatCards, Navbar, Sidebar, Dropdowns
│   │   ├── context/            # AuthContext with persistent session
│   │   ├── layouts/            # AppLayout (Sidebar+Mobile) & AuthLayout
│   │   ├── pages/              # 12+ Pages (Dashboard, Track, History, Analytics, etc.)
│   │   ├── services/           # Axios API client with token interceptor
│   │   ├── types/              # TypeScript interfaces
│   │   ├── App.tsx             # Routes configuration
│   │   └── main.tsx
│   ├── tailwind.config.js      # EcoTrack custom color tokens
│   └── package.json
│
├── server/                     # Backend Node/Express API
│   ├── src/
│   │   ├── controllers/        # Auth, Activities, Dashboard, Challenges, Rewards, etc.
│   │   ├── middleware/         # JWT Auth, Error Handler, Zod validation
│   │   ├── routes/             # RESTful API endpoints
│   │   ├── services/           # CarbonEngine & GamificationEngine
│   │   └── server.ts
│   ├── prisma/
│   │   ├── schema.prisma       # Database schema
│   │   └── seed.ts             # Demo data generator
│   ├── tests/                  # Jest test suite for carbon calculations
│   └── package.json
│
├── README.md
├── .env.example
└── package.json
```

---

## ⚡ Quick Start & Setup

### 1. Install Dependencies
```bash
# In server directory
cd server
npm install

# In client directory
cd ../client
npm install
```

### 2. Set Up Database & Seed Data
```bash
cd server
npm run db:setup
```
This generates the Prisma client, creates the database schema, and seeds realistic demo data (34 emission factors, 9 achievements, 8 challenges, 8 rewards, and 5 demo users).

### 3. Run Development Servers
```bash
# From root directory:
npm run dev
```
Or start individually:
- **Backend API**: `cd server && npm run dev` (Runs on `http://localhost:5000`)
- **Frontend App**: `cd client && npm run dev` (Runs on `http://localhost:5173`)

---

## 🔑 Demo Accounts

Quick 1-click fill buttons are available on the `/login` page:

| Account Type | Email | Password | Details |
| :--- | :--- | :--- | :--- |
| **Demo User** | `demo@ecotrack.app` | `password123` | Alex Rivera — Green Guardian (1,240 pts, 16 activities) |
| **Admin User** | `admin@ecotrack.app` | `password123` | Elena Vance — Planet Protector (5,320 pts, Admin privileges) |

---

## 🧪 Running Tests

Run the test suite covering the carbon calculation engine, emission factors, and gamification tiers:
```bash
cd server
npm test
```

---

## 📡 Key REST API Endpoints

### Authentication
- `POST /api/auth/register` — Register a new account (+50 bonus points)
- `POST /api/auth/login` — Sign in and obtain JWT
- `GET  /api/auth/me` — Current user profile and level status
- `PUT  /api/auth/profile` — Update name, country, avatar

### Carbon Activities
- `POST /api/activities/preview` — Real-time estimated emissions & points calculation
- `POST /api/activities` — Log a new activity (transport, electricity, food, shopping, waste)
- `GET  /api/activities` — Searchable & filterable history with pagination
- `DELETE /api/activities/:id` — Delete activity with transactional points adjustment

### Dashboard & Analytics
- `GET  /api/dashboard` — Aggregated stats, 7d/30d trends, donut breakdown, today's tip
- `GET  /api/analytics/overview` — Monthly bar charts, comparisons, personal insights

### Challenges & Rewards
- `GET  /api/challenges` — List active, available, and completed challenges
- `POST /api/challenges/:id/join` — Join a challenge
- `POST /api/challenges/:id/progress` — Update progress
- `POST /api/challenges/:id/claim` — Claim points reward
- `GET  /api/rewards` — Catalog of simulated rewards
- `POST /api/rewards/:id/redeem` — Deduct points & generate unique voucher code

### Community & Gamification
- `GET  /api/leaderboard` — Rankings with Global, Weekly, Monthly, Friends tabs
- `GET  /api/achievements` — Unlocked vs locked badges with progress bars
- `GET  /api/notifications` — Notification inbox & mark read

---

## 🌿 Carbon Calculation Engine Methodology

EcoTrack uses the standard formula:
$$\text{CO}_2\text{e} = \text{Activity Quantity} \times \text{Emission Factor}$$

Emission factors are stored in the database with labeled citations (DEFRA 2024, EPA eGRID 2024, IPCC, WRAP, Our World in Data). Green sustainable actions (walking, cycling, public transit, plant meals, recycling) also calculate **Carbon Saved** against conventional fossil baselines.

---

## 📄 License
MIT © 2026 EcoTrack Platform.

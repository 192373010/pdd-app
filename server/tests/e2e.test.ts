import request from 'supertest';
import app from '../src/server';
import prisma from '../src/utils/db';

describe('EcoTrack End-to-End API Integration Suite', () => {
  let userToken: string;
  let userId: string;
  let adminToken: string;
  let challengeId: string;
  let rewardId: string;
  let createdActivityId: string;

  beforeAll(async () => {
    // Ensure DB has factors, challenges, rewards from seed
    const c = await prisma.challenge.findFirst({ where: { active: true } });
    if (c) challengeId = c.id;

    const r = await prisma.reward.findFirst({ where: { active: true } });
    if (r) rewardId = r.id;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('1. Authentication Flow', () => {
    const testEmail = `testuser_${Date.now()}@ecotrack.app`;

    test('POST /api/auth/register - registers new user with +50 welcome points', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Green Tester',
          email: testEmail,
          password: 'password123',
          country: 'United States'
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.token).toBeDefined();
      expect(res.body.user.ecoPoints).toBe(50);
      expect(res.body.user.levelInfo.level).toBe('Seed');

      userToken = res.body.token;
      userId = res.body.user.id;
    });

    test('POST /api/auth/login - authenticates registered user', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: testEmail,
          password: 'password123'
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.token).toBeDefined();
    });

    test('POST /api/auth/login - authenticates seeded admin', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'admin@ecotrack.app',
          password: 'password123'
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.user.role).toBe('ADMIN');
      adminToken = res.body.token;
    });

    test('GET /api/auth/me - gets authenticated user profile', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.user.email).toBe(testEmail);
    });

    test('GET /api/auth/me - rejects request without token with 401', async () => {
      const res = await request(app).get('/api/auth/me');
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe('2. Dashboard & Carbon Calculation Preview', () => {
    test('POST /api/activities/preview - calculates walking carbon savings and eco points', async () => {
      const res = await request(app)
        .post('/api/activities/preview')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          category: 'Transportation',
          activityType: 'walking',
          quantity: 5,
          unit: 'km'
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.result.co2Emitted).toBe(0);
      expect(res.body.result.co2Saved).toBeGreaterThan(0);
      expect(res.body.result.ecoPointsEarned).toBe(30);
    });

    test('GET /api/dashboard - retrieves dashboard summary metrics and trend data', async () => {
      const res = await request(app)
        .get('/api/dashboard')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.stats).toBeDefined();
      expect(res.body.trends).toBeDefined();
      expect(res.body.categoryBreakdown).toBeDefined();
      expect(res.body.todayTip).toBeDefined();
    });
  });

  describe('3. Activity Logging & Ledger Flow', () => {
    test('POST /api/activities - logs a walking activity and updates user balance', async () => {
      const res = await request(app)
        .post('/api/activities')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          category: 'Transportation',
          activityType: 'walking',
          quantity: 10,
          unit: 'km',
          notes: 'Morning walk along waterfront'
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.activity.co2Emitted).toBe(0);
      expect(res.body.activity.ecoPointsEarned).toBe(60);
      expect(res.body.user.ecoPoints).toBe(110); // 50 welcome + 60 earned

      createdActivityId = res.body.activity.id;
    });

    test('POST /api/activities - logs a vegan meal in grams saving emissions', async () => {
      const res = await request(app)
        .post('/api/activities')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          category: 'Food',
          activityType: 'vegan',
          quantity: 250,
          unit: 'grams',
          notes: 'Plant-based lunch (250g)'
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.activity.ecoPointsEarned).toBe(30);
      expect(res.body.user.ecoPoints).toBe(140); // 110 + 30
    });

    test('GET /api/activities - lists activities with pagination and category filtering', async () => {
      const res = await request(app)
        .get('/api/activities?category=Transportation&page=1&limit=10')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.activities.length).toBeGreaterThanOrEqual(1);
      expect(res.body.pagination.totalCount).toBeGreaterThanOrEqual(1);
    });
  });

  describe('4. Challenges Flow', () => {
    test('GET /api/challenges - lists all active challenges with joined status', async () => {
      const res = await request(app)
        .get('/api/challenges')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.challenges.length).toBeGreaterThan(0);
    });

    test('POST /api/challenges/:id/join - joins a challenge', async () => {
      const res = await request(app)
        .post(`/api/challenges/${challengeId}/join`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.userChallenge.challengeId).toBe(challengeId);
    });

    test('POST /api/challenges/:id/progress - logs progress on joined challenge', async () => {
      const res = await request(app)
        .post(`/api/challenges/${challengeId}/progress`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ progressAmount: 50 }); // Complete the challenge

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.userChallenge.completed).toBe(true);
    });

    test('POST /api/challenges/:id/claim - claims reward points for completed challenge', async () => {
      const res = await request(app)
        .post(`/api/challenges/${challengeId}/claim`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.ecoPoints).toBeGreaterThan(170);
    });
  });

  describe('5. Rewards Marketplace & Redemptions', () => {
    test('GET /api/rewards - lists rewards catalog', async () => {
      const res = await request(app)
        .get('/api/rewards')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.rewards.length).toBeGreaterThan(0);
    });

    test('POST /api/rewards/:id/redeem - fails with 400 when points are insufficient', async () => {
      // Find an expensive reward
      const expensive = await prisma.reward.findFirst({
        where: { pointsRequired: { gte: 10000 } }
      }) || await prisma.reward.create({
        data: {
          title: 'Luxury Eco Resort Weekend',
          description: 'Expensive reward',
          category: 'Experience',
          pointsRequired: 99999,
          imageUrl: 'https://example.com/resort.jpg',
          stock: 5,
          partnerName: 'EcoResorts'
        }
      });

      const res = await request(app)
        .post(`/api/rewards/${expensive.id}/redeem`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.error).toContain('Insufficient');
    });

    test('POST /api/rewards/:id/redeem - successfully redeems reward and generates unique voucher code', async () => {
      // Give user enough points for test
      await prisma.user.update({
        where: { id: userId },
        data: { ecoPoints: 1500 }
      });

      const res = await request(app)
        .post(`/api/rewards/${rewardId}/redeem`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.redemption.redemptionCode).toBeDefined();
      expect(res.body.newBalance).toBeLessThan(1500);
    });

    test('GET /api/rewards/redemptions - retrieves user voucher history', async () => {
      const res = await request(app)
        .get('/api/rewards/redemptions')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.redemptions.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('6. Community, Analytics & Notifications', () => {
    test('GET /api/leaderboard - returns community rankings', async () => {
      const res = await request(app)
        .get('/api/leaderboard?timeframe=global')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.leaderboard.length).toBeGreaterThan(0);
    });

    test('GET /api/achievements - returns badge progress and unlock status', async () => {
      const res = await request(app)
        .get('/api/achievements')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.achievements.length).toBeGreaterThan(0);
    });

    test('GET /api/notifications - lists user notification alerts', async () => {
      const res = await request(app)
        .get('/api/notifications')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.notifications.length).toBeGreaterThan(0);
    });

    test('POST /api/notifications/read-all - marks all notifications read', async () => {
      const res = await request(app)
        .post('/api/notifications/read-all')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    test('GET /api/analytics/overview - returns personal insights & monthly aggregations', async () => {
      const res = await request(app)
        .get('/api/analytics/overview')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.insights).toBeDefined();
      expect(res.body.monthlyEmissions).toBeDefined();
    });
  });

  describe('7. Admin Controls Flow', () => {
    test('GET /api/admin/stats - allows admin to view platform metrics', async () => {
      const res = await request(app)
        .get('/api/admin/stats')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.stats.totalUsers).toBeGreaterThan(0);
    });

    test('GET /api/admin/stats - blocks non-admin user with 403 Forbidden', async () => {
      const res = await request(app)
        .get('/api/admin/stats')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    test('POST /api/admin/factors - allows admin to register new emission factor', async () => {
      const res = await request(app)
        .post('/api/admin/factors')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          category: 'Transportation',
          activity: 'e_scooter',
          unit: 'kg CO2e/km',
          factor: 0.025,
          source: 'DEFRA',
          year: 2024
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.factor.activity).toBe('e_scooter');
    });
  });
});

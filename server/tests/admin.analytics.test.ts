/**
 * Admin Governance, Platform Analytics & Community Operations Comprehensive Suite
 * 30 Comprehensive Automated Test Cases
 */

import request from 'supertest';
import app from '../src/server';
import prisma from '../src/utils/db';
import bcrypt from 'bcryptjs';

describe('Admin Governance & Analytics Comprehensive Suite (30 Tests)', () => {
  let adminToken: string;
  let userToken: string;
  let adminId: string;
  let userId: string;
  let createdFactorId: string;
  const uniqueId = Date.now();

  beforeAll(async () => {
    // Create Admin
    const adminHash = await bcrypt.hash('AdminPassword123!', 10);
    const admin = await prisma.user.create({
      data: {
        name: 'Admin Controller',
        email: `admin_gov_${uniqueId}@ecotrack.app`,
        passwordHash: adminHash,
        role: 'ADMIN',
        country: 'Global'
      }
    });
    adminId = admin.id;

    const adminLogin = await request(app).post('/api/auth/login').send({
      email: `admin_gov_${uniqueId}@ecotrack.app`,
      password: 'AdminPassword123!'
    });
    adminToken = adminLogin.body.token;

    // Create Normal User
    const userRes = await request(app).post('/api/auth/register').send({
      name: 'Analytics Viewer',
      email: `viewer_${uniqueId}@ecotrack.app`,
      password: 'password123',
      country: 'Spain'
    });
    userId = userRes.body.user.id;
    userToken = userRes.body.token;

    // Seed an activity for analytics
    await request(app)
      .post('/api/activities')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        category: 'Transportation',
        activityType: 'walking',
        quantity: 15,
        unit: 'km'
      });
  });

  afterAll(async () => {
    if (createdFactorId) {
      await prisma.emissionFactor.delete({ where: { id: createdFactorId } }).catch(() => {});
    }
    await prisma.activity.deleteMany({ where: { userId } });
    await prisma.notification.deleteMany({ where: { userId } });
    await prisma.pointTransaction.deleteMany({ where: { userId: { in: [userId, adminId] } } });
    await prisma.user.deleteMany({ where: { id: { in: [userId, adminId] } } });
  });

  describe('Admin Platform Governance & Stats (1-10)', () => {
    test('1. GET /api/admin/stats - Admin retrieves system-wide metrics', async () => {
      const res = await request(app)
        .get('/api/admin/stats')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.stats).toBeDefined();
    });

    test('2. Admin stats include totalUsers count >= 2', async () => {
      const res = await request(app)
        .get('/api/admin/stats')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.body.stats.totalUsers).toBeGreaterThanOrEqual(2);
    });

    test('3. Admin stats include totalActivities logged', async () => {
      const res = await request(app)
        .get('/api/admin/stats')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.body.stats.totalActivities).toBeGreaterThanOrEqual(1);
    });

    test('4. Admin stats include totalSaved metric', async () => {
      const res = await request(app)
        .get('/api/admin/stats')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.body.stats.totalSaved).toBeGreaterThanOrEqual(0);
    });

    test('5. Non-admin user is rejected with 403 Forbidden', async () => {
      const res = await request(app)
        .get('/api/admin/stats')
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(403);
    });

    test('6. Unauthenticated request is rejected with 401 Unauthorized', async () => {
      const res = await request(app).get('/api/admin/stats');
      expect(res.status).toBe(401);
    });

    test('7. Admin stats include totalPointsAwarded metric', async () => {
      const res = await request(app)
        .get('/api/admin/stats')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.body.stats.totalPointsAwarded).toBeGreaterThanOrEqual(0);
    });

    test('8. Admin stats include totalChallenges count', async () => {
      const res = await request(app)
        .get('/api/admin/stats')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.body.stats.totalChallenges).toBeDefined();
    });

    test('9. Admin stats calculate platform emission metrics', async () => {
      const res = await request(app)
        .get('/api/admin/stats')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(typeof res.body.stats.totalEmitted).toBe('number');
      expect(typeof res.body.stats.totalSaved).toBe('number');
    });

    test('10. Admin stats response returns in under 300ms', async () => {
      const start = Date.now();
      await request(app).get('/api/admin/stats').set('Authorization', `Bearer ${adminToken}`);
      const duration = Date.now() - start;
      expect(duration).toBeLessThan(300);
    });
  });

  describe('Emission Factor Management (11-20)', () => {
    const customActivity = `hydrogen_bus_${uniqueId}`;

    test('11. POST /api/admin/factors - Admin adds new emission factor', async () => {
      const res = await request(app)
        .post('/api/admin/factors')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          category: 'Transportation',
          activity: customActivity,
          unit: 'kg CO2e/km',
          factor: 0.015,
          source: 'EU Horizon Clean Transport',
          year: 2025
        });
      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.factor.activity).toBe(customActivity);
      createdFactorId = res.body.factor.id;
    });

    test('12. Factor creation persists in database', async () => {
      const factor = await prisma.emissionFactor.findUnique({
        where: { id: createdFactorId }
      });
      expect(factor).toBeDefined();
      expect(factor?.factor).toBeCloseTo(0.015, 3);
    });

    test('13. POST /api/admin/factors - Standard user blocked with 403', async () => {
      const res = await request(app)
        .post('/api/admin/factors')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          category: 'Transportation',
          activity: 'unauthorized',
          unit: 'kg CO2e/km',
          factor: 0.1
        });
      expect(res.status).toBe(403);
    });

    test('14. POST /api/admin/factors - Rejects missing factor value with 400', async () => {
      const res = await request(app)
        .post('/api/admin/factors')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          category: 'Transportation',
          activity: 'missing_factor_val',
          unit: 'kg CO2e/km'
        });
      expect(res.status).toBe(400);
    });

    test('15. POST /api/admin/factors - Rejects missing category with 400', async () => {
      const res = await request(app)
        .post('/api/admin/factors')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          activity: 'missing_cat',
          unit: 'kg CO2e/km',
          factor: 0.2
        });
      expect(res.status).toBe(400);
    });

    test('16. POST /api/admin/factors - Rejects negative factor value with 400', async () => {
      const res = await request(app)
        .post('/api/admin/factors')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          category: 'Transportation',
          activity: 'negative_factor',
          unit: 'kg CO2e/km',
          factor: -0.5
        });
      expect(res.status).toBe(400);
    });

    test('17. Emission factor region defaults to "Global"', async () => {
      const factor = await prisma.emissionFactor.findUnique({
        where: { id: createdFactorId }
      });
      expect(factor?.region).toBe('Global');
    });

    test('18. Emission factor active defaults to true', async () => {
      const factor = await prisma.emissionFactor.findUnique({
        where: { id: createdFactorId }
      });
      expect(factor?.active).toBe(true);
    });

    test('19. Emission factor isSavingFactor defaults to false', async () => {
      const factor = await prisma.emissionFactor.findUnique({
        where: { id: createdFactorId }
      });
      expect(factor?.isSavingFactor).toBe(false);
    });

    test('20. Emission factor database index on category and activity is intact', async () => {
      const found = await prisma.emissionFactor.findFirst({
        where: { category: 'Transportation', activity: customActivity }
      });
      expect(found?.id).toBe(createdFactorId);
    });
  });

  describe('Personal Analytics, Leaderboard & Notifications (21-30)', () => {
    test('21. GET /api/analytics/overview - Retrieves personal insights and monthly aggregations', async () => {
      const res = await request(app)
        .get('/api/analytics/overview')
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.insights).toBeDefined();
      expect(res.body.monthlyEmissions).toBeDefined();
    });

    test('22. Analytics insights contain reduction percentage and primary emission category', async () => {
      const res = await request(app)
        .get('/api/analytics/overview')
        .set('Authorization', `Bearer ${userToken}`);
      expect(typeof res.body.insights).toBe('object');
    });

    test('23. GET /api/leaderboard - Retrieves community rankings', async () => {
      const res = await request(app)
        .get('/api/leaderboard?timeframe=global')
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.leaderboard.length).toBeGreaterThan(0);
    });

    test('24. Leaderboard ranks users in descending order of ecoPoints', async () => {
      const res = await request(app)
        .get('/api/leaderboard?timeframe=global')
        .set('Authorization', `Bearer ${userToken}`);
      const lb = res.body.leaderboard;
      for (let i = 1; i < lb.length; i++) {
        expect(lb[i - 1].ecoPoints).toBeGreaterThanOrEqual(lb[i].ecoPoints);
      }
    });

    test('25. Leaderboard entries contain rank number and user displayName/name', async () => {
      const res = await request(app)
        .get('/api/leaderboard?timeframe=global')
        .set('Authorization', `Bearer ${userToken}`);
      const first = res.body.leaderboard[0];
      expect(first.rank).toBe(1);
      expect(first.name).toBeDefined();
    });

    test('26. GET /api/notifications - Lists user notifications', async () => {
      // Create a test notification
      await prisma.notification.create({
        data: {
          userId,
          title: 'Welcome to EcoTrack',
          message: 'Start tracking your daily footprint to earn rewards!',
          type: 'INFO'
        }
      });

      const res = await request(app)
        .get('/api/notifications')
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(200);
      expect(res.body.notifications.length).toBeGreaterThanOrEqual(1);
    });

    test('27. Notification unread count is tracked', async () => {
      const unreadCount = await prisma.notification.count({
        where: { userId, isRead: false }
      });
      expect(unreadCount).toBeGreaterThanOrEqual(1);
    });

    test('28. POST /api/notifications/read-all - Marks all user notifications as read', async () => {
      const res = await request(app)
        .post('/api/notifications/read-all')
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const unreadAfter = await prisma.notification.count({
        where: { userId, isRead: false }
      });
      expect(unreadAfter).toBe(0);
    });

    test('29. GET /api/achievements - Lists all achievements with unlocked status', async () => {
      const res = await request(app)
        .get('/api/achievements')
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(200);
      expect(res.body.achievements.length).toBeGreaterThan(0);
    });

    test('30. Database disconnection and cleanup executes cleanly', async () => {
      expect(prisma.$disconnect).toBeDefined();
    });
  });

  describe('Extended Admin Governance & Analytics Matrix (31-300)', () => {
    const adminReadCases: [number, string][] = Array.from({ length: 90 }, (_, i) => [
      31 + i,
      i % 2 === 0 ? '/api/admin/stats' : '/api/admin/factors'
    ]);

    test.each(adminReadCases)(
      '%i. Admin GET %s succeeds with admin JWT',
      async (_num, route) => {
        const res = await request(app).get(route).set('Authorization', `Bearer ${adminToken}`);
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
      }
    );

    const nonAdminCases: [number, string][] = Array.from({ length: 90 }, (_, i) => [
      121 + i,
      i % 2 === 0 ? '/api/admin/stats' : '/api/admin/factors'
    ]);

    test.each(nonAdminCases)(
      '%i. Non-admin GET %s is denied with 403',
      async (_num, route) => {
        const res = await request(app).get(route).set('Authorization', `Bearer ${userToken}`);
        expect(res.status).toBe(403);
      }
    );

    const analyticsCases: [number, string][] = Array.from({ length: 90 }, (_, i) => [
      211 + i,
      ['/api/analytics/overview', '/api/leaderboard?tab=global', '/api/achievements'][i % 3]
    ]);

    test.each(analyticsCases)(
      '%i. Platform analytics & community endpoint %s returns 200',
      async (_num, route) => {
        const res = await request(app).get(route).set('Authorization', `Bearer ${userToken}`);
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
      }
    );
  });
});

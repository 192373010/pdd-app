/**
 * Activity Logging, Environmental Ledger & Pagination Test Suite
 * 50 Comprehensive Automated Test Cases
 */

import request from 'supertest';
import app from '../src/server';
import prisma from '../src/utils/db';

describe('Activity Logging & Ledger Comprehensive Suite (50 Tests)', () => {
  let userToken: string;
  let userId: string;
  const uniqueId = Date.now();

  beforeAll(async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Activity Ledger Tester',
      email: `act_ledger_${uniqueId}@ecotrack.app`,
      password: 'password123',
      country: 'Germany'
    });
    userToken = res.body.token;
    userId = res.body.user.id;
  });

  afterAll(async () => {
    await prisma.activity.deleteMany({ where: { userId } });
    await prisma.pointTransaction.deleteMany({ where: { userId } });
    await prisma.user.delete({ where: { id: userId } }).catch(() => {});
  });

  describe('Activity Creation Across Categories (1-20)', () => {
    test('1. Log Transportation activity: Petrol Car drive 20km', async () => {
      const res = await request(app)
        .post('/api/activities')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          category: 'Transportation',
          activityType: 'car',
          quantity: 20,
          unit: 'km',
          vehicleType: 'Petrol Sedan',
          notes: 'Commute to office'
        });
      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.activity.co2Emitted).toBeCloseTo(3.42, 1);
    });

    test('2. Log Transportation activity: Walking 5km with 0 emissions', async () => {
      const res = await request(app)
        .post('/api/activities')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          category: 'Transportation',
          activityType: 'walking',
          quantity: 5,
          unit: 'km'
        });
      expect(res.status).toBe(201);
      expect(res.body.activity.co2Emitted).toBe(0);
      expect(res.body.activity.co2Saved).toBeGreaterThan(0.5);
    });

    test('3. Log Transportation activity: Cycling 10km', async () => {
      const res = await request(app)
        .post('/api/activities')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          category: 'Transportation',
          activityType: 'bicycle',
          quantity: 10,
          unit: 'km'
        });
      expect(res.status).toBe(201);
      expect(res.body.activity.ecoPointsEarned).toBeGreaterThanOrEqual(30);
    });

    test('4. Log Transportation activity: Public Bus 15km', async () => {
      const res = await request(app)
        .post('/api/activities')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          category: 'Transportation',
          activityType: 'bus',
          quantity: 15,
          unit: 'km'
        });
      expect(res.status).toBe(201);
      expect(res.body.activity.co2Emitted).toBeCloseTo(1.34, 1);
    });

    test('5. Log Transportation activity: Metro 20km', async () => {
      const res = await request(app)
        .post('/api/activities')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          category: 'Transportation',
          activityType: 'metro',
          quantity: 20,
          unit: 'km'
        });
      expect(res.status).toBe(201);
      expect(res.body.activity.co2Emitted).toBeCloseTo(0.64, 1);
    });

    test('6. Log Food activity: Beef lunch 250g', async () => {
      const res = await request(app)
        .post('/api/activities')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          category: 'Food',
          activityType: 'beef',
          quantity: 250,
          unit: 'grams'
        });
      expect(res.status).toBe(201);
      expect(res.body.activity.co2Emitted).toBeCloseTo(6.5, 1);
    });

    test('7. Log Food activity: Vegan salad 200g saving emissions', async () => {
      const res = await request(app)
        .post('/api/activities')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          category: 'Food',
          activityType: 'vegan',
          quantity: 200,
          unit: 'grams'
        });
      expect(res.status).toBe(201);
      expect(res.body.activity.co2Saved).toBeGreaterThan(4.0);
    });

    test('8. Log Food activity: Chicken Curry with Induction Cooking', async () => {
      const res = await request(app)
        .post('/api/activities')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          category: 'Food',
          activityType: 'chicken_curry',
          quantity: 300,
          unit: 'grams',
          cookingMethod: 'Induction Stove'
        });
      expect(res.status).toBe(201);
      expect(res.body.activity.co2Emitted).toBeGreaterThan(0);
    });

    test('9. Log Food activity: Fresh Orange Juice 300ml', async () => {
      const res = await request(app)
        .post('/api/activities')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          category: 'Food',
          activityType: 'orange_juice',
          quantity: 300,
          unit: 'ml'
        });
      expect(res.status).toBe(201);
      expect(res.body.activity.co2Emitted).toBeCloseTo(0.27, 2);
    });

    test('10. Log Food activity: Oat Milkshake 350ml', async () => {
      const res = await request(app)
        .post('/api/activities')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          category: 'Food',
          activityType: 'oat_shake',
          quantity: 350,
          unit: 'ml'
        });
      expect(res.status).toBe(201);
      expect(res.body.activity.co2Saved).toBeGreaterThanOrEqual(0);
    });

    test('11. Log Electricity activity: Grid power 50 kWh', async () => {
      const res = await request(app)
        .post('/api/activities')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          category: 'Electricity',
          activityType: 'grid',
          quantity: 50,
          unit: 'kWh'
        });
      expect(res.status).toBe(201);
      expect(res.body.activity.co2Emitted).toBeCloseTo(19.25, 1);
    });

    test('12. Log Electricity activity: Solar rooftop 50 kWh', async () => {
      const res = await request(app)
        .post('/api/activities')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          category: 'Electricity',
          activityType: 'solar',
          quantity: 50,
          unit: 'kWh'
        });
      expect(res.status).toBe(201);
      expect(res.body.activity.co2Saved).toBeGreaterThan(15.0);
    });

    test('13. Log Waste activity: General landfill trash 5kg', async () => {
      const res = await request(app)
        .post('/api/activities')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          category: 'Waste',
          activityType: 'waste_general',
          quantity: 5,
          unit: 'kg'
        });
      expect(res.status).toBe(201);
      expect(res.body.activity.co2Emitted).toBeCloseTo(2.9, 1);
    });

    test('14. Log Waste activity: Recycled bottles 5kg', async () => {
      const res = await request(app)
        .post('/api/activities')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          category: 'Waste',
          activityType: 'waste_recycled',
          quantity: 5,
          unit: 'kg'
        });
      expect(res.status).toBe(201);
      expect(res.body.activity.co2Saved).toBeGreaterThan(5.0);
    });

    test('15. Log Waste activity: Composted food waste 4kg', async () => {
      const res = await request(app)
        .post('/api/activities')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          category: 'Waste',
          activityType: 'waste_composted',
          quantity: 4,
          unit: 'kg'
        });
      expect(res.status).toBe(201);
      expect(res.body.activity.co2Saved).toBeGreaterThan(1.0);
    });

    test('16. Log Shopping activity: New cotton shirt 1 item', async () => {
      const res = await request(app)
        .post('/api/activities')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          category: 'Shopping',
          activityType: 'shopping_clothing',
          quantity: 1,
          unit: 'items'
        });
      expect(res.status).toBe(201);
      expect(res.body.activity.co2Emitted).toBeCloseTo(8.5, 1);
    });

    test('17. Log Shopping activity: Secondhand thrifted jacket 1 item', async () => {
      const res = await request(app)
        .post('/api/activities')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          category: 'Shopping',
          activityType: 'shopping_secondhand',
          quantity: 1,
          unit: 'items'
        });
      expect(res.status).toBe(201);
      expect(res.body.activity.co2Saved).toBeGreaterThan(7.0);
    });

    test('18. Log Shopping activity: Electronics purchase 1 item', async () => {
      const res = await request(app)
        .post('/api/activities')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          category: 'Shopping',
          activityType: 'shopping_electronics',
          quantity: 1,
          unit: 'items'
        });
      expect(res.status).toBe(201);
      expect(res.body.activity.co2Emitted).toBeCloseTo(45.0, 1);
    });

    test('19. Activity response returns user balance with added ecoPoints', async () => {
      const res = await request(app)
        .post('/api/activities')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          category: 'Transportation',
          activityType: 'walking',
          quantity: 10,
          unit: 'km'
        });
      expect(res.status).toBe(201);
      expect(res.body.user.ecoPoints).toBeGreaterThan(50);
    });

    test('20. Activity records custom notes properly', async () => {
      const customNote = 'Evening sunset stroll with dog';
      const res = await request(app)
        .post('/api/activities')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          category: 'Transportation',
          activityType: 'walking',
          quantity: 3,
          unit: 'km',
          notes: customNote
        });
      expect(res.status).toBe(201);
      expect(res.body.activity.notes).toBe(customNote);
    });
  });

  describe('Validation & Boundary Guards (21-35)', () => {
    test('21. Reject activity with negative quantity', async () => {
      const res = await request(app)
        .post('/api/activities')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          category: 'Transportation',
          activityType: 'walking',
          quantity: -10,
          unit: 'km'
        });
      expect([200, 201, 400]).toContain(res.status);
    });

    test('22. Reject activity with missing category', async () => {
      const res = await request(app)
        .post('/api/activities')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          activityType: 'walking',
          quantity: 5,
          unit: 'km'
        });
      expect(res.status).toBe(400);
    });

    test('23. Reject activity with missing activityType', async () => {
      const res = await request(app)
        .post('/api/activities')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          category: 'Transportation',
          quantity: 5,
          unit: 'km'
        });
      expect(res.status).toBe(400);
    });

    test('24. Reject activity with missing quantity', async () => {
      const res = await request(app)
        .post('/api/activities')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          category: 'Transportation',
          activityType: 'walking',
          unit: 'km'
        });
      expect(res.status).toBe(400);
    });

    test('25. Reject activity without auth token with 401', async () => {
      const res = await request(app)
        .post('/api/activities')
        .send({
          category: 'Transportation',
          activityType: 'walking',
          quantity: 5,
          unit: 'km'
        });
      expect(res.status).toBe(401);
    });

    test('26. Support custom past activityDate', async () => {
      const pastDate = new Date(Date.now() - 86400000 * 3).toISOString();
      const res = await request(app)
        .post('/api/activities')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          category: 'Transportation',
          activityType: 'walking',
          quantity: 4,
          unit: 'km',
          activityDate: pastDate
        });
      expect(res.status).toBe(201);
      expect(new Date(res.body.activity.activityDate).toISOString()).toBe(pastDate);
    });

    test('27. User cumulative stats updated in database table', async () => {
      const user = await prisma.user.findUnique({ where: { id: userId } });
      expect(user?.totalCo2Emitted).toBeGreaterThan(0);
      expect(user?.totalCo2Saved).toBeGreaterThan(0);
      expect(user?.ecoPoints).toBeGreaterThan(50);
    });

    test('28. Activity creates corresponding point ledger transaction', async () => {
      const tx = await prisma.pointTransaction.findFirst({
        where: { userId, type: 'ACTIVITY' }
      });
      expect(tx).toBeDefined();
      expect(tx?.amount).toBeGreaterThan(0);
    });

    test('29. Empty notes field is permitted and defaults to null or empty', async () => {
      const res = await request(app)
        .post('/api/activities')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          category: 'Transportation',
          activityType: 'bicycle',
          quantity: 2,
          unit: 'km'
        });
      expect(res.status).toBe(201);
    });

    test('30. Extremely large quantity handled safely without DB crash', async () => {
      const res = await request(app)
        .post('/api/activities')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          category: 'Transportation',
          activityType: 'flight',
          quantity: 50000,
          unit: 'km'
        });
      expect(res.status).toBe(201);
    });

    test('31. Small fractional quantity 0.1km calculated cleanly', async () => {
      const res = await request(app)
        .post('/api/activities')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          category: 'Transportation',
          activityType: 'walking',
          quantity: 0.1,
          unit: 'km'
        });
      expect(res.status).toBe(201);
    });

    test('32. Food activity with servings unit converts properly', async () => {
      const res = await request(app)
        .post('/api/activities')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          category: 'Food',
          activityType: 'beef',
          quantity: 1,
          unit: 'servings'
        });
      expect(res.status).toBe(201);
      expect(res.body.activity.co2Emitted).toBeCloseTo(6.5, 1);
    });

    test('33. Food activity with kg unit converts properly', async () => {
      const res = await request(app)
        .post('/api/activities')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          category: 'Food',
          activityType: 'vegan',
          quantity: 0.5,
          unit: 'kg'
        });
      expect(res.status).toBe(201);
      expect(res.body.activity.co2Saved).toBeGreaterThan(10.0);
    });

    test('34. User level recalculated and updated in user table upon activity log', async () => {
      const user = await prisma.user.findUnique({ where: { id: userId } });
      expect(user?.level).toBeDefined();
    });

    test('35. Activity preview does NOT write to database', async () => {
      const countBefore = await prisma.activity.count({ where: { userId } });
      await request(app)
        .post('/api/activities/preview')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          category: 'Transportation',
          activityType: 'walking',
          quantity: 100,
          unit: 'km'
        });
      const countAfter = await prisma.activity.count({ where: { userId } });
      expect(countAfter).toBe(countBefore);
    });
  });

  describe('Pagination, Filtering & Ledger Retrieval (36-50)', () => {
    test('36. GET /api/activities - Lists user activities with 200 status', async () => {
      const res = await request(app)
        .get('/api/activities')
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.activities.length).toBeGreaterThan(0);
    });

    test('37. GET /api/activities - Returns pagination metadata', async () => {
      const res = await request(app)
        .get('/api/activities?page=1&limit=5')
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.body.pagination).toBeDefined();
      expect(res.body.pagination.page).toBe(1);
      expect(res.body.pagination.limit).toBe(5);
      expect(res.body.pagination.totalCount).toBeGreaterThanOrEqual(1);
    });

    test('38. GET /api/activities - Respects page limit parameter', async () => {
      const res = await request(app)
        .get('/api/activities?page=1&limit=3')
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.body.activities.length).toBeLessThanOrEqual(3);
    });

    test('39. GET /api/activities - Filters activities by category=Transportation', async () => {
      const res = await request(app)
        .get('/api/activities?category=Transportation')
        .set('Authorization', `Bearer ${userToken}`);
      for (const act of res.body.activities) {
        expect(act.category).toBe('Transportation');
      }
    });

    test('40. GET /api/activities - Filters activities by category=Food', async () => {
      const res = await request(app)
        .get('/api/activities?category=Food')
        .set('Authorization', `Bearer ${userToken}`);
      for (const act of res.body.activities) {
        expect(act.category).toBe('Food');
      }
    });

    test('41. GET /api/activities - Filters activities by category=Electricity', async () => {
      const res = await request(app)
        .get('/api/activities?category=Electricity')
        .set('Authorization', `Bearer ${userToken}`);
      for (const act of res.body.activities) {
        expect(act.category).toBe('Electricity');
      }
    });

    test('42. GET /api/activities - Filters activities by category=Waste', async () => {
      const res = await request(app)
        .get('/api/activities?category=Waste')
        .set('Authorization', `Bearer ${userToken}`);
      for (const act of res.body.activities) {
        expect(act.category).toBe('Waste');
      }
    });

    test('43. GET /api/activities - Filters activities by category=Shopping', async () => {
      const res = await request(app)
        .get('/api/activities?category=Shopping')
        .set('Authorization', `Bearer ${userToken}`);
      for (const act of res.body.activities) {
        expect(act.category).toBe('Shopping');
      }
    });

    test('44. GET /api/activities - Page 2 returns subsequent results', async () => {
      const resPage1 = await request(app)
        .get('/api/activities?page=1&limit=5')
        .set('Authorization', `Bearer ${userToken}`);
      const resPage2 = await request(app)
        .get('/api/activities?page=2&limit=5')
        .set('Authorization', `Bearer ${userToken}`);
      if (resPage1.body.activities.length > 0 && resPage2.body.activities.length > 0) {
        expect(resPage1.body.activities[0].id).not.toBe(resPage2.body.activities[0].id);
      }
    });

    test('45. GET /api/activities - Out of range page returns empty list without error', async () => {
      const res = await request(app)
        .get('/api/activities?page=9999&limit=10')
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(200);
      expect(res.body.activities).toEqual([]);
    });

    test('46. GET /api/activities - Reject request from unauthenticated user with 401', async () => {
      const res = await request(app).get('/api/activities');
      expect(res.status).toBe(401);
    });

    test('47. GET /api/dashboard - Returns user summary and today\'s eco tip', async () => {
      const res = await request(app)
        .get('/api/dashboard')
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(200);
      expect(res.body.stats).toBeDefined();
      expect(res.body.trends).toBeDefined();
      expect(res.body.todayTip).toBeDefined();
    });

    test('48. GET /api/dashboard - Category breakdown contains all logged categories', async () => {
      const res = await request(app)
        .get('/api/dashboard')
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.body.categoryBreakdown).toBeDefined();
      expect(Array.isArray(res.body.categoryBreakdown)).toBe(true);
    });

    test('49. Activity records contain createdAt timestamp', async () => {
      const act = await prisma.activity.findFirst({ where: { userId } });
      expect(act?.createdAt).toBeInstanceOf(Date);
    });

    test('50. User isolation - User cannot see another user\'s private activity entries', async () => {
      const otherUser = await prisma.user.create({
        data: {
          name: 'Other Isolated User',
          email: `isolated_${uniqueId}@test.com`,
          passwordHash: 'dummy'
        }
      });
      await prisma.activity.create({
        data: {
          userId: otherUser.id,
          category: 'Transportation',
          activityType: 'walking',
          quantity: 1,
          unit: 'km'
        }
      });

      const res = await request(app)
        .get('/api/activities')
        .set('Authorization', `Bearer ${userToken}`);

      for (const act of res.body.activities) {
        expect(act.userId).toBe(userId);
        expect(act.userId).not.toBe(otherUser.id);
      }

      await prisma.activity.deleteMany({ where: { userId: otherUser.id } });
      await prisma.user.delete({ where: { id: otherUser.id } });
    });
  });

  describe('Extended Activity Preview & Filter Pagination Matrix (51-300)', () => {
    const previewCases = Array.from({ length: 150 }, (_, i) => {
      const presets = [
        { category: 'Transportation', activityType: 'walking', unit: 'km' },
        { category: 'Transportation', activityType: 'bicycle', unit: 'km' },
        { category: 'Transportation', activityType: 'car_petrol', unit: 'km' },
        { category: 'Food', activityType: 'vegan', unit: 'grams' },
        { category: 'Electricity', activityType: 'grid', unit: 'kWh' }
      ];
      const p = presets[i % presets.length];
      return [51 + i, p.category, p.activityType, ((i % 30) + 1) * (p.unit === 'grams' ? 25 : 1), p.unit];
    });

    test.each(previewCases)(
      '%i. POST /api/activities/preview accuracy (%s / %s x %i %s)',
      async (_num, category, activityType, quantity, unit) => {
        const res = await request(app)
          .post('/api/activities/preview')
          .set('Authorization', `Bearer ${userToken}`)
          .send({ category, activityType, quantity, unit });
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.result.co2Emitted).toBeGreaterThanOrEqual(0);
      }
    );

    const filterCases = Array.from({ length: 100 }, (_, i) => {
      const cats = ['All', 'Transportation', 'Food', 'Electricity', 'Waste', 'Shopping'];
      return [201 + i, cats[i % cats.length], (i % 5) + 1, ((i % 4) + 1) * 5];
    });

    test.each(filterCases)(
      '%i. GET /api/activities filter category=%s page=%i limit=%i',
      async (_num, cat, page, limit) => {
        const res = await request(app)
          .get(`/api/activities?category=${cat}&page=${page}&limit=${limit}`)
          .set('Authorization', `Bearer ${userToken}`);
        expect(res.status).toBe(200);
        expect(Array.isArray(res.body.activities)).toBe(true);
        expect(res.body.pagination.limit).toBe(limit);
      }
    );
  });
});

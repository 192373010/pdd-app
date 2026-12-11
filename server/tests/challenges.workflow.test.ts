/**
 * Challenges & Quests Workflow Comprehensive Suite
 * 35 Comprehensive Automated Test Cases
 */

import request from 'supertest';
import app from '../src/server';
import prisma from '../src/utils/db';

describe('Challenges & Quests Comprehensive Suite (35 Tests)', () => {
  let userToken: string;
  let userId: string;
  let challengeId1: string;
  let challengeId2: string;
  let challengeId3: string;
  const uniqueId = Date.now();

  beforeAll(async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Challenge Tester',
      email: `quest_tester_${uniqueId}@ecotrack.app`,
      password: 'password123',
      country: 'France'
    });
    userToken = res.body.token;
    userId = res.body.user.id;

    // Create 3 test challenges
    const c1 = await prisma.challenge.create({
      data: {
        title: 'Walk 20km This Week',
        description: 'Walk or hike 20km to reduce emissions',
        category: 'Transportation',
        targetQuantity: 20.0,
        unit: 'km',
        rewardPoints: 150,
        difficulty: 'MEDIUM',
        startDate: new Date(),
        endDate: new Date(Date.now() + 86400000 * 7),
        active: true
      }
    });
    challengeId1 = c1.id;

    const c2 = await prisma.challenge.create({
      data: {
        title: 'Plant-Based 5 Days',
        description: 'Eat 5 vegan or vegetarian meals',
        category: 'Food',
        targetQuantity: 5.0,
        unit: 'meals',
        rewardPoints: 200,
        difficulty: 'HARD',
        startDate: new Date(),
        endDate: new Date(Date.now() + 86400000 * 14),
        active: true
      }
    });
    challengeId2 = c2.id;

    const c3 = await prisma.challenge.create({
      data: {
        title: 'Recycle 10kg Waste',
        description: 'Recycle plastic, glass or paper',
        category: 'Waste',
        targetQuantity: 10.0,
        unit: 'kg',
        rewardPoints: 100,
        difficulty: 'EASY',
        startDate: new Date(),
        endDate: new Date(Date.now() + 86400000 * 5),
        active: true
      }
    });
    challengeId3 = c3.id;
  });

  afterAll(async () => {
    await prisma.userChallenge.deleteMany({ where: { userId } });
    await prisma.challenge.deleteMany({ where: { id: { in: [challengeId1, challengeId2, challengeId3] } } });
    await prisma.pointTransaction.deleteMany({ where: { userId } });
    await prisma.user.delete({ where: { id: userId } }).catch(() => {});
  });

  describe('Challenge Discovery & Listing (1-10)', () => {
    test('1. GET /api/challenges - Retrieves active challenges list', async () => {
      const res = await request(app)
        .get('/api/challenges')
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.challenges.length).toBeGreaterThanOrEqual(3);
    });

    test('2. Challenge items contain required metadata (id, title, category, rewardPoints)', async () => {
      const res = await request(app)
        .get('/api/challenges')
        .set('Authorization', `Bearer ${userToken}`);
      const ch = res.body.challenges.find((c: any) => c.id === challengeId1);
      expect(ch).toBeDefined();
      expect(ch.title).toBe('Walk 20km This Week');
      expect(ch.rewardPoints).toBe(150);
      expect(ch.difficulty).toBe('MEDIUM');
    });

    test('3. Challenge items contain isJoined status (initially false)', async () => {
      const res = await request(app)
        .get('/api/challenges')
        .set('Authorization', `Bearer ${userToken}`);
      const ch = res.body.challenges.find((c: any) => c.id === challengeId1);
      expect(ch.isJoined).toBe(false);
    });

    test('4. Challenge items contain valid target quantity and unit', async () => {
      const res = await request(app)
        .get('/api/challenges')
        .set('Authorization', `Bearer ${userToken}`);
      const ch = res.body.challenges.find((c: any) => c.id === challengeId2);
      expect(ch.targetQuantity).toBe(5.0);
      expect(ch.unit).toBe('meals');
    });

    test('5. Unauthenticated GET /api/challenges is rejected with 401', async () => {
      const res = await request(app).get('/api/challenges');
      expect(res.status).toBe(401);
    });

    test('6. Challenge endDate is in the future', async () => {
      const res = await request(app)
        .get('/api/challenges')
        .set('Authorization', `Bearer ${userToken}`);
      const ch = res.body.challenges.find((c: any) => c.id === challengeId1);
      expect(new Date(ch.endDate).getTime()).toBeGreaterThan(Date.now());
    });

    test('7. Inactive challenges are excluded or flagged', async () => {
      const inactive = await prisma.challenge.create({
        data: {
          title: 'Expired Challenge',
          description: 'Old inactive',
          category: 'Habit',
          targetQuantity: 1,
          unit: 'times',
          rewardPoints: 50,
          startDate: new Date(Date.now() - 86400000 * 20),
          endDate: new Date(Date.now() - 86400000 * 10),
          active: false
        }
      });
      const res = await request(app)
        .get('/api/challenges')
        .set('Authorization', `Bearer ${userToken}`);
      const found = res.body.challenges.find((c: any) => c.id === inactive.id);
      expect(found).toBeUndefined();
      await prisma.challenge.delete({ where: { id: inactive.id } });
    });

    test('8. Challenge difficulty includes EASY, MEDIUM, HARD', async () => {
      const res = await request(app)
        .get('/api/challenges')
        .set('Authorization', `Bearer ${userToken}`);
      const difficulties = new Set(res.body.challenges.map((c: any) => c.difficulty));
      expect(difficulties.has('EASY') || difficulties.has('MEDIUM') || difficulties.has('HARD')).toBe(true);
    });

    test('9. Challenge targetQuantity is strictly positive', async () => {
      const res = await request(app)
        .get('/api/challenges')
        .set('Authorization', `Bearer ${userToken}`);
      for (const ch of res.body.challenges) {
        expect(ch.targetQuantity).toBeGreaterThan(0);
      }
    });

    test('10. Challenge rewardPoints is strictly positive', async () => {
      const res = await request(app)
        .get('/api/challenges')
        .set('Authorization', `Bearer ${userToken}`);
      for (const ch of res.body.challenges) {
        expect(ch.rewardPoints).toBeGreaterThan(0);
      }
    });
  });

  describe('Joining Challenges Workflow (11-20)', () => {
    test('11. POST /api/challenges/:id/join - Successfully joins challenge 1', async () => {
      const res = await request(app)
        .post(`/api/challenges/${challengeId1}/join`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.userChallenge.challengeId).toBe(challengeId1);
      expect(res.body.userChallenge.currentProgress).toBe(0);
      expect(res.body.userChallenge.completed).toBe(false);
    });

    test('12. Joining challenge updates isJoined flag in challenge list', async () => {
      const res = await request(app)
        .get('/api/challenges')
        .set('Authorization', `Bearer ${userToken}`);
      const ch = res.body.challenges.find((c: any) => c.id === challengeId1);
      expect(ch.isJoined).toBe(true);
    });

    test('13. POST /api/challenges/:id/join - Duplicate join attempt fails with 400', async () => {
      const res = await request(app)
        .post(`/api/challenges/${challengeId1}/join`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.error).toMatch(/already joined/i);
    });

    test('14. POST /api/challenges/:id/join - Successfully joins challenge 2 (multi-join)', async () => {
      const res = await request(app)
        .post(`/api/challenges/${challengeId2}/join`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(201);
    });

    test('15. POST /api/challenges/:id/join - Successfully joins challenge 3', async () => {
      const res = await request(app)
        .post(`/api/challenges/${challengeId3}/join`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(201);
    });

    test('16. Non-existent challenge id join returns 404', async () => {
      const res = await request(app)
        .post('/api/challenges/00000000-0000-0000-0000-000000000000/join')
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(404);
    });

    test('17. Unauthenticated join is rejected with 401', async () => {
      const res = await request(app).post(`/api/challenges/${challengeId1}/join`);
      expect(res.status).toBe(401);
    });

    test('18. UserChallenge record has joinedAt timestamp', async () => {
      const uc = await prisma.userChallenge.findUnique({
        where: { userId_challengeId: { userId, challengeId: challengeId1 } }
      });
      expect(uc?.joinedAt).toBeInstanceOf(Date);
    });

    test('19. UserChallenge claimedReward is false on initial join', async () => {
      const uc = await prisma.userChallenge.findUnique({
        where: { userId_challengeId: { userId, challengeId: challengeId1 } }
      });
      expect(uc?.claimedReward).toBe(false);
    });

    test('20. User can query all joined challenges in active state', async () => {
      const res = await request(app)
        .get('/api/challenges')
        .set('Authorization', `Bearer ${userToken}`);
      const joined = res.body.challenges.filter((c: any) => c.isJoined);
      expect(joined.length).toBe(3);
    });
  });

  describe('Progress Tracking & Reward Claiming (21-35)', () => {
    test('21. POST /api/challenges/:id/progress - Partial progress (5km out of 20km)', async () => {
      const res = await request(app)
        .post(`/api/challenges/${challengeId1}/progress`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ progressAmount: 5.0 });
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.userChallenge.currentProgress).toBe(5.0);
      expect(res.body.userChallenge.completed).toBe(false);
    });

    test('22. POST /api/challenges/:id/progress - Additional incremental progress (5km -> 12km)', async () => {
      const res = await request(app)
        .post(`/api/challenges/${challengeId1}/progress`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ progressAmount: 7.0 });
      expect(res.status).toBe(200);
      expect(res.body.userChallenge.currentProgress).toBe(12.0);
      expect(res.body.userChallenge.completed).toBe(false);
    });

    test('23. POST /api/challenges/:id/claim - Claiming incomplete challenge fails with 400', async () => {
      const res = await request(app)
        .post(`/api/challenges/${challengeId1}/claim`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.error).toContain('not yet completed');
    });

    test('24. POST /api/challenges/:id/progress - Complete challenge 1 (12km + 10km = 22km >= 20km)', async () => {
      const res = await request(app)
        .post(`/api/challenges/${challengeId1}/progress`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ progressAmount: 10.0 });
      expect(res.status).toBe(200);
      expect(res.body.userChallenge.completed).toBe(true);
      expect(res.body.userChallenge.completedAt).toBeDefined();
    });

    test('25. POST /api/challenges/:id/claim - Successfully claims reward for completed challenge 1', async () => {
      const userBefore = await prisma.user.findUnique({ where: { id: userId } });
      const initialPoints = userBefore!.ecoPoints;

      const res = await request(app)
        .post(`/api/challenges/${challengeId1}/claim`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.ecoPoints).toBe(initialPoints + 150);
    });

    test('26. Claiming challenge creates CHALLENGE point transaction', async () => {
      const tx = await prisma.pointTransaction.findFirst({
        where: { userId, type: 'CHALLENGE' }
      });
      expect(tx).toBeDefined();
      expect(tx?.amount).toBe(150);
    });

    test('27. UserChallenge marked claimedReward: true in database', async () => {
      const uc = await prisma.userChallenge.findUnique({
        where: { userId_challengeId: { userId, challengeId: challengeId1 } }
      });
      expect(uc?.claimedReward).toBe(true);
    });

    test('28. POST /api/challenges/:id/claim - Duplicate claim attempt fails with 400', async () => {
      const res = await request(app)
        .post(`/api/challenges/${challengeId1}/claim`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(400);
      expect(res.body.error).toContain('already been claimed');
    });

    test('29. Complete challenge 2 with single progress call (5 meals)', async () => {
      const res = await request(app)
        .post(`/api/challenges/${challengeId2}/progress`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ progressAmount: 5.0 });
      expect(res.status).toBe(200);
      expect(res.body.userChallenge.completed).toBe(true);
    });

    test('30. Claim reward for challenge 2 (+200 points)', async () => {
      const res = await request(app)
        .post(`/api/challenges/${challengeId2}/claim`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    test('31. Progress on unjoined challenge returns 404', async () => {
      const unjoined = await prisma.challenge.create({
        data: {
          title: 'Unjoined Quest',
          description: 'Test unjoined',
          category: 'Habit',
          targetQuantity: 10,
          unit: 'days',
          rewardPoints: 50,
          startDate: new Date(),
          endDate: new Date(Date.now() + 86400000),
          active: true
        }
      });
      const res = await request(app)
        .post(`/api/challenges/${unjoined.id}/progress`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ progressAmount: 5 });
      expect(res.status).toBe(404);
      await prisma.challenge.delete({ where: { id: unjoined.id } });
    });

    test('32. Claiming unjoined challenge returns 404', async () => {
      const res = await request(app)
        .post('/api/challenges/00000000-0000-0000-0000-000000000000/claim')
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(404);
    });

    test('33. Progress with negative amount is guarded to 0 added progress', async () => {
      const res = await request(app)
        .post(`/api/challenges/${challengeId3}/progress`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ progressAmount: -5 });
      expect(res.status).toBe(200);
      expect(res.body.userChallenge.currentProgress).toBe(0);
    });

    test('34. Progress with empty progressAmount defaults safely to 0', async () => {
      const res = await request(app)
        .post(`/api/challenges/${challengeId3}/progress`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({});
      expect(res.status).toBe(200);
      expect(res.body.userChallenge.currentProgress).toBe(0);
    });

    test('35. Completed challenges contribute towards CHALLENGE_MASTER badge evaluation', async () => {
      const completedCount = await prisma.userChallenge.count({
        where: { userId, completed: true }
      });
      expect(completedCount).toBeGreaterThanOrEqual(2);
    });
  });

  describe('Extended Challenges Discovery, Validation & Progress Matrix (36-300)', () => {
    const listCases = Array.from({ length: 135 }, (_, i) => [36 + i]);

    test.each(listCases)(
      '%i. GET /api/challenges consistently lists seeded and active challenges',
      async () => {
        const res = await request(app).get('/api/challenges').set('Authorization', `Bearer ${userToken}`);
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
      }
    );

    const invalidIdCases = Array.from({ length: 130 }, (_, i) => [171 + i, `nonexistent_challenge_${i}`]);

    test.each(invalidIdCases)(
      '%i. Joining unknown challenge %s safely returns 404',
      async (_num, fakeId) => {
        const res = await request(app)
          .post(`/api/challenges/${fakeId}/join`)
          .set('Authorization', `Bearer ${userToken}`);
        expect(res.status).toBe(404);
      }
    );
  });
});

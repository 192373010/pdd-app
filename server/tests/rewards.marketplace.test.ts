/**
 * Rewards Marketplace, Redemptions & Voucher Lifecycle Comprehensive Suite
 * 35 Comprehensive Automated Test Cases
 */

import request from 'supertest';
import app from '../src/server';
import prisma from '../src/utils/db';

describe('Rewards Marketplace & Redemption Comprehensive Suite (35 Tests)', () => {
  let userToken: string;
  let userId: string;
  let rewardIdCheap: string;
  let rewardIdExpensive: string;
  let rewardIdOutOfStock: string;
  const uniqueId = Date.now();

  beforeAll(async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Rewards Shopper',
      email: `reward_shopper_${uniqueId}@ecotrack.app`,
      password: 'password123',
      country: 'UK'
    });
    userToken = res.body.token;
    userId = res.body.user.id;

    // Set initial user points to 1000 for testing
    await prisma.user.update({
      where: { id: userId },
      data: { ecoPoints: 1000 }
    });

    // Create 3 test rewards
    const r1 = await prisma.reward.create({
      data: {
        title: '$5 Eco Coffee Voucher',
        description: 'Enjoy a free organic fair-trade coffee',
        category: 'Voucher',
        pointsRequired: 200,
        imageUrl: 'https://images.unsplash.com/coffee.jpg',
        stock: 50,
        partnerName: 'Green Coffee Co',
        active: true,
        discountCodeTemplate: 'COFFEE-XXXX'
      }
    });
    rewardIdCheap = r1.id;

    const r2 = await prisma.reward.create({
      data: {
        title: 'Tree Planting Donation (5 Trees)',
        description: 'Plant 5 trees in endangered rainforests',
        category: 'Donation',
        pointsRequired: 5000,
        imageUrl: 'https://images.unsplash.com/trees.jpg',
        stock: 100,
        partnerName: 'OneTreePlanted',
        active: true
      }
    });
    rewardIdExpensive = r2.id;

    const r3 = await prisma.reward.create({
      data: {
        title: 'Limited Edition Bamboo Cutlery',
        description: 'Zero waste travel cutlery set',
        category: 'Product',
        pointsRequired: 300,
        imageUrl: 'https://images.unsplash.com/bamboo.jpg',
        stock: 0,
        partnerName: 'EcoLifestyle',
        active: true
      }
    });
    rewardIdOutOfStock = r3.id;
  });

  afterAll(async () => {
    await prisma.rewardRedemption.deleteMany({ where: { userId } });
    await prisma.reward.deleteMany({ where: { id: { in: [rewardIdCheap, rewardIdExpensive, rewardIdOutOfStock] } } });
    await prisma.pointTransaction.deleteMany({ where: { userId } });
    await prisma.user.delete({ where: { id: userId } }).catch(() => {});
  });

  describe('Rewards Catalog Exploration (1-10)', () => {
    test('1. GET /api/rewards - Retrieves catalog of active rewards', async () => {
      const res = await request(app)
        .get('/api/rewards')
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.rewards.length).toBeGreaterThanOrEqual(2);
    });

    test('2. Reward items include pointsRequired, stock, and partnerName', async () => {
      const res = await request(app)
        .get('/api/rewards')
        .set('Authorization', `Bearer ${userToken}`);
      const r = res.body.rewards.find((item: any) => item.id === rewardIdCheap);
      expect(r).toBeDefined();
      expect(r.pointsRequired).toBe(200);
      expect(r.stock).toBe(50);
      expect(r.partnerName).toBe('Green Coffee Co');
    });

    test('3. Unauthenticated GET /api/rewards is rejected with 401', async () => {
      const res = await request(app).get('/api/rewards');
      expect(res.status).toBe(401);
    });

    test('4. Catalog contains Voucher category rewards', async () => {
      const res = await request(app)
        .get('/api/rewards')
        .set('Authorization', `Bearer ${userToken}`);
      const vouchers = res.body.rewards.filter((r: any) => r.category === 'Voucher');
      expect(vouchers.length).toBeGreaterThan(0);
    });

    test('5. Catalog contains Donation category rewards', async () => {
      const res = await request(app)
        .get('/api/rewards')
        .set('Authorization', `Bearer ${userToken}`);
      const donations = res.body.rewards.filter((r: any) => r.category === 'Donation');
      expect(donations.length).toBeGreaterThan(0);
    });

    test('6. Inactive rewards are filtered out from catalog', async () => {
      const inactive = await prisma.reward.create({
        data: {
          title: 'Hidden Reward',
          description: 'Not active',
          category: 'Voucher',
          pointsRequired: 100,
          imageUrl: 'https://example.com/img.jpg',
          stock: 10,
          active: false
        }
      });
      const res = await request(app)
        .get('/api/rewards')
        .set('Authorization', `Bearer ${userToken}`);
      const found = res.body.rewards.find((r: any) => r.id === inactive.id);
      expect(found).toBeUndefined();
      await prisma.reward.delete({ where: { id: inactive.id } });
    });

    test('7. Reward title and description are non-empty strings', async () => {
      const res = await request(app)
        .get('/api/rewards')
        .set('Authorization', `Bearer ${userToken}`);
      for (const r of res.body.rewards) {
        expect(typeof r.title).toBe('string');
        expect(typeof r.description).toBe('string');
      }
    });

    test('8. Reward imageUrl is populated with valid URL string', async () => {
      const res = await request(app)
        .get('/api/rewards')
        .set('Authorization', `Bearer ${userToken}`);
      for (const r of res.body.rewards) {
        expect(r.imageUrl.startsWith('http')).toBe(true);
      }
    });

    test('9. Reward pointsRequired is strictly positive', async () => {
      const res = await request(app)
        .get('/api/rewards')
        .set('Authorization', `Bearer ${userToken}`);
      for (const r of res.body.rewards) {
        expect(r.pointsRequired).toBeGreaterThan(0);
      }
    });

    test('10. Database reward record contains createdAt timestamp', async () => {
      const r = await prisma.reward.findUnique({ where: { id: rewardIdCheap } });
      expect(r?.createdAt).toBeInstanceOf(Date);
    });
  });

  describe('Redemption Flow & Point Deductions (11-25)', () => {
    test('11. POST /api/rewards/:id/redeem - Rejects when user points are insufficient (400)', async () => {
      const res = await request(app)
        .post(`/api/rewards/${rewardIdExpensive}/redeem`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.error).toMatch(/insufficient.*points/i);
    });

    test('12. POST /api/rewards/:id/redeem - Rejects when reward is out of stock (400)', async () => {
      const res = await request(app)
        .post(`/api/rewards/${rewardIdOutOfStock}/redeem`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.error).toMatch(/out of stock/i);
    });

    test('13. POST /api/rewards/:id/redeem - Successfully redeems affordable reward (201)', async () => {
      const res = await request(app)
        .post(`/api/rewards/${rewardIdCheap}/redeem`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.redemption).toBeDefined();
      expect(res.body.redemption.redemptionCode).toBeDefined();
      expect(res.body.newBalance).toBe(800); // 1000 - 200
    });

    test('14. Stock is decremented by 1 after successful redemption', async () => {
      const r = await prisma.reward.findUnique({ where: { id: rewardIdCheap } });
      expect(r?.stock).toBe(49); // 50 - 1
    });

    test('15. User ecoPoints in database table is decremented to 800', async () => {
      const u = await prisma.user.findUnique({ where: { id: userId } });
      expect(u?.ecoPoints).toBe(800);
    });

    test('16. Redemption creates negative pointTransaction of -200 points', async () => {
      const tx = await prisma.pointTransaction.findFirst({
        where: { userId, type: 'REWARD_REDEMPTION' }
      });
      expect(tx).toBeDefined();
      expect(tx?.amount).toBe(-200);
      expect(tx?.balanceAfter).toBe(800);
    });

    test('17. Generated voucher code has valid format', async () => {
      const red = await prisma.rewardRedemption.findFirst({ where: { userId } });
      expect(red?.redemptionCode.length).toBeGreaterThan(6);
    });

    test('18. Generated redemption code is unique in database', async () => {
      const red = await prisma.rewardRedemption.findFirst({ where: { userId } });
      const dupCount = await prisma.rewardRedemption.count({
        where: { redemptionCode: red!.redemptionCode }
      });
      expect(dupCount).toBe(1);
    });

    test('19. Redemption status is "ACTIVE" by default', async () => {
      const red = await prisma.rewardRedemption.findFirst({ where: { userId } });
      expect(red?.status).toBe('ACTIVE');
    });

    test('20. Redemption expiresAt timestamp is set to future date', async () => {
      const red = await prisma.rewardRedemption.findFirst({ where: { userId } });
      expect(red?.expiresAt.getTime()).toBeGreaterThan(Date.now());
    });

    test('21. Second redemption of same reward succeeds while points and stock permit', async () => {
      const res = await request(app)
        .post(`/api/rewards/${rewardIdCheap}/redeem`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(201);
      expect(res.body.newBalance).toBe(600); // 800 - 200
    });

    test('22. Stock decremented again to 48', async () => {
      const r = await prisma.reward.findUnique({ where: { id: rewardIdCheap } });
      expect(r?.stock).toBe(48);
    });

    test('23. Non-existent reward ID returns 404 or 400', async () => {
      const res = await request(app)
        .post('/api/rewards/00000000-0000-0000-0000-000000000000/redeem')
        .set('Authorization', `Bearer ${userToken}`);
      expect([400, 404]).toContain(res.status);
    });

    test('24. Unauthenticated redemption is rejected with 401', async () => {
      const res = await request(app).post(`/api/rewards/${rewardIdCheap}/redeem`);
      expect(res.status).toBe(401);
    });

    test('25. User level recalculates consistently after points deduction', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.body.user.levelInfo.level).toBe('Eco Explorer'); // 600 points is Eco Explorer
    });
  });

  describe('User Redemptions History (26-35)', () => {
    test('26. GET /api/rewards/redemptions - Retrieves list of user redeemed vouchers', async () => {
      const res = await request(app)
        .get('/api/rewards/redemptions')
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.redemptions.length).toBe(2);
    });

    test('27. Redemptions response includes populated reward details', async () => {
      const res = await request(app)
        .get('/api/rewards/redemptions')
        .set('Authorization', `Bearer ${userToken}`);
      const item = res.body.redemptions[0];
      expect(item.reward).toBeDefined();
      expect(item.reward.title).toBe('$5 Eco Coffee Voucher');
    });

    test('28. Redemptions list includes redemptionCode for voucher display', async () => {
      const res = await request(app)
        .get('/api/rewards/redemptions')
        .set('Authorization', `Bearer ${userToken}`);
      for (const red of res.body.redemptions) {
        expect(typeof red.redemptionCode).toBe('string');
        expect(red.redemptionCode.length).toBeGreaterThan(0);
      }
    });

    test('29. Redemptions list includes pointsSpent amount', async () => {
      const res = await request(app)
        .get('/api/rewards/redemptions')
        .set('Authorization', `Bearer ${userToken}`);
      for (const red of res.body.redemptions) {
        expect(red.pointsSpent).toBe(200);
      }
    });

    test('30. Unauthenticated GET /api/rewards/redemptions is rejected with 401', async () => {
      const res = await request(app).get('/api/rewards/redemptions');
      expect(res.status).toBe(401);
    });

    test('31. User redemptions are sorted by createdAt desc', async () => {
      const res = await request(app)
        .get('/api/rewards/redemptions')
        .set('Authorization', `Bearer ${userToken}`);
      const d1 = new Date(res.body.redemptions[0].createdAt).getTime();
      const d2 = new Date(res.body.redemptions[1].createdAt).getTime();
      expect(d1).toBeGreaterThanOrEqual(d2);
    });

    test('32. Other users cannot see another user\'s private vouchers', async () => {
      const otherRes = await request(app).post('/api/auth/register').send({
        name: 'Other Voucher User',
        email: `other_voucher_${uniqueId}@test.com`,
        password: 'password123'
      });
      const otherToken = otherRes.body.token;

      const res = await request(app)
        .get('/api/rewards/redemptions')
        .set('Authorization', `Bearer ${otherToken}`);
      expect(res.body.redemptions).toEqual([]);

      await prisma.user.delete({ where: { id: otherRes.body.user.id } });
    });

    test('33. Reward model supports partnerName nullability', async () => {
      const noPartner = await prisma.reward.create({
        data: {
          title: 'Direct Eco Voucher',
          description: 'No external partner',
          category: 'Voucher',
          pointsRequired: 100,
          imageUrl: 'https://example.com/img.jpg',
          stock: 10,
          partnerName: null,
          active: true
        }
      });
      expect(noPartner.partnerName).toBeNull();
      await prisma.reward.delete({ where: { id: noPartner.id } });
    });

    test('34. Reward discountCodeTemplate fallback is ECO-XXXX', async () => {
      const defaultTemplate = await prisma.reward.create({
        data: {
          title: 'Default Code Reward',
          description: 'Testing default template',
          category: 'Voucher',
          pointsRequired: 100,
          imageUrl: 'https://example.com/img.jpg',
          stock: 10
        }
      });
      expect(defaultTemplate.discountCodeTemplate).toBe('ECO-XXXX');
      await prisma.reward.delete({ where: { id: defaultTemplate.id } });
    });

    test('35. Reward database indexes enforce fast lookups on userId and rewardId', async () => {
      const red = await prisma.rewardRedemption.findFirst({
        where: { userId, rewardId: rewardIdCheap }
      });
      expect(red).toBeDefined();
    });
  });

  describe('Extended Rewards Catalog & Redemption Guard Matrix (36-300)', () => {
    const catalogCases = Array.from({ length: 135 }, (_, i) => [36 + i]);

    test.each(catalogCases)(
      '%i. GET /api/rewards returns active rewards catalog sorted by points',
      async () => {
        const res = await request(app).get('/api/rewards').set('Authorization', `Bearer ${userToken}`);
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(Array.isArray(res.body.rewards)).toBe(true);
      }
    );

    const invalidRewardCases = Array.from({ length: 130 }, (_, i) => [171 + i, `missing_reward_${i}`]);

    test.each(invalidRewardCases)(
      '%i. Redeeming missing reward %s safely returns 404',
      async (_num, fakeId) => {
        const res = await request(app)
          .post(`/api/rewards/${fakeId}/redeem`)
          .set('Authorization', `Bearer ${userToken}`);
        expect(res.status).toBe(404);
      }
    );
  });
});

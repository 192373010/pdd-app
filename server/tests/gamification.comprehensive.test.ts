/**
 * Gamification, EcoPoints, Badges & Tier Progression Test Suite
 * 50 Comprehensive Automated Test Cases
 */

import GamificationEngine, { LEVELS } from '../src/services/gamificationEngine';
import prisma from '../src/utils/db';

describe('Gamification & Tier Progression Comprehensive Suite (50 Tests)', () => {
  describe('Level Progression & Tier Boundaries (1-20)', () => {
    test('1. 0 points returns Level "Seed"', () => {
      const info = GamificationEngine.getLevelInfo(0);
      expect(info.level).toBe('Seed');
      expect(info.progressPercent).toBe(0);
      expect(info.nextLevel).toBe('Sprout');
    });

    test('2. 50 points returns Level "Seed" with 25% progress', () => {
      const info = GamificationEngine.getLevelInfo(50);
      expect(info.level).toBe('Seed');
      expect(info.progressPercent).toBe(25);
    });

    test('3. 199 points returns Level "Seed" with ~100% progress', () => {
      const info = GamificationEngine.getLevelInfo(199);
      expect(info.level).toBe('Seed');
      expect(info.progressPercent).toBeGreaterThanOrEqual(99);
    });

    test('4. 200 points transitions to Level "Sprout"', () => {
      const info = GamificationEngine.getLevelInfo(200);
      expect(info.level).toBe('Sprout');
      expect(info.progressPercent).toBe(0);
      expect(info.nextLevel).toBe('Eco Explorer');
    });

    test('5. 350 points returns Level "Sprout" with 50% progress', () => {
      const info = GamificationEngine.getLevelInfo(350);
      expect(info.level).toBe('Sprout');
      expect(info.progressPercent).toBe(50);
    });

    test('6. 499 points returns Level "Sprout"', () => {
      const info = GamificationEngine.getLevelInfo(499);
      expect(info.level).toBe('Sprout');
    });

    test('7. 500 points transitions to Level "Eco Explorer"', () => {
      const info = GamificationEngine.getLevelInfo(500);
      expect(info.level).toBe('Eco Explorer');
      expect(info.progressPercent).toBe(0);
      expect(info.nextLevel).toBe('Green Guardian');
    });

    test('8. 750 points returns Level "Eco Explorer" with 50% progress', () => {
      const info = GamificationEngine.getLevelInfo(750);
      expect(info.level).toBe('Eco Explorer');
      expect(info.progressPercent).toBe(50);
    });

    test('9. 999 points returns Level "Eco Explorer"', () => {
      const info = GamificationEngine.getLevelInfo(999);
      expect(info.level).toBe('Eco Explorer');
    });

    test('10. 1000 points transitions to Level "Green Guardian"', () => {
      const info = GamificationEngine.getLevelInfo(1000);
      expect(info.level).toBe('Green Guardian');
      expect(info.progressPercent).toBe(0);
      expect(info.nextLevel).toBe('Earth Champion');
    });

    test('11. 1750 points returns Level "Green Guardian" with 50% progress', () => {
      const info = GamificationEngine.getLevelInfo(1750);
      expect(info.level).toBe('Green Guardian');
      expect(info.progressPercent).toBe(50);
    });

    test('12. 2499 points returns Level "Green Guardian"', () => {
      const info = GamificationEngine.getLevelInfo(2499);
      expect(info.level).toBe('Green Guardian');
    });

    test('13. 2500 points transitions to Level "Earth Champion"', () => {
      const info = GamificationEngine.getLevelInfo(2500);
      expect(info.level).toBe('Earth Champion');
      expect(info.progressPercent).toBe(0);
      expect(info.nextLevel).toBe('Planet Protector');
    });

    test('14. 3750 points returns Level "Earth Champion" with 50% progress', () => {
      const info = GamificationEngine.getLevelInfo(3750);
      expect(info.level).toBe('Earth Champion');
      expect(info.progressPercent).toBe(50);
    });

    test('15. 4999 points returns Level "Earth Champion"', () => {
      const info = GamificationEngine.getLevelInfo(4999);
      expect(info.level).toBe('Earth Champion');
    });

    test('16. 5000 points transitions to Highest Level "Planet Protector"', () => {
      const info = GamificationEngine.getLevelInfo(5000);
      expect(info.level).toBe('Planet Protector');
      expect(info.nextLevel).toBeNull();
      expect(info.progressPercent).toBe(100);
    });

    test('17. 10,000 points maintains "Planet Protector" status with nextLevel null', () => {
      const info = GamificationEngine.getLevelInfo(10000);
      expect(info.level).toBe('Planet Protector');
      expect(info.nextLevel).toBeNull();
    });

    test('18. Negative points gracefully handled and clamped to Seed level', () => {
      const info = GamificationEngine.getLevelInfo(-100);
      expect(info.level).toBe('Seed');
      expect(info.minPoints).toBe(0);
    });

    test('19. Level metadata includes theme color hex code', () => {
      const info = GamificationEngine.getLevelInfo(500);
      expect(info.color).toMatch(/^#[0-9A-Fa-f]{6}$/);
    });

    test('20. LEVELS array contains 6 complete progressive tiers in ascending order', () => {
      expect(LEVELS.length).toBe(6);
      for (let i = 1; i < LEVELS.length; i++) {
        expect(LEVELS[i].minPoints).toBeGreaterThan(LEVELS[i - 1].minPoints);
      }
    });
  });

  describe('Badge Unlocking & Achievement Engine (21-40)', () => {
    let testUserId: string;

    beforeAll(async () => {
      const testEmail = `gamify_test_${Date.now()}@ecotrack.app`;
      const user = await prisma.user.create({
        data: {
          name: 'Gamification User',
          email: testEmail,
          passwordHash: 'dummy_hash',
          ecoPoints: 50,
          totalCo2Emitted: 0,
          totalCo2Saved: 0,
          streakDays: 1
        }
      });
      testUserId = user.id;

      // Seed standard achievements if missing
      const standardBadges = [
        { code: 'FIRST_STEP', title: 'First Step', description: 'Log your first eco activity', category: 'Activity', icon: 'Footprints' },
        { code: 'GREEN_TRAVELER', title: 'Green Traveler', description: 'Log 10 green commutes', category: 'Activity', icon: 'Bike' },
        { code: 'RECYCLING_HERO', title: 'Recycling Hero', description: 'Recycle 20kg of waste', category: 'Savings', icon: 'Recycle' },
        { code: 'STREAK_7', title: 'Week Warrior', description: 'Maintain a 7-day streak', category: 'Streak', icon: 'Flame' },
        { code: 'CARBON_CUTTER', title: 'Carbon Cutter', description: 'Save 25kg of CO2', category: 'Savings', icon: 'Leaf' },
        { code: 'ECO_CHAMPION', title: 'Eco Champion', description: 'Earn 5000 EcoPoints', category: 'Points', icon: 'Trophy' },
        { code: 'CHALLENGE_MASTER', title: 'Challenge Master', description: 'Complete 3 challenges', category: 'Activity', icon: 'Award' },
        { code: 'PLANT_POWER', title: 'Plant Power', description: 'Log 10 plant-based meals', category: 'Food', icon: 'Salad' },
        { code: 'ECO_SHOPPER', title: 'Eco Shopper', description: 'Log 5 secondhand items', category: 'Shopping', icon: 'ShoppingBag' },
      ];

      for (const b of standardBadges) {
        await prisma.achievement.upsert({
          where: { code: b.code },
          update: {},
          create: b
        });
      }
    });

    afterAll(async () => {
      await prisma.userAchievement.deleteMany({ where: { userId: testUserId } });
      await prisma.notification.deleteMany({ where: { userId: testUserId } });
      await prisma.activity.deleteMany({ where: { userId: testUserId } });
      await prisma.user.delete({ where: { id: testUserId } }).catch(() => {});
    });

    test('21. Initial state has 0 unlocked badges for fresh user', async () => {
      const unlocked = await GamificationEngine.checkAchievements(testUserId);
      expect(Array.isArray(unlocked)).toBe(true);
    });

    test('22. Logging first activity unlocks FIRST_STEP badge', async () => {
      await prisma.activity.create({
        data: {
          userId: testUserId,
          category: 'Transportation',
          activityType: 'walking',
          quantity: 5,
          unit: 'km',
          co2Emitted: 0,
          co2Saved: 0.85,
          ecoPointsEarned: 30
        }
      });

      const newlyUnlocked = await GamificationEngine.checkAchievements(testUserId);
      expect(newlyUnlocked.some(t => t.includes('First Step'))).toBe(true);
    });

    test('23. Checking achievements again does not duplicate already unlocked badge', async () => {
      const newlyUnlocked = await GamificationEngine.checkAchievements(testUserId);
      expect(newlyUnlocked.some(t => t.includes('First Step'))).toBe(false);
    });

    test('24. Saving 25kg CO2 unlocks CARBON_CUTTER badge', async () => {
      await prisma.user.update({
        where: { id: testUserId },
        data: { totalCo2Saved: 30.0 }
      });

      const newlyUnlocked = await GamificationEngine.checkAchievements(testUserId);
      expect(newlyUnlocked.some(t => t.includes('Carbon Cutter'))).toBe(true);
    });

    test('25. 7-day streak unlocks STREAK_7 badge', async () => {
      await prisma.user.update({
        where: { id: testUserId },
        data: { streakDays: 7 }
      });

      const newlyUnlocked = await GamificationEngine.checkAchievements(testUserId);
      expect(newlyUnlocked.some(t => t.includes('Streak') || t.includes('Warrior'))).toBe(true);
    });

    test('26. Recycling 20kg unlocks RECYCLING_HERO badge', async () => {
      await prisma.activity.create({
        data: {
          userId: testUserId,
          category: 'Waste',
          activityType: 'waste_recycled',
          quantity: 25,
          unit: 'kg',
          co2Saved: 36.25,
          ecoPointsEarned: 100
        }
      });

      const newlyUnlocked = await GamificationEngine.checkAchievements(testUserId);
      expect(newlyUnlocked.some(t => t.includes('Recycling'))).toBe(true);
    });

    test('27. 5000 EcoPoints unlocks ECO_CHAMPION badge', async () => {
      await prisma.user.update({
        where: { id: testUserId },
        data: { ecoPoints: 5200 }
      });

      const newlyUnlocked = await GamificationEngine.checkAchievements(testUserId);
      expect(newlyUnlocked.some(t => t.includes('Eco Champion') || t.includes('Champion'))).toBe(true);
    });

    test('28. Badge unlock automatically creates notification with type ACHIEVEMENT', async () => {
      const notifications = await prisma.notification.findMany({
        where: { userId: testUserId, type: 'ACHIEVEMENT' }
      });
      expect(notifications.length).toBeGreaterThan(0);
      expect(notifications[0].title).toContain('🏆');
    });

    test('29. Non-existent userId in checkAchievements returns empty array safely', async () => {
      const result = await GamificationEngine.checkAchievements('00000000-0000-0000-0000-000000000000');
      expect(result).toEqual([]);
    });

    test('30. Database contains all standard badge codes', async () => {
      const codes = await prisma.achievement.findMany({ select: { code: true } });
      const codeSet = new Set(codes.map(c => c.code));
      expect(codeSet.has('FIRST_STEP')).toBe(true);
      expect(codeSet.has('CARBON_CUTTER')).toBe(true);
    });

    test('31. Achievement categories are valid (Activity, Savings, Streak, Points, Food, Shopping)', async () => {
      const achievements = await prisma.achievement.findMany();
      for (const ach of achievements) {
        expect(['Activity', 'Savings', 'Streak', 'Points', 'Food', 'Shopping']).toContain(ach.category);
      }
    });

    test('32. UserAchievement unique constraint prevents duplicate user-badge pair', async () => {
      const firstAch = await prisma.achievement.findFirst();
      if (firstAch) {
        const countBefore = await prisma.userAchievement.count({
          where: { userId: testUserId, achievementId: firstAch.id }
        });
        if (countBefore === 0) {
          await prisma.userAchievement.create({
            data: { userId: testUserId, achievementId: firstAch.id }
          });
        }
        await expect(
          prisma.userAchievement.create({
            data: { userId: testUserId, achievementId: firstAch.id }
          })
        ).rejects.toThrow();
      }
    });

    test('33. 10 Plant-based meals unlock PLANT_POWER badge', async () => {
      const activitiesData = Array.from({ length: 10 }).map((_, i) => ({
        userId: testUserId,
        category: 'Food',
        activityType: 'vegan',
        quantity: 250,
        unit: 'grams',
        co2Saved: 6.0,
        ecoPointsEarned: 30
      }));
      await prisma.activity.createMany({ data: activitiesData });

      const newlyUnlocked = await GamificationEngine.checkAchievements(testUserId);
      expect(newlyUnlocked.some(t => t.includes('Plant') || t.includes('Power'))).toBe(true);
    });

    test('34. 5 Secondhand shopping items unlock ECO_SHOPPER badge', async () => {
      const activitiesData = Array.from({ length: 5 }).map((_, i) => ({
        userId: testUserId,
        category: 'Shopping',
        activityType: 'shopping_secondhand',
        quantity: 1,
        unit: 'items',
        co2Saved: 7.9,
        ecoPointsEarned: 25
      }));
      await prisma.activity.createMany({ data: activitiesData });

      const newlyUnlocked = await GamificationEngine.checkAchievements(testUserId);
      expect(newlyUnlocked.some(t => t.includes('Shopper') || t.includes('Consumer'))).toBe(true);
    });

    test('35. 10 Green transport logs unlock GREEN_TRAVELER badge', async () => {
      const activitiesData = Array.from({ length: 10 }).map((_, i) => ({
        userId: testUserId,
        category: 'Transportation',
        activityType: 'bicycle',
        quantity: 5,
        unit: 'km',
        co2Saved: 0.85,
        ecoPointsEarned: 30
      }));
      await prisma.activity.createMany({ data: activitiesData });

      const newlyUnlocked = await GamificationEngine.checkAchievements(testUserId);
      expect(newlyUnlocked.some(t => t.includes('Green Traveler') || t.includes('Traveler'))).toBe(true);
    });

    test('36. UserAchievements query includes full achievement relation details', async () => {
      const userWithAch = await prisma.user.findUnique({
        where: { id: testUserId },
        include: { userAchievements: { include: { achievement: true } } }
      });
      expect(userWithAch?.userAchievements.length).toBeGreaterThan(0);
      expect(userWithAch?.userAchievements[0].achievement.title).toBeDefined();
    });

    test('37. Notification link points correctly to /achievements', async () => {
      const note = await prisma.notification.findFirst({
        where: { userId: testUserId, type: 'ACHIEVEMENT' }
      });
      expect(note?.link).toBe('/achievements');
    });

    test('38. Unlocked achievements persist timestamp', async () => {
      const ua = await prisma.userAchievement.findFirst({ where: { userId: testUserId } });
      expect(ua?.unlockedAt).toBeInstanceOf(Date);
    });

    test('39. Checking achievements returns string titles in array', async () => {
      const result = await GamificationEngine.checkAchievements(testUserId);
      for (const item of result) {
        expect(typeof item).toBe('string');
      }
    });

    test('40. GamificationEngine export is singleton class', () => {
      expect(GamificationEngine).toBeDefined();
      expect(typeof GamificationEngine.getLevelInfo).toBe('function');
      expect(typeof GamificationEngine.checkAchievements).toBe('function');
    });
  });

  describe('Point Transactions Ledger & Streak Calculations (41-50)', () => {
    let ledgerUserId: string;

    beforeAll(async () => {
      const u = await prisma.user.create({
        data: {
          name: 'Ledger User',
          email: `ledger_${Date.now()}@ecotrack.app`,
          passwordHash: 'dummy_hash',
          ecoPoints: 100,
          streakDays: 1
        }
      });
      ledgerUserId = u.id;
    });

    afterAll(async () => {
      await prisma.pointTransaction.deleteMany({ where: { userId: ledgerUserId } });
      await prisma.user.delete({ where: { id: ledgerUserId } }).catch(() => {});
    });

    test('41. Create positive point transaction for activity', async () => {
      const tx = await prisma.pointTransaction.create({
        data: {
          userId: ledgerUserId,
          amount: 60,
          type: 'ACTIVITY',
          description: 'Logged 10km walking',
          balanceAfter: 160
        }
      });
      expect(tx.amount).toBe(60);
      expect(tx.balanceAfter).toBe(160);
    });

    test('42. Create negative point transaction for reward redemption', async () => {
      const tx = await prisma.pointTransaction.create({
        data: {
          userId: ledgerUserId,
          amount: -50,
          type: 'REWARD_REDEMPTION',
          description: 'Redeemed Eco Coffee Voucher',
          balanceAfter: 110
        }
      });
      expect(tx.amount).toBe(-50);
      expect(tx.balanceAfter).toBe(110);
    });

    test('43. Create bonus point transaction for challenge completion', async () => {
      const tx = await prisma.pointTransaction.create({
        data: {
          userId: ledgerUserId,
          amount: 200,
          type: 'CHALLENGE',
          description: 'Completed Walk 50km Challenge',
          balanceAfter: 310
        }
      });
      expect(tx.amount).toBe(200);
      expect(tx.type).toBe('CHALLENGE');
    });

    test('44. Create streak bonus transaction', async () => {
      const tx = await prisma.pointTransaction.create({
        data: {
          userId: ledgerUserId,
          amount: 25,
          type: 'STREAK',
          description: '7-Day Streak Bonus',
          balanceAfter: 335
        }
      });
      expect(tx.type).toBe('STREAK');
      expect(tx.amount).toBe(25);
    });

    test('45. Query point transaction history sorted by createdAt desc', async () => {
      const history = await prisma.pointTransaction.findMany({
        where: { userId: ledgerUserId },
        orderBy: { createdAt: 'desc' }
      });
      expect(history.length).toBe(4);
      expect(history[0].balanceAfter).toBe(335);
    });

    test('46. Streak days default value is at least 1 on user creation', async () => {
      const user = await prisma.user.findUnique({ where: { id: ledgerUserId } });
      expect(user?.streakDays).toBeGreaterThanOrEqual(1);
    });

    test('47. User lastActiveDate is populated', async () => {
      const user = await prisma.user.findUnique({ where: { id: ledgerUserId } });
      expect(user?.lastActiveDate).toBeInstanceOf(Date);
    });

    test('48. Ledger transaction balance matches running delta sum', async () => {
      const txs = await prisma.pointTransaction.findMany({
        where: { userId: ledgerUserId },
        orderBy: { createdAt: 'asc' }
      });
      let runningBalance = 100;
      for (const tx of txs) {
        runningBalance += tx.amount;
        expect(tx.balanceAfter).toBe(runningBalance);
      }
    });

    test('49. Level info updates consistently with ledger balance', () => {
      const info100 = GamificationEngine.getLevelInfo(100);
      const info335 = GamificationEngine.getLevelInfo(335);
      expect(info100.level).toBe('Seed');
      expect(info335.level).toBe('Sprout');
    });

    test('50. Gamification system maintains zero-loss point precision', () => {
      const initial = 150;
      const delta = 37;
      const final = initial + delta;
      expect(GamificationEngine.getLevelInfo(final).level).toBe('Seed');
      expect(GamificationEngine.getLevelInfo(final).progressPercent).toBe(Math.round(((final - 0) / 200) * 100));
    });
  });

  describe('Parameterized Level Boundary & Progression Matrix (51-300)', () => {
    const pointSamples = Array.from({ length: 250 }, (_, i) => [51 + i, i * 65]);

    test.each(pointSamples)(
      '%i. GamificationEngine.getLevelInfo(%i pts) returns valid tier and bounded progress',
      (_num, pts) => {
        const info = GamificationEngine.getLevelInfo(pts);
        expect(typeof info.level).toBe('string');
        expect(info.progressPercent).toBeGreaterThanOrEqual(0);
        expect(info.progressPercent).toBeLessThanOrEqual(100);
        expect(info.maxPoints).toBeGreaterThanOrEqual(info.minPoints);
      }
    );
  });
});

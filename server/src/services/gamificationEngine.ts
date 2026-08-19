import prisma from '../utils/db';

export interface LevelInfo {
  level: string;
  minPoints: number;
  maxPoints: number;
  nextLevel: string | null;
  progressPercent: number;
  color: string;
}

export const LEVELS = [
  { level: 'Seed', minPoints: 0, maxPoints: 200, nextLevel: 'Sprout', color: '#84CC16' },
  { level: 'Sprout', minPoints: 200, maxPoints: 500, nextLevel: 'Eco Explorer', color: '#10B981' },
  { level: 'Eco Explorer', minPoints: 500, maxPoints: 1000, nextLevel: 'Green Guardian', color: '#059669' },
  { level: 'Green Guardian', minPoints: 1000, maxPoints: 2500, nextLevel: 'Earth Champion', color: '#166534' },
  { level: 'Earth Champion', minPoints: 2500, maxPoints: 5000, nextLevel: 'Planet Protector', color: '#047857' },
  { level: 'Planet Protector', minPoints: 5000, maxPoints: 100000, nextLevel: null, color: '#064E3B' },
];

export class GamificationEngine {
  /**
   * Get Level details for a given point total
   */
  public static getLevelInfo(points: number): LevelInfo {
    for (const lvl of LEVELS) {
      if (points >= lvl.minPoints && (lvl.nextLevel === null || points < lvl.maxPoints)) {
        const range = lvl.maxPoints - lvl.minPoints;
        const progressInLevel = points - lvl.minPoints;
        const progressPercent = lvl.nextLevel ? Math.min(100, Math.round((progressInLevel / range) * 100)) : 100;
        return {
          level: lvl.level,
          minPoints: lvl.minPoints,
          maxPoints: lvl.maxPoints,
          nextLevel: lvl.nextLevel,
          progressPercent,
          color: lvl.color
        };
      }
    }
    return {
      level: 'Seed',
      minPoints: 0,
      maxPoints: 200,
      nextLevel: 'Sprout',
      progressPercent: 0,
      color: '#84CC16'
    };
  }

  /**
   * Check and unlock achievements for a user based on their current stats
   */
  public static async checkAchievements(userId: string): Promise<string[]> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        activities: true,
        userAchievements: { include: { achievement: true } },
        userChallenges: { where: { completed: true } }
      }
    });

    if (!user) return [];

    const unlockedCodes = new Set(user.userAchievements.map(ua => ua.achievement.code));
    const newlyUnlocked: string[] = [];

    const allAchievements = await prisma.achievement.findMany();

    const activityCount = user.activities.length;
    const greenTransportCount = user.activities.filter(a =>
      a.category === 'Transportation' && ['walking', 'bicycle', 'bus', 'train', 'metro'].includes(a.activityType.toLowerCase())
    ).length;
    const recycledKg = user.activities
      .filter(a => a.category === 'Waste' && (a.activityType.includes('recycled') || a.activityType.includes('recycling')))
      .reduce((sum, a) => sum + a.quantity, 0);
    const plantMealsCount = user.activities.filter(a =>
      a.category === 'Food' && (a.activityType.includes('vegan') || a.activityType.includes('vegetarian'))
    ).length;
    const secondhandCount = user.activities.filter(a =>
      a.category === 'Shopping' && (a.activityType.includes('secondhand') || a.activityType.includes('thrift'))
    ).length;
    const completedChallengesCount = user.userChallenges.length;

    for (const ach of allAchievements) {
      if (unlockedCodes.has(ach.code)) continue;

      let eligible = false;
      switch (ach.code) {
        case 'FIRST_STEP':
          eligible = activityCount >= 1;
          break;
        case 'GREEN_TRAVELER':
          eligible = greenTransportCount >= 10;
          break;
        case 'RECYCLING_HERO':
          eligible = recycledKg >= 20;
          break;
        case 'STREAK_7':
          eligible = user.streakDays >= 7;
          break;
        case 'CARBON_CUTTER':
          eligible = user.totalCo2Saved >= 25.0;
          break;
        case 'ECO_CHAMPION':
          eligible = user.ecoPoints >= 5000;
          break;
        case 'CHALLENGE_MASTER':
          eligible = completedChallengesCount >= 3;
          break;
        case 'PLANT_POWER':
          eligible = plantMealsCount >= 10;
          break;
        case 'ECO_SHOPPER':
          eligible = secondhandCount >= 5;
          break;
        default:
          if (ach.pointsThreshold > 0 && user.ecoPoints >= ach.pointsThreshold) eligible = true;
          if (ach.co2Threshold > 0 && user.totalCo2Saved >= ach.co2Threshold) eligible = true;
          if (ach.activityThreshold > 0 && activityCount >= ach.activityThreshold) eligible = true;
          break;
      }

      if (eligible) {
        await prisma.userAchievement.create({
          data: {
            userId: user.id,
            achievementId: ach.id
          }
        });

        // Create in-app notification
        await prisma.notification.create({
          data: {
            userId: user.id,
            title: `🏆 Badge Unlocked: ${ach.title}!`,
            message: `You earned the "${ach.title}" badge: ${ach.description}`,
            type: 'ACHIEVEMENT',
            link: '/achievements'
          }
        });

        newlyUnlocked.push(ach.title);
      }
    }

    return newlyUnlocked;
  }
}

export default GamificationEngine;

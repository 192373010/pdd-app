import { Response } from 'express';
import { AuthRequest } from '../types';
import prisma from '../utils/db';
import GamificationEngine from '../services/gamificationEngine';

export const getAchievements = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;

    // Run dynamic check in case of new eligible badges
    await GamificationEngine.checkAchievements(userId);

    const [allAchievements, userAchievements, user] = await Promise.all([
      prisma.achievement.findMany({ orderBy: { pointsThreshold: 'asc' } }),
      prisma.userAchievement.findMany({
        where: { userId },
        include: { achievement: true }
      }),
      prisma.user.findUnique({
        where: { id: userId },
        include: { activities: true, userChallenges: { where: { completed: true } } }
      })
    ]);

    const unlockedMap = new Map(userAchievements.map(ua => [ua.achievementId, ua.unlockedAt]));

    const activityCount = user?.activities.length || 0;
    const greenTransportCount = user?.activities.filter(a =>
      a.category === 'Transportation' && ['walking', 'bicycle', 'bus', 'train', 'metro'].includes(a.activityType.toLowerCase())
    ).length || 0;
    const recycledKg = user?.activities
      .filter(a => a.category === 'Waste' && (a.activityType.includes('recycled') || a.activityType.includes('recycling')))
      .reduce((sum, a) => sum + a.quantity, 0) || 0;

    const formatted = allAchievements.map(ach => {
      const isUnlocked = unlockedMap.has(ach.id);
      let progressPercent = 0;

      if (isUnlocked) {
        progressPercent = 100;
      } else {
        if (ach.code === 'FIRST_STEP') progressPercent = activityCount >= 1 ? 100 : 0;
        else if (ach.code === 'GREEN_TRAVELER') progressPercent = Math.min(100, Math.round((greenTransportCount / 10) * 100));
        else if (ach.code === 'RECYCLING_HERO') progressPercent = Math.min(100, Math.round((recycledKg / 20) * 100));
        else if (ach.code === 'STREAK_7') progressPercent = Math.min(100, Math.round(((user?.streakDays || 1) / 7) * 100));
        else if (ach.code === 'CARBON_CUTTER') progressPercent = Math.min(100, Math.round(((user?.totalCo2Saved || 0) / 25) * 100));
        else if (ach.code === 'ECO_CHAMPION') progressPercent = Math.min(100, Math.round(((user?.ecoPoints || 0) / 5000) * 100));
        else if (ach.code === 'CHALLENGE_MASTER') progressPercent = Math.min(100, Math.round(((user?.userChallenges.length || 0) / 3) * 100));
        else if (ach.pointsThreshold > 0) progressPercent = Math.min(100, Math.round(((user?.ecoPoints || 0) / ach.pointsThreshold) * 100));
        else if (ach.co2Threshold > 0) progressPercent = Math.min(100, Math.round(((user?.totalCo2Saved || 0) / ach.co2Threshold) * 100));
        else if (ach.activityThreshold > 0) progressPercent = Math.min(100, Math.round((activityCount / ach.activityThreshold) * 100));
      }

      return {
        id: ach.id,
        code: ach.code,
        title: ach.title,
        description: ach.description,
        category: ach.category,
        icon: ach.icon,
        isUnlocked,
        unlockedAt: unlockedMap.get(ach.id) || null,
        progressPercent
      };
    });

    res.json({
      success: true,
      totalBadges: allAchievements.length,
      unlockedCount: userAchievements.length,
      achievements: formatted
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

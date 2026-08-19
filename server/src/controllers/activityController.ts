import { Response } from 'express';
import { AuthRequest } from '../types';
import prisma from '../utils/db';
import CarbonEngine from '../services/carbonEngine';
import GamificationEngine from '../services/gamificationEngine';

export const calculatePreview = async (req: AuthRequest, res: Response) => {
  try {
    const { category, activityType, quantity, unit, vehicleType, fuelType, cookingMethod } = req.body;

    if (!category || !activityType || quantity === undefined) {
      return res.status(400).json({ success: false, error: 'Category, activityType, and quantity are required.' });
    }

    const result = await CarbonEngine.calculate({
      category,
      activityType,
      quantity: Number(quantity),
      unit: unit || 'units',
      vehicleType,
      fuelType,
      cookingMethod
    });

    res.json({ success: true, result });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const createActivity = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { category, activityType, quantity, unit, vehicleType, fuelType, cookingMethod, notes, activityDate } = req.body;

    if (!category || !activityType || quantity === undefined) {
      return res.status(400).json({ success: false, error: 'Category, activityType, and quantity are required.' });
    }

    const calc = await CarbonEngine.calculate({
      category,
      activityType,
      quantity: Number(quantity),
      unit: unit || 'units',
      vehicleType,
      fuelType,
      cookingMethod
    });

    const parsedDate = activityDate ? new Date(activityDate) : new Date();

    // Transactional save for data integrity
    const [activity, updatedUser] = await prisma.$transaction(async (tx) => {
      // 1. Create activity
      const act = await tx.activity.create({
        data: {
          userId,
          category,
          activityType,
          quantity: Number(quantity),
          unit: unit || 'units',
          vehicleType: vehicleType || null,
          fuelType: fuelType || null,
          cookingMethod: cookingMethod || null,
          co2Emitted: calc.co2Emitted,
          co2Saved: calc.co2Saved,
          ecoPointsEarned: calc.ecoPointsEarned,
          notes: notes || null,
          activityDate: parsedDate
        }
      });

      // 2. Fetch current user
      const curr = await tx.user.findUniqueOrThrow({ where: { id: userId } });
      const newPoints = curr.ecoPoints + calc.ecoPointsEarned;
      const newEmitted = Number((curr.totalCo2Emitted + calc.co2Emitted).toFixed(2));
      const newSaved = Number((curr.totalCo2Saved + calc.co2Saved).toFixed(2));

      const levelInfo = GamificationEngine.getLevelInfo(newPoints);

      // 3. Update user metrics
      const u = await tx.user.update({
        where: { id: userId },
        data: {
          ecoPoints: newPoints,
          totalCo2Emitted: newEmitted,
          totalCo2Saved: newSaved,
          level: levelInfo.level,
          lastActiveDate: new Date()
        }
      });

      // 4. Create point transaction
      await tx.pointTransaction.create({
        data: {
          userId,
          amount: calc.ecoPointsEarned,
          type: 'ACTIVITY',
          description: `Logged ${category} activity (${quantity} ${unit || 'units'} ${activityType})`,
          balanceAfter: newPoints
        }
      });

      // 5. Update any active joined challenges that match
      const activeUserChallenges = await tx.userChallenge.findMany({
        where: {
          userId,
          completed: false,
          challenge: { active: true, category }
        },
        include: { challenge: true }
      });

      for (const uc of activeUserChallenges) {
        const addedProgress = Number(quantity);
        const newProgress = uc.currentProgress + addedProgress;
        const isComplete = newProgress >= uc.challenge.targetQuantity;

        await tx.userChallenge.update({
          where: { id: uc.id },
          data: {
            currentProgress: newProgress,
            completed: isComplete,
            completedAt: isComplete ? new Date() : null
          }
        });

        if (isComplete) {
          await tx.notification.create({
            data: {
              userId,
              title: `🎉 Challenge Completed: ${uc.challenge.title}!`,
              message: `You've reached the target! Claim your +${uc.challenge.rewardPoints} Eco Points on the Challenges page.`,
              type: 'CHALLENGE',
              link: '/challenges'
            }
          });
        }
      }

      return [act, u];
    });

    // Check achievement unlocks asynchronously
    const unlockedBadges = await GamificationEngine.checkAchievements(userId);

    const levelInfo = GamificationEngine.getLevelInfo(updatedUser.ecoPoints);

    res.status(201).json({
      success: true,
      activity,
      calculation: calc,
      user: {
        ecoPoints: updatedUser.ecoPoints,
        totalCo2Emitted: updatedUser.totalCo2Emitted,
        totalCo2Saved: updatedUser.totalCo2Saved,
        levelInfo
      },
      unlockedBadges
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Could not record activity' });
  }
};

export const listActivities = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { category, search, startDate, endDate, page = '1', limit = '10' } = req.query;

    const pageNum = Math.max(1, parseInt(page as string) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit as string) || 10));
    const skip = (pageNum - 1) * limitNum;

    const whereClause: any = { userId };

    if (category && category !== 'All') {
      whereClause.category = category as string;
    }

    if (search) {
      whereClause.OR = [
        { activityType: { contains: search as string } },
        { notes: { contains: search as string } },
        { vehicleType: { contains: search as string } },
        { cookingMethod: { contains: search as string } }
      ];
    }

    if (startDate || endDate) {
      whereClause.activityDate = {};
      if (startDate) whereClause.activityDate.gte = new Date(startDate as string);
      if (endDate) whereClause.activityDate.lte = new Date(endDate as string);
    }

    const [activities, totalCount] = await Promise.all([
      prisma.activity.findMany({
        where: whereClause,
        orderBy: { activityDate: 'desc' },
        skip,
        take: limitNum
      }),
      prisma.activity.count({ where: whereClause })
    ]);

    res.json({
      success: true,
      activities,
      pagination: {
        page: pageNum,
        limit: limitNum,
        totalCount,
        totalPages: Math.ceil(totalCount / limitNum)
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getActivityById = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;

    const activity = await prisma.activity.findFirst({
      where: { id, userId }
    });

    if (!activity) {
      return res.status(404).json({ success: false, error: 'Activity not found' });
    }

    res.json({ success: true, activity });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const deleteActivity = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;

    const activity = await prisma.activity.findFirst({
      where: { id, userId }
    });

    if (!activity) {
      return res.status(404).json({ success: false, error: 'Activity not found' });
    }

    await prisma.$transaction(async (tx) => {
      // 1. Delete activity
      await tx.activity.delete({ where: { id } });

      // 2. Adjust user totals
      const curr = await tx.user.findUniqueOrThrow({ where: { id: userId } });
      const newPoints = Math.max(0, curr.ecoPoints - activity.ecoPointsEarned);
      const newEmitted = Math.max(0, Number((curr.totalCo2Emitted - activity.co2Emitted).toFixed(2)));
      const newSaved = Math.max(0, Number((curr.totalCo2Saved - activity.co2Saved).toFixed(2)));

      const levelInfo = GamificationEngine.getLevelInfo(newPoints);

      await tx.user.update({
        where: { id: userId },
        data: {
          ecoPoints: newPoints,
          totalCo2Emitted: newEmitted,
          totalCo2Saved: newSaved,
          level: levelInfo.level
        }
      });

      // 3. Create deduction point transaction
      if (activity.ecoPointsEarned > 0) {
        await tx.pointTransaction.create({
          data: {
            userId,
            amount: -activity.ecoPointsEarned,
            type: 'ADJUSTMENT',
            description: `Deleted activity: ${activity.category} - ${activity.activityType}`,
            balanceAfter: newPoints
          }
        });
      }
    });

    res.json({ success: true, message: 'Activity deleted successfully.' });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

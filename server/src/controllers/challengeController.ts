import { Response } from 'express';
import { AuthRequest } from '../types';
import prisma from '../utils/db';
import GamificationEngine from '../services/gamificationEngine';

export const getChallenges = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;

    const challenges = await prisma.challenge.findMany({
      where: { active: true },
      include: {
        userChallenges: {
          where: { userId }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    const formatted = challenges.map(c => {
      const uc = c.userChallenges[0] || null;
      return {
        id: c.id,
        title: c.title,
        description: c.description,
        category: c.category,
        targetQuantity: c.targetQuantity,
        unit: c.unit,
        rewardPoints: c.rewardPoints,
        difficulty: c.difficulty,
        startDate: c.startDate,
        endDate: c.endDate,
        icon: c.icon,
        isJoined: !!uc,
        userChallengeId: uc?.id || null,
        currentProgress: uc?.currentProgress || 0,
        completed: uc?.completed || false,
        claimedReward: uc?.claimedReward || false,
        progressPercent: uc ? Math.min(100, Math.round((uc.currentProgress / c.targetQuantity) * 100)) : 0
      };
    });

    res.json({ success: true, challenges: formatted });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const joinChallenge = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;

    const challenge = await prisma.challenge.findUnique({
      where: { id, active: true }
    });

    if (!challenge) {
      return res.status(404).json({ success: false, error: 'Challenge not found or no longer active' });
    }

    const existing = await prisma.userChallenge.findUnique({
      where: {
        userId_challengeId: {
          userId,
          challengeId: id
        }
      }
    });

    if (existing) {
      return res.status(400).json({ success: false, error: 'You have already joined this challenge' });
    }

    const uc = await prisma.userChallenge.create({
      data: {
        userId,
        challengeId: id,
        currentProgress: 0,
        completed: false
      },
      include: { challenge: true }
    });

    res.status(201).json({
      success: true,
      message: `Joined challenge: ${challenge.title}!`,
      userChallenge: uc
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const updateProgress = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;
    const { progressAmount } = req.body;

    const uc = await prisma.userChallenge.findUnique({
      where: {
        userId_challengeId: {
          userId,
          challengeId: id
        }
      },
      include: { challenge: true }
    });

    if (!uc) {
      return res.status(404).json({ success: false, error: 'You have not joined this challenge yet.' });
    }

    if (uc.completed) {
      return res.status(400).json({ success: false, error: 'This challenge is already completed!' });
    }

    const added = Math.max(0, Number(progressAmount) || 0);
    const newProgress = uc.currentProgress + added;
    const isComplete = newProgress >= uc.challenge.targetQuantity;

    const updated = await prisma.userChallenge.update({
      where: { id: uc.id },
      data: {
        currentProgress: newProgress,
        completed: isComplete,
        completedAt: isComplete ? new Date() : null
      },
      include: { challenge: true }
    });

    if (isComplete) {
      await prisma.notification.create({
        data: {
          userId,
          title: `🎯 Challenge Target Reached: ${uc.challenge.title}!`,
          message: `Great job! You completed all ${uc.challenge.targetQuantity} ${uc.challenge.unit}. Claim your +${uc.challenge.rewardPoints} Eco Points now!`,
          type: 'CHALLENGE',
          link: '/challenges'
        }
      });
    }

    res.json({
      success: true,
      userChallenge: updated,
      isComplete,
      progressPercent: Math.min(100, Math.round((newProgress / uc.challenge.targetQuantity) * 100))
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const claimReward = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;

    const uc = await prisma.userChallenge.findUnique({
      where: {
        userId_challengeId: {
          userId,
          challengeId: id
        }
      },
      include: { challenge: true }
    });

    if (!uc) {
      return res.status(404).json({ success: false, error: 'Challenge not found' });
    }

    if (!uc.completed) {
      return res.status(400).json({ success: false, error: 'Challenge is not yet completed.' });
    }

    if (uc.claimedReward) {
      return res.status(400).json({ success: false, error: 'Reward has already been claimed for this challenge.' });
    }

    const [updatedUser, updatedUc] = await prisma.$transaction(async (tx) => {
      // 1. Mark claimed
      const uChallenge = await tx.userChallenge.update({
        where: { id: uc.id },
        data: { claimedReward: true }
      });

      // 2. Fetch user
      const user = await tx.user.findUniqueOrThrow({ where: { id: userId } });
      const newPoints = user.ecoPoints + uc.challenge.rewardPoints;
      const levelInfo = GamificationEngine.getLevelInfo(newPoints);

      // 3. Update user points & level
      const u = await tx.user.update({
        where: { id: userId },
        data: {
          ecoPoints: newPoints,
          level: levelInfo.level
        }
      });

      // 4. Create point transaction
      await tx.pointTransaction.create({
        data: {
          userId,
          amount: uc.challenge.rewardPoints,
          type: 'CHALLENGE',
          description: `Completed challenge: ${uc.challenge.title}`,
          balanceAfter: newPoints
        }
      });

      // 5. Create congratulatory notification
      await tx.notification.create({
        data: {
          userId,
          title: `🎉 Claimed +${uc.challenge.rewardPoints} Eco Points!`,
          message: `Congratulations on completing "${uc.challenge.title}". Your new balance is ${newPoints} Eco Points.`,
          type: 'POINTS',
          link: '/challenges'
        }
      });

      return [u, uChallenge];
    });

    const unlockedBadges = await GamificationEngine.checkAchievements(userId);
    const levelInfo = GamificationEngine.getLevelInfo(updatedUser.ecoPoints);

    res.json({
      success: true,
      message: `Claimed +${uc.challenge.rewardPoints} Eco Points!`,
      ecoPoints: updatedUser.ecoPoints,
      levelInfo,
      unlockedBadges
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

import { Response } from 'express';
import { AuthRequest } from '../types';
import prisma from '../utils/db';
import GamificationEngine from '../services/gamificationEngine';

export const getRewards = async (req: AuthRequest, res: Response) => {
  try {
    const rewards = await prisma.reward.findMany({
      where: { active: true },
      orderBy: { pointsRequired: 'asc' }
    });

    res.json({ success: true, rewards });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const redeemReward = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;

    const reward = await prisma.reward.findUnique({
      where: { id, active: true }
    });

    if (!reward) {
      return res.status(404).json({ success: false, error: 'Reward not found or no longer available.' });
    }

    if (reward.stock <= 0) {
      return res.status(400).json({ success: false, error: 'Sorry, this reward is currently out of stock.' });
    }

    const user = await prisma.user.findUniqueOrThrow({
      where: { id: userId }
    });

    if (user.ecoPoints < reward.pointsRequired) {
      return res.status(400).json({
        success: false,
        error: `Insufficient Eco Points. You have ${user.ecoPoints} points, but need ${reward.pointsRequired} points.`
      });
    }

    // Generate unique redemption code (e.g. ECO-TREE-4F7B8A)
    const randomHex = Math.random().toString(36).substring(2, 8).toUpperCase();
    const prefix = reward.discountCodeTemplate.replace('XXXX', '').replace('-', '') || 'ECO';
    const redemptionCode = `${prefix}-${randomHex}`;

    // Expiration date: 90 days from now
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 90);

    const [redemption, updatedUser] = await prisma.$transaction(async (tx) => {
      // 1. Deduct stock
      await tx.reward.update({
        where: { id: reward.id },
        data: { stock: { decrement: 1 } }
      });

      // 2. Deduct user points
      const newPoints = user.ecoPoints - reward.pointsRequired;
      const levelInfo = GamificationEngine.getLevelInfo(newPoints);

      const u = await tx.user.update({
        where: { id: userId },
        data: {
          ecoPoints: newPoints,
          level: levelInfo.level
        }
      });

      // 3. Create point transaction (negative amount)
      await tx.pointTransaction.create({
        data: {
          userId,
          amount: -reward.pointsRequired,
          type: 'REWARD_REDEMPTION',
          description: `Redeemed: ${reward.title}`,
          balanceAfter: newPoints
        }
      });

      // 4. Create redemption record
      const red = await tx.rewardRedemption.create({
        data: {
          userId,
          rewardId: reward.id,
          pointsSpent: reward.pointsRequired,
          redemptionCode,
          status: 'ACTIVE',
          expiresAt
        },
        include: { reward: true }
      });

      // 5. Create notification
      await tx.notification.create({
        data: {
          userId,
          title: `🎁 Reward Redeemed: ${reward.title}!`,
          message: `Your code is ${redemptionCode}. Valid for 90 days.`,
          type: 'POINTS',
          link: '/rewards'
        }
      });

      return [red, u];
    });

    const levelInfo = GamificationEngine.getLevelInfo(updatedUser.ecoPoints);

    res.status(201).json({
      success: true,
      message: `Successfully redeemed "${reward.title}"!`,
      redemption,
      newBalance: updatedUser.ecoPoints,
      levelInfo
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || 'Redemption failed' });
  }
};

export const getMyRedemptions = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;

    const redemptions = await prisma.rewardRedemption.findMany({
      where: { userId },
      include: { reward: true },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ success: true, redemptions });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

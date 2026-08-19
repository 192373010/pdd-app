import { Response } from 'express';
import { AuthRequest } from '../types';
import prisma from '../utils/db';
import GamificationEngine from '../services/gamificationEngine';

export const getLeaderboard = async (req: AuthRequest, res: Response) => {
  try {
    const currentUserId = req.user?.userId;
    const timeframe = (req.query.timeframe as string) || 'global'; // global, weekly, monthly

    // Fetch active users
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        country: true,
        avatarUrl: true,
        ecoPoints: true,
        totalCo2Saved: true,
        totalCo2Emitted: true,
        level: true,
        streakDays: true,
        createdAt: true
      },
      orderBy: { ecoPoints: 'desc' },
      take: 50
    });

    const leaderboard = users.map((u, index) => {
      const levelInfo = GamificationEngine.getLevelInfo(u.ecoPoints);
      return {
        rank: index + 1,
        id: u.id,
        name: u.name,
        country: u.country,
        avatarUrl: u.avatarUrl,
        ecoPoints: u.ecoPoints,
        totalCo2Saved: Number(u.totalCo2Saved.toFixed(1)),
        totalCo2Emitted: Number(u.totalCo2Emitted.toFixed(1)),
        level: levelInfo.level,
        levelInfo,
        streakDays: u.streakDays,
        isCurrentUser: u.id === currentUserId
      };
    });

    // Find current user rank
    const currentUserEntry = leaderboard.find(u => u.id === currentUserId) || null;

    res.json({
      success: true,
      timeframe,
      leaderboard,
      currentUser: currentUserEntry
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

import { Response } from 'express';
import { AuthRequest } from '../types';
import prisma from '../utils/db';

export const getAdminStats = async (req: AuthRequest, res: Response) => {
  try {
    const [totalUsers, totalActivities, totalChallenges, totalRewards, totalRedemptions, activities] = await Promise.all([
      prisma.user.count(),
      prisma.activity.count(),
      prisma.challenge.count(),
      prisma.reward.count(),
      prisma.rewardRedemption.count(),
      prisma.activity.findMany({ select: { co2Emitted: true, co2Saved: true, ecoPointsEarned: true } })
    ]);

    const totalEmitted = activities.reduce((sum, a) => sum + a.co2Emitted, 0);
    const totalSaved = activities.reduce((sum, a) => sum + a.co2Saved, 0);
    const totalPointsAwarded = activities.reduce((sum, a) => sum + a.ecoPointsEarned, 0);

    const recentUsers = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        country: true,
        role: true,
        ecoPoints: true,
        level: true,
        totalCo2Saved: true,
        createdAt: true
      },
      orderBy: { createdAt: 'desc' },
      take: 10
    });

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalActivities,
        totalChallenges,
        totalRewards,
        totalRedemptions,
        totalEmitted: Number(totalEmitted.toFixed(1)),
        totalSaved: Number(totalSaved.toFixed(1)),
        totalPointsAwarded
      },
      recentUsers
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getEmissionFactors = async (req: AuthRequest, res: Response) => {
  try {
    const factors = await prisma.emissionFactor.findMany({
      orderBy: [{ category: 'asc' }, { activity: 'asc' }]
    });

    res.json({ success: true, factors });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const createEmissionFactor = async (req: AuthRequest, res: Response) => {
  try {
    const { category, activity, unit, factor, region, source, year, isSavingFactor } = req.body;

    if (!category || !activity || !unit || factor === undefined || !source) {
      return res.status(400).json({ success: false, error: 'Category, activity, unit, factor, and source are required.' });
    }

    const newFactor = await prisma.emissionFactor.create({
      data: {
        category,
        activity,
        unit,
        factor: Number(factor),
        region: region || 'Global',
        source,
        year: Number(year) || 2024,
        isSavingFactor: !!isSavingFactor
      }
    });

    res.status(201).json({ success: true, factor: newFactor });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const updateEmissionFactor = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { factor, source, year, active, region } = req.body;

    const updated = await prisma.emissionFactor.update({
      where: { id },
      data: {
        ...(factor !== undefined && { factor: Number(factor) }),
        ...(source && { source }),
        ...(year && { year: Number(year) }),
        ...(active !== undefined && { active: Boolean(active) }),
        ...(region && { region })
      }
    });

    res.json({ success: true, factor: updated });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const deleteEmissionFactor = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    await prisma.emissionFactor.delete({ where: { id } });

    res.json({ success: true, message: 'Emission factor deleted successfully.' });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const createAdminChallenge = async (req: AuthRequest, res: Response) => {
  try {
    const { title, description, category, targetQuantity, unit, rewardPoints, difficulty, endDate, icon } = req.body;

    if (!title || !description || !category || !targetQuantity || !rewardPoints) {
      return res.status(400).json({ success: false, error: 'Missing required challenge parameters.' });
    }

    const challenge = await prisma.challenge.create({
      data: {
        title,
        description,
        category,
        targetQuantity: Number(targetQuantity),
        unit: unit || 'times',
        rewardPoints: Number(rewardPoints),
        difficulty: difficulty || 'MEDIUM',
        endDate: endDate ? new Date(endDate) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        icon: icon || '🌱'
      }
    });

    res.status(201).json({ success: true, challenge });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const createAdminReward = async (req: AuthRequest, res: Response) => {
  try {
    const { title, description, category, pointsRequired, imageUrl, stock, partnerName, discountCodeTemplate } = req.body;

    if (!title || !description || !category || !pointsRequired) {
      return res.status(400).json({ success: false, error: 'Missing required reward parameters.' });
    }

    const reward = await prisma.reward.create({
      data: {
        title,
        description,
        category,
        pointsRequired: Number(pointsRequired),
        imageUrl: imageUrl || 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=400&q=80',
        stock: Number(stock) || 100,
        partnerName: partnerName || 'EcoTrack Partner',
        discountCodeTemplate: discountCodeTemplate || 'ECO-VOUCH'
      }
    });

    res.status(201).json({ success: true, reward });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

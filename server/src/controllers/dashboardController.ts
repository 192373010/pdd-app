import { Response } from 'express';
import { AuthRequest } from '../types';
import prisma from '../utils/db';
import GamificationEngine from '../services/gamificationEngine';

const ECO_TIPS = [
  "🚲 Taking public transport or cycling today instead of driving could save approximately 2.4 kg CO₂e.",
  "🥗 Swapping one beef meal for a delicious plant-based lunch saves up to 5.5 kg CO₂e.",
  "💡 Unplugging idle electronics and choosing natural light cuts household electricity emissions by 10%.",
  "🛍️ Buying one item secondhand instead of brand-new saves ~8 kg CO₂e in manufacturing emissions.",
  "♻️ Composting your organic kitchen scraps prevents methane release from landfills.",
  "🚿 Shortening your shower by 2 minutes saves water and ~0.4 kg CO₂e in heating energy."
];

export const getDashboardSummary = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        activities: {
          orderBy: { activityDate: 'desc' },
          take: 5
        },
        userChallenges: {
          where: { completed: false },
          include: { challenge: true },
          take: 1
        }
      }
    });

    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    const levelInfo = GamificationEngine.getLevelInfo(user.ecoPoints);

    // Fetch all user activities for charts
    const allActivities = await prisma.activity.findMany({
      where: { userId },
      orderBy: { activityDate: 'asc' }
    });

    // 1. Emission Breakdown by Category
    const categoryTotals: Record<string, number> = {
      Transportation: 0,
      Electricity: 0,
      Food: 0,
      Shopping: 0,
      Waste: 0
    };

    allActivities.forEach(act => {
      if (categoryTotals[act.category] !== undefined) {
        categoryTotals[act.category] += act.co2Emitted;
      } else {
        categoryTotals[act.category] = (categoryTotals[act.category] || 0) + act.co2Emitted;
      }
    });

    const totalEmissions = Object.values(categoryTotals).reduce((a, b) => a + b, 0);

    const categoryBreakdown = Object.entries(categoryTotals).map(([name, value]) => ({
      name,
      value: Number(value.toFixed(1)),
      percentage: totalEmissions > 0 ? Math.round((value / totalEmissions) * 100) : 0
    }));

    // 2. Trend Data (Last 7 days and Last 30 days)
    const now = new Date();
    const last30DaysData: Record<string, { date: string; emitted: number; saved: number }> = {};

    for (let i = 29; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const displayStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      last30DaysData[dateStr] = { date: displayStr, emitted: 0, saved: 0 };
    }

    allActivities.forEach(act => {
      const dStr = new Date(act.activityDate).toISOString().split('T')[0];
      if (last30DaysData[dStr]) {
        last30DaysData[dStr].emitted = Number((last30DaysData[dStr].emitted + act.co2Emitted).toFixed(1));
        last30DaysData[dStr].saved = Number((last30DaysData[dStr].saved + act.co2Saved).toFixed(1));
      }
    });

    const trend30Days = Object.values(last30DaysData);
    const trend7Days = trend30Days.slice(-7);

    // 3. Random / Deterministic Daily Tip
    const dayOfYear = Math.floor((now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 1000 / 60 / 60 / 24);
    const todayTip = ECO_TIPS[dayOfYear % ECO_TIPS.length];

    // 4. Current challenge
    let currentChallenge = null;
    if (user.userChallenges.length > 0) {
      const uc = user.userChallenges[0];
      currentChallenge = {
        id: uc.challenge.id,
        userChallengeId: uc.id,
        title: uc.challenge.title,
        description: uc.challenge.description,
        category: uc.challenge.category,
        currentProgress: uc.currentProgress,
        targetQuantity: uc.challenge.targetQuantity,
        unit: uc.challenge.unit,
        rewardPoints: uc.challenge.rewardPoints,
        difficulty: uc.challenge.difficulty,
        endDate: uc.challenge.endDate,
        progressPercent: Math.min(100, Math.round((uc.currentProgress / uc.challenge.targetQuantity) * 100))
      };
    } else {
      // If user has not joined any challenge yet, suggest top active one
      const suggested = await prisma.challenge.findFirst({
        where: { active: true }
      });
      if (suggested) {
        currentChallenge = {
          id: suggested.id,
          userChallengeId: null,
          title: suggested.title,
          description: suggested.description,
          category: suggested.category,
          currentProgress: 0,
          targetQuantity: suggested.targetQuantity,
          unit: suggested.unit,
          rewardPoints: suggested.rewardPoints,
          difficulty: suggested.difficulty,
          endDate: suggested.endDate,
          progressPercent: 0,
          isSuggested: true
        };
      }
    }

    res.json({
      success: true,
      stats: {
        totalCo2Emitted: Number(user.totalCo2Emitted.toFixed(1)),
        totalCo2Saved: Number(user.totalCo2Saved.toFixed(1)),
        ecoPoints: user.ecoPoints,
        streakDays: user.streakDays,
        levelInfo
      },
      trends: {
        last7Days: trend7Days,
        last30Days: trend30Days
      },
      categoryBreakdown,
      todayTip,
      currentChallenge,
      recentActivities: user.activities
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

import { Response } from 'express';
import { AuthRequest } from '../types';
import prisma from '../utils/db';

export const getAnalyticsOverview = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;

    const activities = await prisma.activity.findMany({
      where: { userId },
      orderBy: { activityDate: 'asc' }
    });

    const now = new Date();

    // 1. Calculate Savings for Timeframes (This Week, This Month, This Year)
    const oneWeekAgo = new Date(now);
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    const twoWeeksAgo = new Date(now);
    twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);

    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfYear = new Date(now.getFullYear(), 0, 1);

    let savedThisWeek = 0;
    let savedThisMonth = 0;
    let savedThisYear = 0;

    let emittedThisWeek = 0;
    let emittedLastWeek = 0;

    activities.forEach(a => {
      const d = new Date(a.activityDate);
      if (d >= oneWeekAgo) {
        savedThisWeek += a.co2Saved;
        emittedThisWeek += a.co2Emitted;
      } else if (d >= twoWeeksAgo && d < oneWeekAgo) {
        emittedLastWeek += a.co2Emitted;
      }

      if (d >= startOfMonth) {
        savedThisMonth += a.co2Saved;
      }

      if (d >= startOfYear) {
        savedThisYear += a.co2Saved;
      }
    });

    // 2. Monthly breakdown for past 6 months
    const monthlyData: Record<string, { month: string; emitted: number; saved: number }> = {};
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const display = d.toLocaleDateString('en-US', { month: 'short' });
      monthlyData[key] = { month: display, emitted: 0, saved: 0 };
    }

    activities.forEach(a => {
      const d = new Date(a.activityDate);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (monthlyData[key]) {
        monthlyData[key].emitted = Number((monthlyData[key].emitted + a.co2Emitted).toFixed(1));
        monthlyData[key].saved = Number((monthlyData[key].saved + a.co2Saved).toFixed(1));
      }
    });

    // 3. Category Breakdown
    const catTotals: Record<string, number> = {
      Transportation: 0,
      Electricity: 0,
      Food: 0,
      Shopping: 0,
      Waste: 0
    };

    activities.forEach(a => {
      if (catTotals[a.category] !== undefined) {
        catTotals[a.category] += a.co2Emitted;
      } else {
        catTotals[a.category] = (catTotals[a.category] || 0) + a.co2Emitted;
      }
    });

    const totalEmissions = Object.values(catTotals).reduce((a, b) => a + b, 0);

    const categoryBreakdown = Object.entries(catTotals).map(([name, value]) => ({
      name,
      value: Number(value.toFixed(1)),
      percentage: totalEmissions > 0 ? Math.round((value / totalEmissions) * 100) : 0
    })).sort((a, b) => b.value - a.value);

    // 4. Generate Honest, Actionable Insights
    const insights: string[] = [];

    if (totalEmissions > 0 && categoryBreakdown.length > 0) {
      const top = categoryBreakdown[0];
      if (top.percentage > 0) {
        insights.push(`📊 **${top.name}** is your primary emission source, representing **${top.percentage}%** of your total footprint.`);
        insights.push(`💡 Your biggest opportunity for reduction is focusing on **${top.name.toLowerCase()}** alternatives.`);
      }
    } else {
      insights.push('🌱 Start logging your daily transportation and energy usage to generate personalized footprint insights.');
    }

    if (emittedLastWeek > 0) {
      const diffPercent = Math.round(((emittedLastWeek - emittedThisWeek) / emittedLastWeek) * 100);
      if (diffPercent > 0) {
        insights.push(`📉 Excellent work! You emitted **${diffPercent}% less CO₂e** this week compared to last week.`);
      } else if (diffPercent < 0) {
        insights.push(`📈 Your footprint increased by **${Math.abs(diffPercent)}%** this week. Check your recent activities to spot opportunities to save.`);
      }
    }

    if (savedThisMonth > 5) {
      insights.push(`🌳 You've prevented **${savedThisMonth.toFixed(1)} kg of CO₂e** this month through sustainable actions! That's equivalent to planting ~${Math.round(savedThisMonth / 2)} tree seedlings.`);
    }

    res.json({
      success: true,
      carbonSaved: {
        thisWeek: Number(savedThisWeek.toFixed(1)),
        thisMonth: Number(savedThisMonth.toFixed(1)),
        thisYear: Number(savedThisYear.toFixed(1))
      },
      monthlyEmissions: Object.values(monthlyData),
      categoryBreakdown,
      insights,
      totalEmissions: Number(totalEmissions.toFixed(1)),
      disclaimer: "All carbon calculations represent estimated values based on standard IPCC and DEFRA lifecycle emission factors."
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export interface LevelInfo {
  level: string;
  minPoints: number;
  maxPoints: number;
  nextLevel: string | null;
  progressPercent: number;
  color: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  country: string;
  avatarUrl?: string;
  role: 'USER' | 'ADMIN';
  ecoPoints: number;
  totalCo2Emitted: number;
  totalCo2Saved: number;
  level: string;
  streakDays: number;
  lastLoginAt?: string;
  levelInfo?: LevelInfo;
}

export interface Activity {
  id: string;
  userId: string;
  category: 'Transportation' | 'Electricity' | 'Food' | 'Shopping' | 'Waste';
  activityType: string;
  quantity: number;
  unit: string;
  vehicleType?: string;
  fuelType?: string;
  cookingMethod?: string;
  co2Emitted: number;
  co2Saved: number;
  ecoPointsEarned: number;
  notes?: string;
  activityDate: string;
  createdAt: string;
}

export interface CalculationResult {
  co2Emitted: number;
  co2Saved: number;
  ecoPointsEarned: number;
  formula: string;
  source: string;
  year: number;
}

export interface DashboardData {
  stats: {
    totalCo2Emitted: number;
    totalCo2Saved: number;
    ecoPoints: number;
    streakDays: number;
    levelInfo: LevelInfo;
  };
  trends: {
    last7Days: Array<{ date: string; emitted: number; saved: number }>;
    last30Days: Array<{ date: string; emitted: number; saved: number }>;
  };
  categoryBreakdown: Array<{ name: string; value: number; percentage: number }>;
  todayTip: string;
  currentChallenge: {
    id: string;
    userChallengeId: string | null;
    title: string;
    description: string;
    category: string;
    currentProgress: number;
    targetQuantity: number;
    unit: string;
    rewardPoints: number;
    difficulty: string;
    endDate: string;
    progressPercent: number;
    isSuggested?: boolean;
  } | null;
  recentActivities: Activity[];
}

export interface AnalyticsData {
  carbonSaved: {
    thisWeek: number;
    thisMonth: number;
    thisYear: number;
  };
  monthlyEmissions: Array<{ month: string; emitted: number; saved: number }>;
  categoryBreakdown: Array<{ name: string; value: number; percentage: number }>;
  insights: string[];
  totalEmissions: number;
  disclaimer: string;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  category: string;
  targetQuantity: number;
  unit: string;
  rewardPoints: number;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  startDate: string;
  endDate: string;
  icon?: string;
  isJoined: boolean;
  userChallengeId: string | null;
  currentProgress: number;
  completed: boolean;
  claimedReward: boolean;
  progressPercent: number;
}

export interface Reward {
  id: string;
  title: string;
  description: string;
  category: string;
  pointsRequired: number;
  imageUrl: string;
  stock: number;
  partnerName?: string;
  active: boolean;
  discountCodeTemplate: string;
}

export interface RewardRedemption {
  id: string;
  userId: string;
  rewardId: string;
  reward: Reward;
  pointsSpent: number;
  redemptionCode: string;
  status: 'ACTIVE' | 'USED' | 'EXPIRED';
  expiresAt: string;
  createdAt: string;
}

export interface LeaderboardEntry {
  rank: number;
  id: string;
  name: string;
  country: string;
  avatarUrl?: string;
  ecoPoints: number;
  totalCo2Saved: number;
  totalCo2Emitted: number;
  level: string;
  levelInfo: LevelInfo;
  streakDays: number;
  isCurrentUser: boolean;
}

export interface Achievement {
  id: string;
  code: string;
  title: string;
  description: string;
  category: string;
  icon: string;
  isUnlocked: boolean;
  unlockedAt: string | null;
  progressPercent: number;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'POINTS' | 'CHALLENGE' | 'ACHIEVEMENT' | 'TIP' | 'SYSTEM' | 'INFO';
  isRead: boolean;
  link?: string;
  createdAt: string;
}

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { DashboardData } from '../types';
import StatCard from '../components/common/StatCard';
import LevelBadge from '../components/common/LevelBadge';
import SkeletonLoader from '../components/common/SkeletonLoader';
import EmptyState from '../components/common/EmptyState';
import { triggerEcoConfetti } from '../components/common/ConfettiEffect';
import {
  Footprints,
  TrendingDown,
  Sparkles,
  Award,
  Lightbulb,
  Target,
  PlusCircle,
  ArrowRight,
  Car,
  Zap,
  Utensils,
  ShoppingBag,
  Trash2,
  CheckCircle2,
  Calendar
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

const CATEGORY_COLORS: Record<string, string> = {
  Transportation: '#166534',
  Electricity: '#F59E0B',
  Food: '#10B981',
  Shopping: '#6366F1',
  Waste: '#EC4899',
  Other: '#94A3B8'
};

export const DashboardPage: React.FC = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [trendRange, setTrendRange] = useState<'7d' | '30d'>('7d');
  const [isCompletingChallenge, setIsCompletingChallenge] = useState<boolean>(false);

  const fetchDashboardData = async () => {
    try {
      const res = await api.get('/dashboard');
      if (res.data.success) {
        setData(res.data);
      }
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleClaimChallenge = async (challengeId: string) => {
    try {
      setIsCompletingChallenge(true);
      const res = await api.post(`/challenges/${challengeId}/claim`);
      if (res.data.success) {
        triggerEcoConfetti();
        await fetchDashboardData();
      }
    } catch (err) {
      console.error('Failed to claim challenge:', err);
    } finally {
      setIsCompletingChallenge(false);
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Transportation':
        return <Car size={16} className="text-forest-800" />;
      case 'Electricity':
        return <Zap size={16} className="text-amber-500" />;
      case 'Food':
        return <Utensils size={16} className="text-emerald-500" />;
      case 'Shopping':
        return <ShoppingBag size={16} className="text-indigo-500" />;
      case 'Waste':
      default:
        return <Trash2 size={16} className="text-pink-500" />;
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <SkeletonLoader key={i} type="card" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <SkeletonLoader type="chart" />
          </div>
          <div>
            <SkeletonLoader type="chart" />
          </div>
        </div>
      </div>
    );
  }

  const stats = data?.stats;
  const trendData = trendRange === '7d' ? data?.trends.last7Days : data?.trends.last30Days;
  const pieData = data?.categoryBreakdown?.filter(c => c.value > 0) || [];
  const currentChallenge = data?.currentChallenge;
  const recentActivities = data?.recentActivities || [];

  return (
    <div className="space-y-8">
      {/* 4 Top Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Carbon Footprint"
          value={`${stats?.totalCo2Emitted ?? 0} kg`}
          subtitle="Estimated CO₂e emitted"
          icon={Footprints}
          variant="accent"
        />

        <StatCard
          title="Carbon Saved"
          value={`${stats?.totalCo2Saved ?? 0} kg`}
          subtitle="Prevented via green choices"
          icon={TrendingDown}
          variant="accent"
          trend={{
            value: "↓ Impact Reduced",
            isPositive: true,
            label: "vs baselines"
          }}
        />

        <StatCard
          title="Eco Points"
          value={(stats?.ecoPoints ?? 0).toLocaleString()}
          subtitle="Available reward balance"
          icon={Sparkles}
          variant="emerald"
        />

        <StatCard
          title="Current Rank"
          value={stats?.levelInfo?.level || 'Seed'}
          subtitle={stats?.levelInfo?.nextLevel ? `Next: ${stats.levelInfo.nextLevel}` : 'Max Level Reached!'}
          icon={Award}
          variant="forest"
          progress={stats?.levelInfo?.progressPercent}
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Trend Area Chart (2 cols) */}
        <div className="rounded-3xl border border-emerald-100/80 bg-white p-6 shadow-card lg:col-span-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <h3 className="text-lg font-extrabold text-[#172018]">Carbon Impact Trend</h3>
              <p className="text-xs text-gray-500">Daily emissions vs carbon savings (kg CO₂e)</p>
            </div>
            <div className="flex rounded-xl bg-emerald-50 p-1 border border-emerald-100">
              <button
                onClick={() => setTrendRange('7d')}
                className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                  trendRange === '7d' ? 'bg-forest-800 text-white shadow-sm' : 'text-forest-900 hover:text-forest-800'
                }`}
              >
                Last 7 Days
              </button>
              <button
                onClick={() => setTrendRange('30d')}
                className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                  trendRange === '30d' ? 'bg-forest-800 text-white shadow-sm' : 'text-forest-900 hover:text-forest-800'
                }`}
              >
                Last 30 Days
              </button>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="emittedGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#166534" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#166534" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="savedGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '1rem',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.08)'
                  }}
                  formatter={(val: any) => [`${val} kg CO₂e`, '']}
                />
                <Area type="monotone" dataKey="emitted" name="Emitted" stroke="#166534" strokeWidth={2.5} fillOpacity={1} fill="url(#emittedGradient)" />
                <Area type="monotone" dataKey="saved" name="Saved" stroke="#10B981" strokeWidth={2.5} fillOpacity={1} fill="url(#savedGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Emission Breakdown Donut Chart (1 col) */}
        <div className="rounded-3xl border border-emerald-100/80 bg-white p-6 shadow-card flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-extrabold text-[#172018]">Emission Sources</h3>
            <p className="text-xs text-gray-500">Breakdown of your carbon footprint</p>
          </div>

          <div className="h-56 w-full my-2">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[entry.name] || '#10B981'} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val: any) => [`${val} kg CO₂e`, '']} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-gray-400">
                Log activities to generate breakdown chart
              </div>
            )}
          </div>

          <div className="space-y-2 pt-2 border-t border-gray-100">
            {data?.categoryBreakdown?.map((cat) => (
              <div key={cat.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: CATEGORY_COLORS[cat.name] || '#10B981' }}
                  />
                  <span className="font-semibold text-gray-700">{cat.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-500 font-medium">{cat.value} kg</span>
                  <span className="font-bold text-[#172018] w-8 text-right">{cat.percentage}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Eco Tip & Active Challenge Row */}
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        {/* Today's Eco Tip */}
        <div className="rounded-3xl border border-emerald-200/70 bg-gradient-to-br from-emerald-50/80 to-white p-6 shadow-card relative overflow-hidden">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800 shadow-inner">
              <Lightbulb size={24} />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-200/60 px-2.5 py-0.5 rounded-full">
                Today's Eco Tip
              </span>
              <p className="mt-3 text-sm font-semibold text-[#172018] leading-relaxed">
                "{data?.todayTip}"
              </p>
              <div className="mt-4 flex items-center gap-2">
                <Link
                  to="/track"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-forest-800 hover:text-forest-900 transition"
                >
                  <PlusCircle size={14} />
                  <span>Log an activity now →</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Current Active Challenge Card */}
        <div className="rounded-3xl border border-emerald-100/80 bg-white p-6 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-forest-800 text-white">
                <Target size={16} />
              </div>
              <h3 className="text-base font-bold text-[#172018]">Active Challenge</h3>
            </div>
            <Link to="/challenges" className="text-xs font-bold text-forest-800 hover:underline">
              All Challenges →
            </Link>
          </div>

          {currentChallenge ? (
            <div className="rounded-2xl border border-emerald-100 bg-[#F5F9F5] p-4">
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="text-sm font-bold text-[#172018]">{currentChallenge.title}</h4>
                  <p className="mt-1 text-xs text-gray-500">{currentChallenge.description}</p>
                </div>
                <span className="rounded-xl bg-emerald-100 px-2.5 py-1 text-xs font-bold text-forest-800">
                  +{currentChallenge.rewardPoints} Pts
                </span>
              </div>

              <div className="mt-4">
                <div className="flex justify-between text-xs font-medium mb-1.5">
                  <span className="text-gray-600">
                    {currentChallenge.currentProgress} / {currentChallenge.targetQuantity} {currentChallenge.unit}
                  </span>
                  <span className="font-bold text-forest-800">{currentChallenge.progressPercent}%</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-emerald-200/60">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-forest-800 transition-all duration-500"
                    style={{ width: `${currentChallenge.progressPercent}%` }}
                  />
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between pt-2 border-t border-emerald-200/50">
                <span className="text-[11px] text-gray-500 flex items-center gap-1">
                  <Calendar size={12} />
                  Ends {new Date(currentChallenge.endDate).toLocaleDateString()}
                </span>

                {currentChallenge.progressPercent >= 100 ? (
                  <button
                    onClick={() => handleClaimChallenge(currentChallenge.id)}
                    disabled={isCompletingChallenge}
                    className="rounded-xl bg-emerald-500 px-4 py-1.5 text-xs font-bold text-white shadow-md hover:bg-emerald-600 transition"
                  >
                    {isCompletingChallenge ? 'Claiming...' : 'Claim Reward! 🎁'}
                  </button>
                ) : (
                  <Link
                    to="/track"
                    className="rounded-xl bg-forest-800 px-4 py-1.5 text-xs font-bold text-white shadow hover:bg-forest-900 transition"
                  >
                    Log Progress
                  </Link>
                )}
              </div>
            </div>
          ) : (
            <div className="py-6 text-center">
              <p className="text-xs text-gray-500 mb-3">No challenge currently in progress.</p>
              <Link
                to="/challenges"
                className="inline-flex items-center gap-1.5 rounded-xl bg-forest-800 px-4 py-2 text-xs font-bold text-white shadow hover:bg-forest-900 transition"
              >
                <PlusCircle size={14} />
                <span>Browse & Join Challenges</span>
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Recent Activities Section */}
      <div className="rounded-3xl border border-emerald-100/80 bg-white p-6 shadow-card">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-extrabold text-[#172018]">Recent Carbon Logs</h3>
            <p className="text-xs text-gray-500">Your latest logged activities and eco points earned</p>
          </div>
          <Link
            to="/footprint"
            className="inline-flex items-center gap-1 text-xs font-bold text-forest-800 hover:underline"
          >
            <span>View all history</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        {recentActivities.length === 0 ? (
          <EmptyState
            icon={Footprints}
            title="No activities recorded yet"
            description="Start tracking everyday commutes, energy usage, and meals to see your estimated footprint."
            actionText="Log Your First Activity"
            actionHref="/track"
          />
        ) : (
          <div className="divide-y divide-gray-100">
            {recentActivities.map((act) => (
              <div key={act.id} className="flex items-center justify-between py-3.5 hover:bg-emerald-50/30 px-2 rounded-2xl transition">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 border border-emerald-100 shadow-sm">
                    {getCategoryIcon(act.category)}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-[#172018] capitalize">
                      {act.category} — {act.activityType.replace(/_/g, ' ')}
                    </h4>
                    <p className="text-xs text-gray-500 flex items-center gap-1.5 flex-wrap">
                      <span>{act.quantity} {act.unit}</span>
                      {act.cookingMethod && (
                        <span className="font-medium text-emerald-800 bg-emerald-100/70 px-1.5 py-0.2 rounded text-[10px]">
                          🍳 {act.cookingMethod}
                        </span>
                      )}
                      {act.vehicleType && (
                        <span className="font-medium text-gray-600 bg-gray-100 px-1.5 py-0.2 rounded text-[10px]">
                          🚗 {act.vehicleType}
                        </span>
                      )}
                      <span>• {new Date(act.activityDate).toLocaleDateString()}</span>
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-sm font-extrabold text-[#172018]">
                    {act.co2Emitted > 0 ? `${act.co2Emitted} kg CO₂e` : '0 kg CO₂e'}
                  </p>
                  <div className="flex items-center justify-end gap-1.5 text-xs">
                    {act.co2Saved > 0 && (
                      <span className="font-bold text-emerald-600">
                        -{act.co2Saved} kg saved
                      </span>
                    )}
                    <span className="font-bold text-forest-800 bg-emerald-100/70 px-2 py-0.5 rounded-full">
                      +{act.ecoPointsEarned} pts
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;

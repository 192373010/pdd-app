import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { AnalyticsData } from '../types';
import SkeletonLoader from '../components/common/SkeletonLoader';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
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
import {
  BarChart3,
  TrendingDown,
  Sparkles,
  Leaf,
  Calendar,
  Info,
  ShieldCheck,
  Award
} from 'lucide-react';

const CATEGORY_COLORS: Record<string, string> = {
  Transportation: '#166534',
  Electricity: '#F59E0B',
  Food: '#10B981',
  Shopping: '#6366F1',
  Waste: '#EC4899',
  Other: '#94A3B8'
};

export const AnalyticsPage: React.FC = () => {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await api.get('/analytics/overview');
        if (res.data.success) {
          setAnalytics(res.data);
        }
      } catch (err) {
        console.error('Failed to load analytics:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <SkeletonLoader key={i} type="card" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SkeletonLoader type="chart" />
          <SkeletonLoader type="chart" />
        </div>
      </div>
    );
  }

  const saved = analytics?.carbonSaved;
  const monthly = analytics?.monthlyEmissions || [];
  const pieData = analytics?.categoryBreakdown?.filter(c => c.value > 0) || [];
  const insights = analytics?.insights || [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl sm:text-3xl font-black text-[#172018]">Carbon Analytics & Insights</h2>
        <p className="mt-1 text-sm text-gray-500">
          In-depth lifecycle analysis of your emissions, prevention benchmarks, and smart reduction recommendations.
        </p>
      </div>

      {/* Carbon Saved Summary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-3xl border border-emerald-100/80 bg-gradient-to-br from-emerald-50 to-white p-6 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">This Week</span>
            <div className="rounded-xl bg-emerald-100 p-2 text-emerald-700">
              <TrendingDown size={18} />
            </div>
          </div>
          <h3 className="mt-3 text-3xl font-black text-forest-900">
            {saved?.thisWeek ?? 0} <span className="text-sm font-semibold text-gray-500">kg CO₂e</span>
          </h3>
          <p className="mt-1 text-xs text-gray-500">Carbon prevented past 7 days</p>
        </div>

        <div className="rounded-3xl border border-emerald-100/80 bg-gradient-to-br from-emerald-100/50 to-white p-6 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">This Month</span>
            <div className="rounded-xl bg-emerald-200/60 p-2 text-emerald-800">
              <Leaf size={18} />
            </div>
          </div>
          <h3 className="mt-3 text-3xl font-black text-forest-900">
            {saved?.thisMonth ?? 0} <span className="text-sm font-semibold text-gray-500">kg CO₂e</span>
          </h3>
          <p className="mt-1 text-xs text-gray-500">Carbon prevented this calendar month</p>
        </div>

        <div className="rounded-3xl border border-emerald-700 bg-forest-800 text-white p-6 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-200">Year to Date</span>
            <div className="rounded-xl bg-white/10 p-2 text-emerald-300">
              <Award size={18} />
            </div>
          </div>
          <h3 className="mt-3 text-3xl font-black text-white">
            {saved?.thisYear ?? 0} <span className="text-sm font-medium text-emerald-200">kg CO₂e</span>
          </h3>
          <p className="mt-1 text-xs text-emerald-100/70">Cumulative annual prevention</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Monthly Emissions Bar Chart */}
        <div className="rounded-3xl border border-emerald-100/80 bg-white p-6 shadow-card">
          <div className="mb-6">
            <h3 className="text-lg font-extrabold text-[#172018]">Monthly Carbon History</h3>
            <p className="text-xs text-gray-500">Total emitted vs saved per month (kg CO₂e)</p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthly} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '1rem',
                    border: '1px solid #E2E8F0'
                  }}
                  formatter={(val: any) => [`${val} kg CO₂e`, '']}
                />
                <Bar dataKey="emitted" name="Emitted" fill="#166534" radius={[6, 6, 0, 0]} />
                <Bar dataKey="saved" name="Saved" fill="#10B981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown Donut */}
        <div className="rounded-3xl border border-emerald-100/80 bg-white p-6 shadow-card">
          <div className="mb-6">
            <h3 className="text-lg font-extrabold text-[#172018]">Emissions by Category</h3>
            <p className="text-xs text-gray-500">Proportional breakdown of your lifestyle footprint</p>
          </div>

          <div className="h-64 w-full">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[entry.name] || '#10B981'} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val: any) => [`${val} kg CO₂e`, '']} />
                  <Legend iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-gray-400">
                Log activities to generate category analytics
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Automated Personal Sustainability Insights */}
      <div className="rounded-3xl border border-emerald-200/80 bg-white p-6 sm:p-8 shadow-card">
        <div className="flex items-center gap-2 mb-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-800 text-white">
            <Sparkles size={18} />
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-[#172018]">Personal Footprint Insights</h3>
            <p className="text-xs text-gray-500">Actionable observations derived from your recorded activities</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {insights.map((insight, idx) => (
            <div
              key={idx}
              className="flex items-start gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/40 p-4 transition hover:bg-emerald-50/70"
            >
              <div className="mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-forest-800">
                <Info size={14} />
              </div>
              <p
                className="text-xs sm:text-sm text-gray-700 leading-relaxed font-medium"
                dangerouslySetInnerHTML={{
                  __html: insight.replace(/\*\*(.*?)\*\*/g, '<strong class="text-forest-900 font-bold">$1</strong>')
                }}
              />
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-2xl bg-gray-50 border border-gray-200/80 p-4 text-[11px] text-gray-500 flex items-center gap-2">
          <ShieldCheck size={16} className="text-forest-800 flex-shrink-0" />
          <span>
            {analytics?.disclaimer || 'All carbon calculations represent estimated values based on standard lifecycle emission factors.'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;

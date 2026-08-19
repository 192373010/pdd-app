import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Achievement } from '../types';
import SkeletonLoader from '../components/common/SkeletonLoader';
import {
  Award,
  Lock,
  CheckCircle2,
  Sparkles,
  Trophy,
  Flame,
  ShieldCheck
} from 'lucide-react';

export const AchievementsPage: React.FC = () => {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [unlockedCount, setUnlockedCount] = useState(0);
  const [totalBadges, setTotalBadges] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<'all' | 'unlocked' | 'locked'>('all');

  useEffect(() => {
    const fetchAchievements = async () => {
      try {
        const res = await api.get('/achievements');
        if (res.data.success) {
          setAchievements(res.data.achievements);
          setUnlockedCount(res.data.unlockedCount);
          setTotalBadges(res.data.totalBadges);
        }
      } catch (err) {
        console.error('Failed to load achievements:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAchievements();
  }, []);

  const filtered = achievements.filter((a) => {
    if (activeFilter === 'unlocked') return a.isUnlocked;
    if (activeFilter === 'locked') return !a.isUnlocked;
    return true;
  });

  const completionRate = totalBadges > 0 ? Math.round((unlockedCount / totalBadges) * 100) : 0;

  return (
    <div className="space-y-8">
      {/* Header & Milestone Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#172018]">Badges & Achievements</h2>
          <p className="mt-1 text-sm text-gray-500">
            Unlock trophies as you reach lifestyle sustainability milestones.
          </p>
        </div>

        {/* Badge Progress Box */}
        <div className="rounded-3xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-white p-5 shadow-card min-w-[280px]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-900 flex items-center gap-1.5">
              <Trophy size={14} className="text-amber-500" />
              Badges Collected
            </span>
            <span className="text-sm font-extrabold text-forest-900">
              {unlockedCount} / {totalBadges} ({completionRate}%)
            </span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-emerald-200/60">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-forest-800 transition-all duration-500"
              style={{ width: `${completionRate}%` }}
            />
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 border-b border-gray-200 pb-3">
        <button
          onClick={() => setActiveFilter('all')}
          className={`rounded-2xl px-5 py-2.5 text-xs font-bold transition ${
            activeFilter === 'all'
              ? 'bg-forest-800 text-white shadow-sm'
              : 'text-gray-600 hover:bg-emerald-50'
          }`}
        >
          All Badges ({achievements.length})
        </button>
        <button
          onClick={() => setActiveFilter('unlocked')}
          className={`rounded-2xl px-5 py-2.5 text-xs font-bold transition ${
            activeFilter === 'unlocked'
              ? 'bg-forest-800 text-white shadow-sm'
              : 'text-gray-600 hover:bg-emerald-50'
          }`}
        >
          🏆 Unlocked ({unlockedCount})
        </button>
        <button
          onClick={() => setActiveFilter('locked')}
          className={`rounded-2xl px-5 py-2.5 text-xs font-bold transition ${
            activeFilter === 'locked'
              ? 'bg-forest-800 text-white shadow-sm'
              : 'text-gray-600 hover:bg-emerald-50'
          }`}
        >
          🔒 In Progress ({totalBadges - unlockedCount})
        </button>
      </div>

      {/* Badges Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <SkeletonLoader key={i} type="card" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {filtered.map((ach) => (
            <div
              key={ach.id}
              className={`relative flex flex-col justify-between rounded-3xl border p-6 shadow-card transition-all duration-300 ${
                ach.isUnlocked
                  ? 'border-emerald-200 bg-gradient-to-br from-emerald-50/50 via-white to-emerald-50/30'
                  : 'border-gray-200 bg-gray-50/40 opacity-80'
              }`}
            >
              <div>
                <div className="flex items-start justify-between">
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl text-2xl shadow-inner ${
                      ach.isUnlocked ? 'bg-emerald-100 border border-emerald-200' : 'bg-gray-200/80 grayscale'
                    }`}
                  >
                    {ach.icon}
                  </div>

                  {ach.isUnlocked ? (
                    <span className="flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-bold text-forest-800">
                      <CheckCircle2 size={14} />
                      <span>Unlocked</span>
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 rounded-full bg-gray-200 px-3 py-1 text-[11px] font-semibold text-gray-600">
                      <Lock size={12} />
                      <span>{ach.progressPercent}%</span>
                    </span>
                  )}
                </div>

                <h3 className="mt-4 text-base font-black text-[#172018]">{ach.title}</h3>
                <p className="mt-1.5 text-xs text-gray-600 leading-relaxed">{ach.description}</p>
              </div>

              <div className="mt-6 pt-4 border-t border-gray-100">
                {ach.isUnlocked ? (
                  <p className="text-[11px] font-semibold text-emerald-800">
                    Unlocked on {new Date(ach.unlockedAt!).toLocaleDateString()}
                  </p>
                ) : (
                  <div>
                    <div className="flex justify-between text-[11px] font-medium text-gray-500 mb-1">
                      <span>Progress</span>
                      <span>{ach.progressPercent}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
                      <div
                        className="h-full rounded-full bg-forest-800 transition-all duration-300"
                        style={{ width: `${ach.progressPercent}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AchievementsPage;

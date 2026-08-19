import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { LeaderboardEntry } from '../types';
import LevelBadge from '../components/common/LevelBadge';
import SkeletonLoader from '../components/common/SkeletonLoader';
import {
  Trophy,
  Medal,
  Sparkles,
  TrendingDown,
  Globe2,
  Users,
  Calendar,
  Shield,
  Award
} from 'lucide-react';

export const LeaderboardPage: React.FC = () => {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [currentUser, setCurrentUser] = useState<LeaderboardEntry | null>(null);
  const [timeframe, setTimeframe] = useState<'global' | 'weekly' | 'monthly' | 'friends'>('global');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        setIsLoading(true);
        const res = await api.get('/leaderboard', { params: { timeframe } });
        if (res.data.success) {
          setLeaderboard(res.data.leaderboard);
          setCurrentUser(res.data.currentUser);
        }
      } catch (err) {
        console.error('Failed to load leaderboard:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLeaderboard();
  }, [timeframe]);

  const getRankBadge = (rank: number) => {
    switch (rank) {
      case 1:
        return (
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-400 text-amber-950 font-black shadow-md">
            🥇
          </div>
        );
      case 2:
        return (
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-300 text-slate-800 font-black shadow-md">
            🥈
          </div>
        );
      case 3:
        return (
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-700 text-white font-black shadow-md">
            🥉
          </div>
        );
      default:
        return (
          <span className="flex h-8 w-8 items-center justify-center font-bold text-gray-500 text-sm">
            #{rank}
          </span>
        );
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#172018]">Community Leaderboard</h2>
          <p className="mt-1 text-sm text-gray-500">
            Compare sustainable impact with eco champions and friends worldwide.
          </p>
        </div>

        {/* Timeframe Tabs */}
        <div className="flex rounded-2xl bg-emerald-50/70 p-1.5 border border-emerald-100">
          {[
            { id: 'global', label: 'Global' },
            { id: 'weekly', label: 'Weekly' },
            { id: 'monthly', label: 'Monthly' },
            { id: 'friends', label: 'Friends' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setTimeframe(tab.id as any)}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                timeframe === tab.id
                  ? 'bg-forest-800 text-white shadow-sm'
                  : 'text-gray-600 hover:text-forest-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Podium Showcase for Top 3 (on Global/Weekly) */}
      {!isLoading && leaderboard.length >= 3 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
          {/* Rank 2 */}
          <div className="order-2 md:order-1 rounded-3xl border border-slate-200 bg-white p-6 shadow-card text-center flex flex-col items-center justify-center">
            <span className="text-2xl mb-2">🥈</span>
            <div className="relative h-16 w-16 overflow-hidden rounded-full border-2 border-slate-300 mb-3">
              <img src={leaderboard[1].avatarUrl} alt={leaderboard[1].name} className="h-full w-full object-cover" />
            </div>
            <h4 className="font-extrabold text-[#172018]">{leaderboard[1].name}</h4>
            <p className="text-xs text-gray-500">{leaderboard[1].country}</p>
            <p className="mt-3 text-lg font-black text-forest-800">{leaderboard[1].ecoPoints.toLocaleString()} Pts</p>
            <div className="mt-2">
              <LevelBadge level={leaderboard[1].level} size="sm" />
            </div>
          </div>

          {/* Rank 1 (Tall & Highlighted) */}
          <div className="order-1 md:order-2 rounded-3xl border-2 border-amber-300 bg-gradient-to-b from-amber-50/70 to-white p-8 shadow-card text-center flex flex-col items-center justify-center md:-mt-4">
            <span className="text-3xl mb-2">👑</span>
            <div className="relative h-20 w-20 overflow-hidden rounded-full border-4 border-amber-400 shadow-glow mb-3">
              <img src={leaderboard[0].avatarUrl} alt={leaderboard[0].name} className="h-full w-full object-cover" />
            </div>
            <h4 className="text-base font-black text-[#172018]">{leaderboard[0].name}</h4>
            <p className="text-xs text-gray-500">{leaderboard[0].country}</p>
            <p className="mt-3 text-2xl font-black text-forest-900">{leaderboard[0].ecoPoints.toLocaleString()} Pts</p>
            <span className="text-xs font-bold text-emerald-700 mt-0.5">-{leaderboard[0].totalCo2Saved} kg CO₂e saved</span>
            <div className="mt-3">
              <LevelBadge level={leaderboard[0].level} size="md" />
            </div>
          </div>

          {/* Rank 3 */}
          <div className="order-3 rounded-3xl border border-amber-200/60 bg-white p-6 shadow-card text-center flex flex-col items-center justify-center">
            <span className="text-2xl mb-2">🥉</span>
            <div className="relative h-16 w-16 overflow-hidden rounded-full border-2 border-amber-600 mb-3">
              <img src={leaderboard[2].avatarUrl} alt={leaderboard[2].name} className="h-full w-full object-cover" />
            </div>
            <h4 className="font-extrabold text-[#172018]">{leaderboard[2].name}</h4>
            <p className="text-xs text-gray-500">{leaderboard[2].country}</p>
            <p className="mt-3 text-lg font-black text-forest-800">{leaderboard[2].ecoPoints.toLocaleString()} Pts</p>
            <div className="mt-2">
              <LevelBadge level={leaderboard[2].level} size="sm" />
            </div>
          </div>
        </div>
      )}

      {/* Leaderboard Table */}
      <div className="rounded-3xl border border-emerald-100/80 bg-white shadow-card overflow-hidden">
        {isLoading ? (
          <div className="p-6">
            <SkeletonLoader type="table" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-100 bg-emerald-50/40 text-[11px] font-bold uppercase tracking-wider text-gray-600">
                <tr>
                  <th className="px-6 py-4">Rank</th>
                  <th className="px-6 py-4">Eco Champion</th>
                  <th className="px-6 py-4">Rank & Level</th>
                  <th className="px-6 py-4">Carbon Saved</th>
                  <th className="px-6 py-4 text-right">Eco Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-medium">
                {leaderboard.map((entry) => (
                  <tr
                    key={entry.id}
                    className={`transition ${
                      entry.isCurrentUser
                        ? 'bg-emerald-100/60 font-bold border-l-4 border-forest-800'
                        : 'hover:bg-emerald-50/20'
                    }`}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center">{getRankBadge(entry.rank)}</div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={entry.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(entry.name)}`}
                          alt={entry.name}
                          className="h-10 w-10 rounded-full object-cover border border-emerald-200"
                        />
                        <div>
                          <p className="font-bold text-[#172018]">
                            {entry.name} {entry.isCurrentUser && <span className="text-xs text-forest-800 font-extrabold">(You)</span>}
                          </p>
                          <p className="text-xs text-gray-500">{entry.country}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <LevelBadge level={entry.level} size="sm" />
                    </td>

                    <td className="px-6 py-4 text-emerald-700 font-bold">
                      -{entry.totalCo2Saved} kg CO₂e
                    </td>

                    <td className="px-6 py-4 text-right">
                      <span className="font-black text-forest-900 bg-emerald-100 px-3 py-1 rounded-xl">
                        {entry.ecoPoints.toLocaleString()} pts
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default LeaderboardPage;

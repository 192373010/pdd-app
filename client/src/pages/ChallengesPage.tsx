import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Challenge } from '../types';
import { useAuth } from '../context/AuthContext';
import SkeletonLoader from '../components/common/SkeletonLoader';
import EmptyState from '../components/common/EmptyState';
import Modal from '../components/common/Modal';
import { triggerEcoConfetti } from '../components/common/ConfettiEffect';
import {
  Target,
  Sparkles,
  Calendar,
  Award,
  CheckCircle2,
  PlusCircle,
  Clock,
  Flame,
  ArrowRight
} from 'lucide-react';

export const ChallengesPage: React.FC = () => {
  const { refreshUser } = useAuth();
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'all' | 'joined' | 'completed'>('all');

  // Modal for logging progress directly
  const [selectedChallengeForProgress, setSelectedChallengeForProgress] = useState<Challenge | null>(null);
  const [progressAmount, setProgressAmount] = useState<number | ''>(1);
  const [isSubmittingProgress, setIsSubmittingProgress] = useState(false);

  const fetchChallenges = async () => {
    try {
      const res = await api.get('/challenges');
      if (res.data.success) {
        setChallenges(res.data.challenges);
      }
    } catch (err) {
      console.error('Failed to load challenges:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchChallenges();
  }, []);

  const handleJoin = async (id: string) => {
    try {
      const res = await api.post(`/challenges/${id}/join`);
      if (res.data.success) {
        await fetchChallenges();
      }
    } catch (err) {
      console.error('Failed to join challenge:', err);
    }
  };

  const handleClaim = async (id: string) => {
    try {
      const res = await api.post(`/challenges/${id}/claim`);
      if (res.data.success) {
        triggerEcoConfetti();
        await refreshUser();
        await fetchChallenges();
      }
    } catch (err) {
      console.error('Failed to claim reward:', err);
    }
  };

  const handleLogProgress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChallengeForProgress || !progressAmount) return;

    setIsSubmittingProgress(true);
    try {
      const res = await api.post(`/challenges/${selectedChallengeForProgress.id}/progress`, {
        progressAmount: Number(progressAmount)
      });
      if (res.data.success) {
        if (res.data.isComplete) triggerEcoConfetti();
        setSelectedChallengeForProgress(null);
        setProgressAmount(1);
        await fetchChallenges();
      }
    } catch (err) {
      console.error('Failed to log challenge progress:', err);
    } finally {
      setIsSubmittingProgress(false);
    }
  };

  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'EASY':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'HARD':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'MEDIUM':
      default:
        return 'bg-amber-100 text-amber-800 border-amber-200';
    }
  };

  const filtered = challenges.filter((c) => {
    if (activeTab === 'joined') return c.isJoined && !c.claimedReward;
    if (activeTab === 'completed') return c.completed || c.claimedReward;
    return true;
  });

  return (
    <div className="space-y-8">
      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#172018]">Sustainability Challenges</h2>
          <p className="mt-1 text-sm text-gray-500">
            Push your green habits further, hit milestones, and earn bonus Eco Points.
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex rounded-2xl bg-emerald-50/70 p-1.5 border border-emerald-100">
          <button
            onClick={() => setActiveTab('all')}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              activeTab === 'all' ? 'bg-forest-800 text-white shadow-sm' : 'text-gray-600 hover:text-forest-900'
            }`}
          >
            All ({challenges.length})
          </button>
          <button
            onClick={() => setActiveTab('joined')}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              activeTab === 'joined' ? 'bg-forest-800 text-white shadow-sm' : 'text-gray-600 hover:text-forest-900'
            }`}
          >
            Active ({challenges.filter((c) => c.isJoined && !c.claimedReward).length})
          </button>
          <button
            onClick={() => setActiveTab('completed')}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              activeTab === 'completed' ? 'bg-forest-800 text-white shadow-sm' : 'text-gray-600 hover:text-forest-900'
            }`}
          >
            Completed ({challenges.filter((c) => c.claimedReward || c.completed).length})
          </button>
        </div>
      </div>

      {/* Challenges Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => (
            <SkeletonLoader key={i} type="card" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Target}
          title="No challenges found"
          description={
            activeTab === 'joined'
              ? 'You have not joined any challenges yet. Browse available challenges to get started!'
              : 'No challenges in this category.'
          }
          actionText={activeTab !== 'all' ? 'Browse All Challenges' : undefined}
          onAction={() => setActiveTab('all')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((c) => (
            <div
              key={c.id}
              className={`flex flex-col justify-between rounded-3xl border p-6 shadow-card transition-all duration-300 ${
                c.claimedReward
                  ? 'border-emerald-200 bg-emerald-50/20'
                  : c.completed
                  ? 'border-emerald-300 bg-emerald-50/50 ring-2 ring-emerald-300'
                  : c.isJoined
                  ? 'border-forest-800/40 bg-white'
                  : 'border-emerald-100 bg-white hover:shadow-lg'
              }`}
            >
              <div>
                {/* Challenge Header Row */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{c.icon || '🌱'}</span>
                    <div>
                      <h3 className="text-base font-extrabold text-[#172018]">{c.title}</h3>
                      <span className="text-xs font-semibold text-emerald-700">{c.category}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <span className={`rounded-xl border px-2.5 py-0.5 text-[10px] font-bold ${getDifficultyColor(c.difficulty)}`}>
                      {c.difficulty}
                    </span>
                    <span className="rounded-xl bg-forest-800 px-2.5 py-0.5 text-xs font-extrabold text-white">
                      +{c.rewardPoints} pts
                    </span>
                  </div>
                </div>

                <p className="mt-3 text-xs text-gray-600 leading-relaxed">{c.description}</p>

                {/* Progress Bar (if joined) */}
                {c.isJoined && (
                  <div className="mt-5 rounded-2xl bg-gray-50 p-3.5 border border-gray-100">
                    <div className="flex justify-between text-xs font-medium mb-1.5">
                      <span className="text-gray-600">
                        {c.currentProgress} / {c.targetQuantity} {c.unit}
                      </span>
                      <span className="font-bold text-forest-800">{c.progressPercent}%</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-emerald-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-forest-800 transition-all duration-500"
                        style={{ width: `${c.progressPercent}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between">
                <span className="text-[11px] text-gray-400 flex items-center gap-1">
                  <Calendar size={12} />
                  Ends {new Date(c.endDate).toLocaleDateString()}
                </span>

                {c.claimedReward ? (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                    <CheckCircle2 size={16} />
                    <span>Completed & Claimed</span>
                  </span>
                ) : c.completed ? (
                  <button
                    onClick={() => handleClaim(c.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-forest-800 px-5 py-2 text-xs font-bold text-white shadow-md hover:scale-105 transition"
                  >
                    <Sparkles size={14} />
                    <span>Claim +{c.rewardPoints} Pts!</span>
                  </button>
                ) : c.isJoined ? (
                  <button
                    onClick={() => {
                      setSelectedChallengeForProgress(c);
                      setProgressAmount(1);
                    }}
                    className="inline-flex items-center gap-1 rounded-xl bg-forest-800 px-4 py-2 text-xs font-bold text-white shadow hover:bg-forest-900 transition"
                  >
                    <PlusCircle size={14} />
                    <span>Log Progress</span>
                  </button>
                ) : (
                  <button
                    onClick={() => handleJoin(c.id)}
                    className="inline-flex items-center gap-1 rounded-xl border border-forest-800 bg-white px-5 py-2 text-xs font-bold text-forest-800 hover:bg-forest-800 hover:text-white transition shadow-sm"
                  >
                    <span>Join Challenge</span>
                    <ArrowRight size={14} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Log Progress Modal */}
      {selectedChallengeForProgress && (
        <Modal
          isOpen={!!selectedChallengeForProgress}
          onClose={() => setSelectedChallengeForProgress(null)}
          title={`Log Progress: ${selectedChallengeForProgress.title}`}
        >
          <form onSubmit={handleLogProgress} className="space-y-4">
            <p className="text-xs text-gray-500">
              Current progress:{' '}
              <span className="font-bold text-[#172018]">
                {selectedChallengeForProgress.currentProgress} / {selectedChallengeForProgress.targetQuantity} {selectedChallengeForProgress.unit}
              </span>
            </p>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                Amount to Add ({selectedChallengeForProgress.unit})
              </label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                required
                value={progressAmount}
                onChange={(e) => setProgressAmount(e.target.value === '' ? '' : Number(e.target.value))}
                className="w-full rounded-2xl border border-gray-200 bg-gray-50/50 p-3 text-sm font-bold outline-none focus:border-forest-800 focus:bg-white"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSelectedChallengeForProgress(null)}
                className="flex-1 rounded-xl border border-gray-200 py-2.5 text-xs font-bold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmittingProgress || !progressAmount}
                className="flex-1 rounded-xl bg-forest-800 py-2.5 text-xs font-bold text-white shadow hover:bg-forest-900 transition disabled:opacity-50"
              >
                {isSubmittingProgress ? 'Saving...' : 'Add Progress'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default ChallengesPage;

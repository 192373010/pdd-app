import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Reward, RewardRedemption } from '../types';
import { useAuth } from '../context/AuthContext';
import SkeletonLoader from '../components/common/SkeletonLoader';
import EmptyState from '../components/common/EmptyState';
import Modal from '../components/common/Modal';
import { triggerEcoConfetti } from '../components/common/ConfettiEffect';
import {
  Gift,
  Sparkles,
  Ticket,
  Copy,
  CheckCircle2,
  Calendar,
  Layers,
  ArrowRight,
  ShieldCheck,
  ShoppingBag,
  TreeDeciduous,
  Clock
} from 'lucide-react';

export const RewardsPage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [redemptions, setRedemptions] = useState<RewardRedemption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'catalog' | 'vouchers'>('catalog');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Redemption Action Modal
  const [selectedRewardToRedeem, setSelectedRewardToRedeem] = useState<Reward | null>(null);
  const [isRedeeming, setIsRedeeming] = useState(false);
  const [redeemedCode, setRedeemedCode] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  const fetchRewards = async () => {
    try {
      const [rewRes, redRes] = await Promise.all([
        api.get('/rewards'),
        api.get('/rewards/redemptions')
      ]);
      if (rewRes.data.success) setRewards(rewRes.data.rewards);
      if (redRes.data.success) setRedemptions(redRes.data.redemptions);
    } catch (err) {
      console.error('Failed to load rewards:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRewards();
  }, []);

  const handleRedeem = async () => {
    if (!selectedRewardToRedeem) return;
    setErrorMessage('');
    setIsRedeeming(true);

    try {
      const res = await api.post(`/rewards/${selectedRewardToRedeem.id}/redeem`);
      if (res.data.success) {
        triggerEcoConfetti();
        setRedeemedCode(res.data.redemption.redemptionCode);
        await refreshUser();
        await fetchRewards();
      }
    } catch (err: any) {
      setErrorMessage(err.response?.data?.error || 'Redemption failed. Please try again.');
    } finally {
      setIsRedeeming(false);
    }
  };

  const copyToClipboard = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2500);
  };

  const filteredRewards = rewards.filter((r) => {
    if (selectedCategory === 'All') return true;
    return r.category === selectedCategory;
  });

  return (
    <div className="space-y-8">
      {/* Header & Balance Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#172018]">Eco Rewards Marketplace</h2>
          <p className="mt-1 text-sm text-gray-500">
            Redeem your earned Eco Points for simulated organic store vouchers, tree donations, and sustainable gear.
          </p>
        </div>

        {/* User Points Card */}
        <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-emerald-100/70 p-4 shadow-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-800 text-white shadow-sm">
            <Sparkles size={20} />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-900 leading-none">Your Balance</p>
            <p className="text-xl font-black text-forest-900 mt-0.5">
              {(user?.ecoPoints ?? 0).toLocaleString()} <span className="text-xs font-semibold text-gray-600">Points</span>
            </p>
          </div>
        </div>
      </div>

      {/* Main Tabs (Catalog vs My Vouchers) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200 pb-3">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('catalog')}
            className={`flex items-center gap-2 rounded-2xl px-5 py-2.5 text-xs font-bold transition ${
              activeTab === 'catalog'
                ? 'bg-forest-800 text-white shadow-sm'
                : 'text-gray-600 hover:bg-emerald-50'
            }`}
          >
            <Gift size={16} />
            <span>Reward Catalog ({rewards.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('vouchers')}
            className={`flex items-center gap-2 rounded-2xl px-5 py-2.5 text-xs font-bold transition ${
              activeTab === 'vouchers'
                ? 'bg-forest-800 text-white shadow-sm'
                : 'text-gray-600 hover:bg-emerald-50'
            }`}
          >
            <Ticket size={16} />
            <span>My Claimed Vouchers ({redemptions.length})</span>
          </button>
        </div>

        {/* Category Pills (only in catalog) */}
        {activeTab === 'catalog' && (
          <div className="flex flex-wrap gap-1.5 text-xs font-semibold">
            {['All', 'Voucher', 'Product', 'Donation', 'Experience'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-xl px-3 py-1.5 transition ${
                  selectedCategory === cat
                    ? 'bg-emerald-100 text-forest-900 font-bold border border-emerald-300'
                    : 'text-gray-500 hover:bg-gray-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Catalog Tab */}
      {activeTab === 'catalog' && (
        <>
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <SkeletonLoader key={i} type="card" />
              ))}
            </div>
          ) : filteredRewards.length === 0 ? (
            <EmptyState
              icon={Gift}
              title="No rewards in this category"
              description="Try selecting another category or check back later."
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
              {filteredRewards.map((reward) => {
                const canAfford = (user?.ecoPoints ?? 0) >= reward.pointsRequired;
                const isOutOfStock = reward.stock <= 0;

                return (
                  <div
                    key={reward.id}
                    className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-card hover:shadow-xl transition-all duration-300"
                  >
                    <div>
                      <div className="relative h-44 overflow-hidden bg-gray-100">
                        <img
                          src={reward.imageUrl}
                          alt={reward.title}
                          className="h-full w-full object-cover group-hover:scale-105 transition duration-500"
                        />
                        <span className="absolute top-3 left-3 rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-bold text-forest-800 backdrop-blur-sm shadow-sm">
                          {reward.category}
                        </span>
                        <span className="absolute top-3 right-3 rounded-full bg-forest-900/80 px-2.5 py-0.5 text-[10px] font-bold text-white backdrop-blur-sm">
                          {reward.stock} in stock
                        </span>
                      </div>

                      <div className="p-5">
                        <p className="text-[11px] font-semibold text-gray-400">{reward.partnerName || 'EcoTrack Partner'}</p>
                        <h4 className="text-sm font-extrabold text-[#172018] mt-1 leading-snug">{reward.title}</h4>
                        <p className="mt-2 text-xs text-gray-500 leading-relaxed line-clamp-2">{reward.description}</p>
                      </div>
                    </div>

                    <div className="p-5 pt-0">
                      <div className="flex items-center justify-between border-t border-gray-100 pt-4">
                        <div>
                          <p className="text-[10px] uppercase font-bold text-gray-400">Required</p>
                          <p className="text-base font-black text-forest-800">{reward.pointsRequired} Pts</p>
                        </div>

                        <button
                          onClick={() => {
                            setSelectedRewardToRedeem(reward);
                            setRedeemedCode(null);
                            setErrorMessage('');
                          }}
                          disabled={!canAfford || isOutOfStock}
                          className={`rounded-2xl px-4 py-2 text-xs font-bold transition shadow-sm ${
                            isOutOfStock
                              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                              : canAfford
                              ? 'bg-forest-800 text-white hover:bg-forest-900 hover:scale-105'
                              : 'bg-emerald-50 text-emerald-900/70 cursor-not-allowed border border-emerald-100'
                          }`}
                        >
                          {isOutOfStock ? 'Out of Stock' : canAfford ? 'Redeem' : 'Need Points'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Claimed Vouchers Tab */}
      {activeTab === 'vouchers' && (
        <div className="space-y-4">
          {redemptions.length === 0 ? (
            <EmptyState
              icon={Ticket}
              title="No redemptions yet"
              description="Browse the catalog to redeem your Eco Points for store vouchers and tree plantings."
              actionText="Browse Rewards"
              onAction={() => setActiveTab('catalog')}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {redemptions.map((red) => (
                <div
                  key={red.id}
                  className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-3xl border border-emerald-100 bg-white p-5 shadow-card"
                >
                  <div className="flex items-center gap-3.5">
                    <img
                      src={red.reward.imageUrl}
                      alt={red.reward.title}
                      className="h-16 w-16 rounded-2xl object-cover border border-emerald-100 flex-shrink-0"
                    />
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                        {red.reward.category}
                      </span>
                      <h4 className="text-sm font-bold text-[#172018] mt-1">{red.reward.title}</h4>
                      <p className="text-xs text-gray-500">Spent: {red.pointsSpent} pts • Expires {new Date(red.expiresAt).toLocaleDateString()}</p>
                    </div>
                  </div>

                  <div className="w-full sm:w-auto flex sm:flex-col items-center sm:items-end justify-between gap-2 pt-3 sm:pt-0 border-t sm:border-t-0 border-gray-100">
                    <span className="font-mono text-sm font-extrabold text-forest-800 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
                      {red.redemptionCode}
                    </span>
                    <button
                      onClick={() => copyToClipboard(red.redemptionCode)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-forest-800 hover:underline"
                    >
                      {copiedCode === red.redemptionCode ? (
                        <>
                          <CheckCircle2 size={13} className="text-emerald-600" />
                          <span className="text-emerald-700">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy size={13} />
                          <span>Copy Code</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Redemption Confirmation Modal */}
      {selectedRewardToRedeem && (
        <Modal
          isOpen={!!selectedRewardToRedeem}
          onClose={() => {
            setSelectedRewardToRedeem(null);
            setRedeemedCode(null);
          }}
          title={redeemedCode ? '🎉 Reward Unlocked!' : 'Confirm Reward Redemption'}
        >
          {redeemedCode ? (
            <div className="text-center py-4 space-y-4">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <CheckCircle2 size={36} />
              </div>

              <div>
                <h4 className="text-lg font-black text-[#172018]">{selectedRewardToRedeem.title}</h4>
                <p className="text-xs text-gray-500 mt-1">Here is your unique simulation coupon code:</p>
              </div>

              <div className="flex items-center justify-center gap-3 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 max-w-sm mx-auto">
                <span className="font-mono text-lg font-extrabold text-forest-900 tracking-wider">
                  {redeemedCode}
                </span>
                <button
                  onClick={() => copyToClipboard(redeemedCode)}
                  className="rounded-xl bg-forest-800 p-2 text-white shadow hover:bg-forest-900 transition"
                  title="Copy code"
                >
                  <Copy size={16} />
                </button>
              </div>

              {copiedCode && (
                <p className="text-xs font-bold text-emerald-700 animate-fade-in">Code copied to clipboard!</p>
              )}

              <p className="text-[11px] text-gray-500 max-w-xs mx-auto">
                Valid for 90 days. You can also view this code at any time under "My Claimed Vouchers".
              </p>

              <button
                type="button"
                onClick={() => {
                  setSelectedRewardToRedeem(null);
                  setRedeemedCode(null);
                  setActiveTab('vouchers');
                }}
                className="mt-4 w-full rounded-2xl bg-forest-800 py-3 text-xs font-bold text-white shadow hover:bg-forest-900 transition"
              >
                Go to My Vouchers
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-gray-50 border border-gray-100">
                <img
                  src={selectedRewardToRedeem.imageUrl}
                  alt={selectedRewardToRedeem.title}
                  className="h-14 w-14 rounded-2xl object-cover"
                />
                <div>
                  <h4 className="text-sm font-bold text-[#172018]">{selectedRewardToRedeem.title}</h4>
                  <p className="text-xs text-gray-500">{selectedRewardToRedeem.partnerName}</p>
                </div>
              </div>

              <div className="rounded-2xl bg-emerald-50/70 p-4 border border-emerald-100 text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Points Required:</span>
                  <span className="font-extrabold text-forest-900">{selectedRewardToRedeem.pointsRequired} Pts</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Your Current Balance:</span>
                  <span className="font-bold text-gray-800">{user?.ecoPoints} Pts</span>
                </div>
                <div className="flex justify-between border-t border-emerald-200/60 pt-2 font-bold">
                  <span className="text-gray-700">Remaining Balance:</span>
                  <span className="text-forest-800">
                    {Math.max(0, (user?.ecoPoints ?? 0) - selectedRewardToRedeem.pointsRequired)} Pts
                  </span>
                </div>
              </div>

              {errorMessage && (
                <div className="p-3 rounded-xl bg-red-50 text-xs font-medium text-red-700 border border-red-200">
                  {errorMessage}
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedRewardToRedeem(null)}
                  className="flex-1 rounded-xl border border-gray-200 py-3 text-xs font-bold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleRedeem}
                  disabled={isRedeeming}
                  className="flex-1 rounded-xl bg-forest-800 py-3 text-xs font-bold text-white shadow hover:bg-forest-900 transition disabled:opacity-50"
                >
                  {isRedeeming ? 'Redeeming...' : 'Confirm & Deduct Points'}
                </button>
              </div>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
};

export default RewardsPage;

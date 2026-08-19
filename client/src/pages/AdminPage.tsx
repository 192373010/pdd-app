import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import SkeletonLoader from '../components/common/SkeletonLoader';
import Modal from '../components/common/Modal';
import Toast from '../components/common/Toast';
import {
  Shield,
  Layers,
  Target,
  Gift,
  Users,
  PlusCircle,
  Edit2,
  Trash2,
  CheckCircle2,
  TrendingDown,
  Sparkles,
  Footprints
} from 'lucide-react';

export const AdminPage: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'stats' | 'factors' | 'challenges' | 'rewards'>('stats');
  const [stats, setStats] = useState<any>(null);
  const [factors, setFactors] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // New Factor Modal
  const [showFactorModal, setShowFactorModal] = useState(false);
  const [factorCategory, setFactorCategory] = useState('Transportation');
  const [factorActivity, setFactorActivity] = useState('');
  const [factorUnit, setFactorUnit] = useState('kg CO2e/km');
  const [factorValue, setFactorValue] = useState<number | ''>(0.15);
  const [factorSource, setFactorSource] = useState('DEFRA');
  const [factorYear, setFactorYear] = useState(2024);

  // New Challenge Modal
  const [showChallengeModal, setShowChallengeModal] = useState(false);
  const [chalTitle, setChalTitle] = useState('');
  const [chalDesc, setChalDesc] = useState('');
  const [chalCategory, setChalCategory] = useState('Transportation');
  const [chalTarget, setChalTarget] = useState<number | ''>(10);
  const [chalUnit, setChalUnit] = useState('km');
  const [chalReward, setChalReward] = useState<number | ''>(100);
  const [chalDifficulty, setChalDifficulty] = useState('MEDIUM');

  // New Reward Modal
  const [showRewardModal, setShowRewardModal] = useState(false);
  const [rewTitle, setRewTitle] = useState('');
  const [rewDesc, setRewDesc] = useState('');
  const [rewCategory, setRewCategory] = useState('Voucher');
  const [rewPoints, setRewPoints] = useState<number | ''>(500);
  const [rewImage, setRewImage] = useState('');
  const [rewStock, setRewStock] = useState<number | ''>(50);

  const fetchAdminData = async () => {
    try {
      setIsLoading(true);
      const [statsRes, factorsRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/factors')
      ]);
      if (statsRes.data.success) setStats(statsRes.data);
      if (factorsRes.data.success) setFactors(factorsRes.data.factors);
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleCreateFactor = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/admin/factors', {
        category: factorCategory,
        activity: factorActivity,
        unit: factorUnit,
        factor: Number(factorValue),
        source: factorSource,
        year: Number(factorYear)
      });
      if (res.data.success) {
        setShowFactorModal(false);
        setToastMessage('New emission factor registered!');
        await fetchAdminData();
      }
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to create factor');
    }
  };

  const handleDeleteFactor = async (id: string) => {
    if (!window.confirm('Delete this emission factor?')) return;
    try {
      await api.delete(`/admin/factors/${id}`);
      setToastMessage('Emission factor deleted.');
      await fetchAdminData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to delete factor');
    }
  };

  const handleCreateChallenge = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/admin/challenges', {
        title: chalTitle,
        description: chalDesc,
        category: chalCategory,
        targetQuantity: Number(chalTarget),
        unit: chalUnit,
        rewardPoints: Number(chalReward),
        difficulty: chalDifficulty
      });
      if (res.data.success) {
        setShowChallengeModal(false);
        setToastMessage('New challenge published!');
      }
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to create challenge');
    }
  };

  const handleCreateReward = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/admin/rewards', {
        title: rewTitle,
        description: rewDesc,
        category: rewCategory,
        pointsRequired: Number(rewPoints),
        imageUrl: rewImage,
        stock: Number(rewStock)
      });
      if (res.data.success) {
        setShowRewardModal(false);
        setToastMessage('New reward created in marketplace!');
      }
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to create reward');
    }
  };

  if (user?.role !== 'ADMIN') {
    return (
      <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-center text-red-800">
        <Shield size={36} className="mx-auto text-red-500 mb-3" />
        <h3 className="text-lg font-black">Admin Access Restricted</h3>
        <p className="text-xs text-red-600 mt-1">You need an administrator account to access platform governance controls.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {toastMessage && (
        <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-forest-800 px-3 py-1 text-xs font-bold text-white mb-2">
            <Shield size={13} />
            <span>Administrator Suite</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#172018]">Platform Control Center</h2>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setShowFactorModal(true)}
            className="flex items-center gap-1.5 rounded-2xl bg-forest-800 px-4 py-2 text-xs font-bold text-white shadow hover:bg-forest-900 transition"
          >
            <PlusCircle size={14} />
            <span>New Factor</span>
          </button>
          <button
            onClick={() => setShowChallengeModal(true)}
            className="flex items-center gap-1.5 rounded-2xl border border-forest-800 bg-white px-4 py-2 text-xs font-bold text-forest-800 hover:bg-emerald-50 transition"
          >
            <Target size={14} />
            <span>New Challenge</span>
          </button>
          <button
            onClick={() => setShowRewardModal(true)}
            className="flex items-center gap-1.5 rounded-2xl border border-forest-800 bg-white px-4 py-2 text-xs font-bold text-forest-800 hover:bg-emerald-50 transition"
          >
            <Gift size={14} />
            <span>New Reward</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex gap-2 border-b border-gray-200 pb-3">
        <button
          onClick={() => setActiveTab('stats')}
          className={`rounded-2xl px-5 py-2.5 text-xs font-bold transition ${
            activeTab === 'stats' ? 'bg-forest-800 text-white shadow-sm' : 'text-gray-600 hover:bg-emerald-50'
          }`}
        >
          📊 System Overview
        </button>
        <button
          onClick={() => setActiveTab('factors')}
          className={`rounded-2xl px-5 py-2.5 text-xs font-bold transition ${
            activeTab === 'factors' ? 'bg-forest-800 text-white shadow-sm' : 'text-gray-600 hover:bg-emerald-50'
          }`}
        >
          🧬 Emission Factors ({factors.length})
        </button>
      </div>

      {/* Stats Tab */}
      {activeTab === 'stats' && (
        <div className="space-y-8">
          {/* Top Overview Metric Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="rounded-3xl border border-emerald-100 bg-white p-5 shadow-card">
              <span className="text-xs font-bold uppercase text-gray-500">Total Users</span>
              <h3 className="text-2xl font-black text-[#172018] mt-1">{stats?.stats?.totalUsers ?? 0}</h3>
            </div>
            <div className="rounded-3xl border border-emerald-100 bg-white p-5 shadow-card">
              <span className="text-xs font-bold uppercase text-gray-500">Activities Logged</span>
              <h3 className="text-2xl font-black text-[#172018] mt-1">{stats?.stats?.totalActivities ?? 0}</h3>
            </div>
            <div className="rounded-3xl border border-emerald-100 bg-white p-5 shadow-card">
              <span className="text-xs font-bold uppercase text-gray-500">Carbon Prevented</span>
              <h3 className="text-2xl font-black text-emerald-600 mt-1">{stats?.stats?.totalSaved ?? 0} kg</h3>
            </div>
            <div className="rounded-3xl border border-emerald-100 bg-white p-5 shadow-card">
              <span className="text-xs font-bold uppercase text-gray-500">Points Awarded</span>
              <h3 className="text-2xl font-black text-forest-800 mt-1">{(stats?.stats?.totalPointsAwarded ?? 0).toLocaleString()}</h3>
            </div>
          </div>

          {/* Recent Users Table */}
          <div className="rounded-3xl border border-emerald-100 bg-white shadow-card p-6">
            <h3 className="text-base font-extrabold text-[#172018] mb-4">Registered Users</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-gray-100 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                  <tr>
                    <th className="py-3 px-4">User</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4">Level</th>
                    <th className="py-3 px-4 text-right">Points</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 font-medium">
                  {stats?.recentUsers?.map((u: any) => (
                    <tr key={u.id}>
                      <td className="py-3 px-4 font-bold text-[#172018]">{u.name}</td>
                      <td className="py-3 px-4 text-gray-500 text-xs">{u.email}</td>
                      <td className="py-3 px-4">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${u.role === 'ADMIN' ? 'bg-purple-100 text-purple-800' : 'bg-emerald-100 text-forest-800'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs font-semibold text-gray-700">{u.level}</td>
                      <td className="py-3 px-4 text-right font-extrabold text-forest-900">{u.ecoPoints.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Emission Factors Management Tab */}
      {activeTab === 'factors' && (
        <div className="rounded-3xl border border-emerald-100 bg-white shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-100 bg-emerald-50/40 text-[11px] font-bold uppercase tracking-wider text-gray-600">
                <tr>
                  <th className="px-6 py-4">Activity Key</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Factor</th>
                  <th className="px-6 py-4">Unit</th>
                  <th className="px-6 py-4">Source & Year</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-medium">
                {factors.map((f) => (
                  <tr key={f.id} className="hover:bg-emerald-50/20">
                    <td className="px-6 py-4 font-mono font-bold text-forest-900 text-xs">{f.activity}</td>
                    <td className="px-6 py-4 text-xs font-semibold text-gray-700">{f.category}</td>
                    <td className="px-6 py-4 font-extrabold text-[#172018]">{f.factor}</td>
                    <td className="px-6 py-4 text-xs text-gray-500">{f.unit}</td>
                    <td className="px-6 py-4 text-xs text-gray-500">{f.source} ({f.year})</td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleDeleteFactor(f.id)}
                        className="rounded-xl p-2 text-gray-400 hover:bg-red-50 hover:text-red-600 transition"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create Emission Factor Modal */}
      {showFactorModal && (
        <Modal
          isOpen={showFactorModal}
          onClose={() => setShowFactorModal(false)}
          title="Register Emission Factor"
        >
          <form onSubmit={handleCreateFactor} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Category</label>
              <select
                value={factorCategory}
                onChange={(e) => setFactorCategory(e.target.value)}
                className="w-full rounded-2xl border border-gray-200 p-3 text-sm"
              >
                <option value="Transportation">Transportation</option>
                <option value="Electricity">Electricity</option>
                <option value="Food">Food</option>
                <option value="Shopping">Shopping</option>
                <option value="Waste">Waste</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Activity Lookup Key</label>
              <input
                type="text"
                required
                value={factorActivity}
                onChange={(e) => setFactorActivity(e.target.value)}
                placeholder="e.g. car_cng, biofuel_bus"
                className="w-full rounded-2xl border border-gray-200 p-3 text-sm font-mono"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Factor Value</label>
                <input
                  type="number"
                  step="0.001"
                  required
                  value={factorValue}
                  onChange={(e) => setFactorValue(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full rounded-2xl border border-gray-200 p-3 text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Unit</label>
                <input
                  type="text"
                  required
                  value={factorUnit}
                  onChange={(e) => setFactorUnit(e.target.value)}
                  className="w-full rounded-2xl border border-gray-200 p-3 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Source Authority</label>
                <input
                  type="text"
                  required
                  value={factorSource}
                  onChange={(e) => setFactorSource(e.target.value)}
                  placeholder="e.g. IPCC, EPA, DEFRA"
                  className="w-full rounded-2xl border border-gray-200 p-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Year</label>
                <input
                  type="number"
                  required
                  value={factorYear}
                  onChange={(e) => setFactorYear(Number(e.target.value))}
                  className="w-full rounded-2xl border border-gray-200 p-3 text-sm"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowFactorModal(false)}
                className="flex-1 rounded-xl border border-gray-200 py-3 text-xs font-bold text-gray-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 rounded-xl bg-forest-800 py-3 text-xs font-bold text-white shadow"
              >
                Save Factor
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Create Challenge Modal */}
      {showChallengeModal && (
        <Modal
          isOpen={showChallengeModal}
          onClose={() => setShowChallengeModal(false)}
          title="Create Sustainability Challenge"
        >
          <form onSubmit={handleCreateChallenge} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Title</label>
              <input
                type="text"
                required
                value={chalTitle}
                onChange={(e) => setChalTitle(e.target.value)}
                placeholder="e.g. 🚴 Cycle 30 km"
                className="w-full rounded-2xl border border-gray-200 p-3 text-sm font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Description</label>
              <input
                type="text"
                required
                value={chalDesc}
                onChange={(e) => setChalDesc(e.target.value)}
                placeholder="Brief actionable description"
                className="w-full rounded-2xl border border-gray-200 p-3 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Category</label>
                <select
                  value={chalCategory}
                  onChange={(e) => setChalCategory(e.target.value)}
                  className="w-full rounded-2xl border border-gray-200 p-3 text-sm"
                >
                  <option value="Transportation">Transportation</option>
                  <option value="Food">Food</option>
                  <option value="Waste">Waste</option>
                  <option value="Electricity">Electricity</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Difficulty</label>
                <select
                  value={chalDifficulty}
                  onChange={(e) => setChalDifficulty(e.target.value)}
                  className="w-full rounded-2xl border border-gray-200 p-3 text-sm"
                >
                  <option value="EASY">EASY</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="HARD">HARD</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Target</label>
                <input
                  type="number"
                  required
                  value={chalTarget}
                  onChange={(e) => setChalTarget(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full rounded-2xl border border-gray-200 p-3 text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Unit</label>
                <input
                  type="text"
                  required
                  value={chalUnit}
                  onChange={(e) => setChalUnit(e.target.value)}
                  className="w-full rounded-2xl border border-gray-200 p-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Reward Pts</label>
                <input
                  type="number"
                  required
                  value={chalReward}
                  onChange={(e) => setChalReward(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full rounded-2xl border border-gray-200 p-3 text-sm font-bold text-forest-800"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowChallengeModal(false)}
                className="flex-1 rounded-xl border border-gray-200 py-3 text-xs font-bold text-gray-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 rounded-xl bg-forest-800 py-3 text-xs font-bold text-white shadow"
              >
                Publish Challenge
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Create Reward Modal */}
      {showRewardModal && (
        <Modal
          isOpen={showRewardModal}
          onClose={() => setShowRewardModal(false)}
          title="Create Eco Reward"
        >
          <form onSubmit={handleCreateReward} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Title</label>
              <input
                type="text"
                required
                value={rewTitle}
                onChange={(e) => setRewTitle(e.target.value)}
                placeholder="e.g. ₹500 Organic Grocery Voucher"
                className="w-full rounded-2xl border border-gray-200 p-3 text-sm font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Description</label>
              <input
                type="text"
                required
                value={rewDesc}
                onChange={(e) => setRewDesc(e.target.value)}
                placeholder="Redemption details and voucher terms"
                className="w-full rounded-2xl border border-gray-200 p-3 text-sm"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Category</label>
                <select
                  value={rewCategory}
                  onChange={(e) => setRewCategory(e.target.value)}
                  className="w-full rounded-2xl border border-gray-200 p-3 text-sm"
                >
                  <option value="Voucher">Voucher</option>
                  <option value="Product">Product</option>
                  <option value="Donation">Donation</option>
                  <option value="Experience">Experience</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Points Required</label>
                <input
                  type="number"
                  required
                  value={rewPoints}
                  onChange={(e) => setRewPoints(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full rounded-2xl border border-gray-200 p-3 text-sm font-bold text-forest-800"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Stock Quantity</label>
                <input
                  type="number"
                  required
                  value={rewStock}
                  onChange={(e) => setRewStock(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full rounded-2xl border border-gray-200 p-3 text-sm font-bold"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Image URL (Unsplash or image)</label>
              <input
                type="url"
                value={rewImage}
                onChange={(e) => setRewImage(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="w-full rounded-2xl border border-gray-200 p-3 text-sm"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowRewardModal(false)}
                className="flex-1 rounded-xl border border-gray-200 py-3 text-xs font-bold text-gray-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 rounded-xl bg-forest-800 py-3 text-xs font-bold text-white shadow"
              >
                Add Reward
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default AdminPage;

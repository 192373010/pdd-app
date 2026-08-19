import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import LevelBadge from '../components/common/LevelBadge';
import Toast from '../components/common/Toast';
import {
  User as UserIcon,
  Mail,
  Globe,
  Award,
  Sparkles,
  TrendingDown,
  Footprints,
  Target,
  Edit2,
  Check,
  Calendar,
  Clock
} from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { user, updateUserContext, refreshUser } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [country, setCountry] = useState(user?.country || 'United States');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [isSaving, setIsSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await api.put('/auth/profile', { name, country, avatarUrl });
      if (res.data.success) {
        updateUserContext(res.data.user);
        setIsEditing(false);
        setToastMessage('Profile updated successfully! 🌱');
        await refreshUser();
      }
    } catch (err) {
      console.error('Failed to update profile:', err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {toastMessage && (
        <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
      )}

      {/* Header */}
      <div>
        <h2 className="text-2xl sm:text-3xl font-black text-[#172018]">My Profile & Impact Stats</h2>
        <p className="mt-1 text-sm text-gray-500">
          Manage your account credentials, avatar, and view lifetime environmental achievements.
        </p>
      </div>

      {/* Profile Overview Card */}
      <div className="rounded-3xl border border-emerald-100 bg-white p-6 sm:p-8 shadow-card">
        <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
            <div className="relative h-24 w-24 overflow-hidden rounded-full border-4 border-emerald-400 bg-emerald-50 shadow-md">
              <img
                src={user?.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(user?.name || 'Alex')}`}
                alt={user?.name}
                className="h-full w-full object-cover"
              />
            </div>
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                <h3 className="text-xl sm:text-2xl font-black text-[#172018]">{user?.name}</h3>
                {user?.level && <LevelBadge level={user.level} size="md" />}
              </div>
              <p className="text-xs text-gray-500 mt-1">{user?.email}</p>
              <p className="text-xs font-semibold text-emerald-800 mt-0.5 flex items-center justify-center sm:justify-start gap-1">
                <Globe size={13} />
                {user?.country}
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              if (isEditing) {
                setName(user?.name || '');
                setCountry(user?.country || 'United States');
                setAvatarUrl(user?.avatarUrl || '');
              }
              setIsEditing(!isEditing);
            }}
            className="flex items-center gap-1.5 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-2 text-xs font-bold text-forest-800 hover:bg-emerald-100 transition shadow-sm"
          >
            <Edit2 size={14} />
            <span>{isEditing ? 'Cancel Edit' : 'Edit Profile'}</span>
          </button>
        </div>

        {/* Edit Profile Form */}
        {isEditing && (
          <form onSubmit={handleSave} className="mt-8 pt-6 border-t border-gray-100 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-2xl border border-gray-200 bg-gray-50/50 p-3 text-sm font-semibold outline-none focus:border-forest-800 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">Country</label>
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full rounded-2xl border border-gray-200 bg-gray-50/50 p-3 text-sm font-semibold outline-none focus:border-forest-800 focus:bg-white"
                >
                  <option value="United States">United States</option>
                  <option value="India">India</option>
                  <option value="United Kingdom">United Kingdom</option>
                  <option value="Germany">Germany</option>
                  <option value="Canada">Canada</option>
                  <option value="Australia">Australia</option>
                  <option value="Spain">Spain</option>
                  <option value="Other">Other / Global</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">Avatar Image URL</label>
              <input
                type="url"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="https://images.unsplash.com/... or Dicebear URL"
                className="w-full rounded-2xl border border-gray-200 bg-gray-50/50 p-3 text-sm outline-none focus:border-forest-800 focus:bg-white"
              />
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={isSaving}
                className="flex items-center gap-1.5 rounded-2xl bg-forest-800 px-6 py-2.5 text-xs font-bold text-white shadow-md hover:bg-forest-900 transition disabled:opacity-50"
              >
                <Check size={14} />
                <span>{isSaving ? 'Saving Changes...' : 'Save Profile'}</span>
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Lifetime Impact Statistics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="rounded-3xl border border-emerald-100 bg-white p-5 shadow-card text-center">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-forest-800 mb-2">
            <Sparkles size={20} />
          </div>
          <p className="text-xl font-black text-forest-900">{(user?.ecoPoints ?? 0).toLocaleString()}</p>
          <p className="text-xs text-gray-500 font-semibold mt-0.5">Eco Points</p>
        </div>

        <div className="rounded-3xl border border-emerald-100 bg-white p-5 shadow-card text-center">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 mb-2">
            <TrendingDown size={20} />
          </div>
          <p className="text-xl font-black text-forest-900">{user?.totalCo2Saved ?? 0} kg</p>
          <p className="text-xs text-gray-500 font-semibold mt-0.5">CO₂e Prevented</p>
        </div>

        <div className="rounded-3xl border border-emerald-100 bg-white p-5 shadow-card text-center">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-forest-800 mb-2">
            <Footprints size={20} />
          </div>
          <p className="text-xl font-black text-forest-900">{user?.totalCo2Emitted ?? 0} kg</p>
          <p className="text-xs text-gray-500 font-semibold mt-0.5">CO₂e Tracked</p>
        </div>

        <div className="rounded-3xl border border-emerald-100 bg-white p-5 shadow-card text-center">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-amber-600 mb-2">
            <Target size={20} />
          </div>
          <p className="text-xl font-black text-forest-900">{user?.streakDays ?? 1} Days</p>
          <p className="text-xs text-gray-500 font-semibold mt-0.5">Active Streak</p>
        </div>
      </div>

      {/* Account Security & Stored Login Sessions */}
      <div className="rounded-3xl border border-emerald-100 bg-white p-6 sm:p-8 shadow-card">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-forest-800">
              <Clock size={20} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#172018]">Login History & Security Sessions</h3>
              <p className="text-xs text-gray-500">Stored login logs, active session status and authentication records</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-forest-800">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Authenticated
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          <div className="rounded-2xl border border-gray-100 bg-gray-50/70 p-4">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Account Email</p>
            <p className="text-sm font-bold text-[#172018] mt-1">{user?.email}</p>
          </div>
          <div className="rounded-2xl border border-gray-100 bg-gray-50/70 p-4">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Last Login Timestamp</p>
            <p className="text-sm font-bold text-[#172018] mt-1">
              {user?.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString() : 'Active session'}
            </p>
          </div>
        </div>

        <div className="border-t border-gray-100 pt-5">
          <h4 className="text-xs font-bold text-gray-600 uppercase tracking-wider mb-3">Recent Login Records</h4>
          <div className="space-y-2">
            <div className="flex items-center justify-between rounded-xl bg-emerald-50/40 border border-emerald-100/60 p-3 text-xs">
              <div className="flex items-center gap-2.5">
                <div className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className="font-semibold text-[#172018]">Current Session</span>
                <span className="text-gray-400">·</span>
                <span className="text-gray-500 font-mono text-[11px]">JWT (Local Storage)</span>
              </div>
              <span className="font-medium text-emerald-800">Active Now</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;

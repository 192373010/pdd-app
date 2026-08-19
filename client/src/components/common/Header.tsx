import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { Sparkles, Menu, Shield } from 'lucide-react';
import NotificationDropdown from './NotificationDropdown';
import LevelBadge from './LevelBadge';
import { Link } from 'react-router-dom';

interface HeaderProps {
  onToggleMobileNav?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onToggleMobileNav }) => {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-emerald-100/80 bg-white/90 px-4 sm:px-8 backdrop-blur-md">
      <div className="flex items-center gap-3">
        {onToggleMobileNav && (
          <button
            onClick={onToggleMobileNav}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-100 bg-white text-gray-700 md:hidden hover:bg-emerald-50"
            aria-label="Toggle Navigation"
          >
            <Menu size={20} />
          </button>
        )}

        <div className="hidden sm:block">
          <h1 className="text-lg font-bold text-[#172018]">
            Welcome back, <span className="text-forest-800">{user?.name?.split(' ')[0] || 'Eco Guardian'}</span> 🌱
          </h1>
          <p className="text-xs text-gray-500">Every green step compounds your impact</p>
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-4">
        {/* Eco Points Pill */}
        <Link
          to="/rewards"
          className="flex items-center gap-2 rounded-2xl border border-emerald-200/80 bg-gradient-to-r from-emerald-50 to-emerald-100/60 px-3.5 py-2 text-forest-800 shadow-sm transition hover:shadow-md hover:scale-[1.02]"
        >
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-forest-800 text-white">
            <Sparkles size={13} />
          </div>
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-emerald-900 leading-none">
              Eco Points
            </div>
            <div className="text-sm font-extrabold text-forest-900 leading-tight">
              {user?.ecoPoints?.toLocaleString() ?? 0}
            </div>
          </div>
        </Link>

        {/* Level Badge */}
        {user?.level && (
          <div className="hidden md:block">
            <LevelBadge level={user.level} size="md" />
          </div>
        )}

        {/* Admin Link if role is ADMIN */}
        {user?.role === 'ADMIN' && (
          <Link
            to="/admin"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-forest-800 px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-forest-900 transition"
          >
            <Shield size={14} />
            <span>Admin</span>
          </Link>
        )}

        {/* Notification Bell Dropdown */}
        <NotificationDropdown />

        {/* User Avatar */}
        <Link to="/profile" className="flex items-center gap-2 group">
          <div className="relative h-10 w-10 overflow-hidden rounded-full border-2 border-emerald-400 bg-emerald-100 shadow-sm group-hover:border-forest-800 transition">
            <img
              src={user?.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(user?.name || 'User')}`}
              alt={user?.name || 'Profile'}
              className="h-full w-full object-cover"
            />
          </div>
        </Link>
      </div>
    </header>
  );
};

export default Header;

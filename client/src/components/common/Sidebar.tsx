import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  Footprints,
  BarChart3,
  Target,
  Gift,
  Trophy,
  Award,
  User,
  Shield,
  LogOut,
  Leaf
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Track Activity', path: '/track', icon: PlusCircle, highlight: true },
    { label: 'My Footprint', path: '/footprint', icon: Footprints },
    { label: 'Analytics', path: '/analytics', icon: BarChart3 },
    { label: 'Challenges', path: '/challenges', icon: Target },
    { label: 'Rewards', path: '/rewards', icon: Gift },
    { label: 'Leaderboard', path: '/leaderboard', icon: Trophy },
    { label: 'Achievements', path: '/achievements', icon: Award },
    { label: 'Profile', path: '/profile', icon: User },
    ...(user?.role === 'ADMIN' ? [{ label: 'Admin Panel', path: '/admin', icon: Shield }] : [])
  ];

  return (
    <aside className="hidden md:flex h-screen w-64 flex-col justify-between border-r border-emerald-100/80 bg-white p-5 sticky top-0">
      <div>
        {/* Brand Logo */}
        <NavLink to="/dashboard" className="flex items-center gap-3 px-2 py-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-forest-800 to-emerald-500 text-white shadow-md shadow-emerald-500/20">
            <Leaf size={22} />
          </div>
          <div>
            <span className="text-xl font-black tracking-tight text-[#172018]">
              Eco<span className="text-emerald-600">Track</span>
            </span>
            <span className="block text-[10px] font-bold uppercase tracking-widest text-emerald-800/70 leading-none">
              Impact Platform
            </span>
          </div>
        </NavLink>

        {/* Navigation Links */}
        <nav className="mt-8 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-forest-800 text-white shadow-md shadow-forest-800/20'
                      : item.highlight
                      ? 'bg-emerald-50 text-forest-900 hover:bg-emerald-100 font-bold'
                      : 'text-gray-600 hover:bg-emerald-50/60 hover:text-[#172018]'
                  }`
                }
              >
                <Icon size={19} className={item.highlight ? 'text-forest-800' : ''} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* User Footer & Logout */}
      <div className="border-t border-gray-100 pt-4">
        <div className="flex items-center justify-between rounded-2xl bg-emerald-50/50 p-3">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <img
              src={user?.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(user?.name || 'User')}`}
              alt={user?.name}
              className="h-8 w-8 rounded-full bg-white object-cover border border-emerald-200 flex-shrink-0"
            />
            <div className="truncate">
              <p className="text-xs font-bold text-[#172018] truncate">{user?.name}</p>
              <p className="text-[10px] text-gray-500 truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            title="Log out"
            className="rounded-xl p-1.5 text-gray-400 hover:bg-white hover:text-red-600 transition shadow-sm"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;

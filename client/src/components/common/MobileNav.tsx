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
  X,
  Leaf
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    onClose();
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
    <>
      {/* Mobile Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
          <div className="fixed inset-y-0 left-0 w-72 bg-white p-5 shadow-2xl flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-gray-100">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-800 text-white">
                    <Leaf size={20} />
                  </div>
                  <span className="text-lg font-black text-[#172018]">
                    Eco<span className="text-emerald-600">Track</span>
                  </span>
                </div>
                <button onClick={onClose} className="rounded-full p-1.5 text-gray-400 hover:bg-gray-100">
                  <X size={20} />
                </button>
              </div>

              <nav className="mt-6 space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={onClose}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                          isActive
                            ? 'bg-forest-800 text-white shadow-md'
                            : item.highlight
                            ? 'bg-emerald-50 text-forest-900 font-bold'
                            : 'text-gray-600 hover:bg-emerald-50/50'
                        }`
                      }
                    >
                      <Icon size={19} />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </nav>
            </div>

            <div className="border-t border-gray-100 pt-4">
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 transition"
              >
                <LogOut size={19} />
                <span>Log Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Fixed Bottom Navigation Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 flex h-16 items-center justify-around border-t border-emerald-100 bg-white/95 backdrop-blur-md px-2 md:hidden">
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center text-[10px] font-semibold ${
              isActive ? 'text-forest-800' : 'text-gray-400'
            }`
          }
        >
          <LayoutDashboard size={20} />
          <span>Home</span>
        </NavLink>

        <NavLink
          to="/footprint"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center text-[10px] font-semibold ${
              isActive ? 'text-forest-800' : 'text-gray-400'
            }`
          }
        >
          <Footprints size={20} />
          <span>Footprint</span>
        </NavLink>

        {/* Center Floating Action Button for Track */}
        <NavLink
          to="/track"
          className="flex h-12 w-12 -mt-5 items-center justify-center rounded-full bg-forest-800 text-white shadow-lg shadow-forest-800/30 hover:scale-105 transition"
        >
          <PlusCircle size={26} />
        </NavLink>

        <NavLink
          to="/challenges"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center text-[10px] font-semibold ${
              isActive ? 'text-forest-800' : 'text-gray-400'
            }`
          }
        >
          <Target size={20} />
          <span>Challenges</span>
        </NavLink>

        <NavLink
          to="/rewards"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center text-[10px] font-semibold ${
              isActive ? 'text-forest-800' : 'text-gray-400'
            }`
          }
        >
          <Gift size={20} />
          <span>Rewards</span>
        </NavLink>
      </div>
    </>
  );
};

export default MobileNav;

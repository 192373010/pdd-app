import React from 'react';
import { Link } from 'react-router-dom';
import { Leaf, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Navbar: React.FC = () => {
  const { isAuthenticated } = useAuth();

  return (
    <nav className="sticky top-0 z-50 flex h-20 items-center justify-between border-b border-emerald-100/60 bg-[#F5F9F5]/90 px-6 sm:px-12 backdrop-blur-md">
      <Link to="/" className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-forest-800 to-emerald-500 text-white shadow-md shadow-emerald-500/20">
          <Leaf size={22} />
        </div>
        <span className="text-xl font-black tracking-tight text-[#172018]">
          Eco<span className="text-emerald-600">Track</span>
        </span>
      </Link>

      <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-gray-600">
        <a href="#how-it-works" className="hover:text-forest-800 transition">How It Works</a>
        <a href="#features" className="hover:text-forest-800 transition">Features</a>
        <a href="#rewards" className="hover:text-forest-800 transition">Eco Rewards</a>
        <a href="#challenges" className="hover:text-forest-800 transition">Challenges</a>
      </div>

      <div className="flex items-center gap-3 sm:gap-4">
        {isAuthenticated ? (
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 rounded-2xl bg-forest-800 px-5 py-2.5 text-sm font-bold text-white shadow-md hover:bg-forest-900 transition hover:scale-105"
          >
            <span>Go to Dashboard</span>
            <ArrowRight size={16} />
          </Link>
        ) : (
          <>
            <Link
              to="/login"
              className="text-sm font-bold text-forest-800 hover:text-forest-900 px-3 py-2 transition"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-2xl bg-forest-800 px-5 py-2.5 text-sm font-bold text-white shadow-md hover:bg-forest-900 transition hover:scale-105"
            >
              <span>Get Started Free</span>
              <ArrowRight size={16} />
            </Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;

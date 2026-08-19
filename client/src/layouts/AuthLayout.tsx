import React from 'react';
import { Outlet, Link, Navigate } from 'react-router-dom';
import { Leaf, ShieldCheck, Award, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const AuthLayout: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (!isLoading && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="flex min-h-screen bg-[#F5F9F5]">
      {/* Left Marketing / Hero Banner (Hidden on small mobile) */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 bg-gradient-to-br from-forest-800 via-forest-900 to-emerald-950 text-white relative overflow-hidden">
        {/* Background ambient elements */}
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-emerald-500/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-emerald-300/10 blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500 text-forest-950 shadow-glow">
              <Leaf size={24} />
            </div>
            <span className="text-2xl font-black tracking-tight text-white">
              Eco<span className="text-emerald-400">Track</span>
            </span>
          </Link>

          <div className="mt-20 max-w-lg">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3.5 py-1 text-xs font-bold text-emerald-300 border border-emerald-400/30">
              <Zap size={13} />
              Carbon Tracking & Rewards MVP
            </span>
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white leading-tight">
              Track Your Carbon. <br />
              <span className="text-emerald-400">Change Your Impact.</span>
            </h1>
            <p className="mt-4 text-base text-emerald-100/80 leading-relaxed">
              Calculate your estimated everyday footprint, complete rewarding sustainability challenges, and redeem points for real eco vouchers.
            </p>
          </div>
        </div>

        {/* Impact Highlights */}
        <div className="relative z-10 grid grid-cols-2 gap-4 pt-12 border-t border-white/10">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 backdrop-blur-md text-emerald-300">
              <ShieldCheck size={20} />
            </div>
            <div>
              <p className="text-xs font-medium text-emerald-200">Verified Methods</p>
              <p className="text-sm font-bold text-white">IPCC & DEFRA Engine</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 backdrop-blur-md text-emerald-300">
              <Award size={20} />
            </div>
            <div>
              <p className="text-xs font-medium text-emerald-200">Gamified Rewards</p>
              <p className="text-sm font-bold text-white">Earn & Redeem Points</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Form Card */}
      <div className="flex flex-1 items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          <div className="mb-6 lg:hidden">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-forest-800 text-white">
                <Leaf size={22} />
              </div>
              <span className="text-xl font-black text-[#172018]">
                Eco<span className="text-emerald-600">Track</span>
              </span>
            </Link>
          </div>

          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;

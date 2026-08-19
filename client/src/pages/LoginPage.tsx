import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, ArrowRight, AlertCircle, Sparkles, Shield } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const [rememberMe, setRememberMe] = useState(() => {
    return !!localStorage.getItem('ecotrack_remembered_email');
  });
  const [email, setEmail] = useState(() => {
    return localStorage.getItem('ecotrack_remembered_email') || '';
  });
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      if (rememberMe) {
        localStorage.setItem('ecotrack_remembered_email', email);
      } else {
        localStorage.removeItem('ecotrack_remembered_email');
      }

      await login(email, password);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Invalid email or password. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const fillDemoUser = () => {
    setEmail('demo@ecotrack.app');
    setPassword('password123');
  };

  const fillAdminUser = () => {
    setEmail('admin@ecotrack.app');
    setPassword('password123');
  };

  return (
    <div className="rounded-3xl border border-emerald-100 bg-white p-8 shadow-card">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-black text-[#172018]">Welcome Back</h2>
        <p className="mt-1 text-xs text-gray-500">Sign in to track your carbon and view rewards</p>
      </div>

      {/* Quick Demo Login Credentials Bar */}
      <div className="mb-6 rounded-2xl bg-emerald-50/70 border border-emerald-200/60 p-3.5">
        <p className="text-[11px] font-bold text-emerald-900 mb-2 uppercase tracking-wider flex items-center gap-1.5">
          <Sparkles size={13} className="text-emerald-700" />
          Quick Demo Accounts (1-Click Fill)
        </p>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={fillDemoUser}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-bold text-forest-800 border border-emerald-200 shadow-sm hover:bg-emerald-100/50 transition"
          >
            <span>🌱 Alex (Demo User)</span>
          </button>
          <button
            type="button"
            onClick={fillAdminUser}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-bold text-forest-800 border border-emerald-200 shadow-sm hover:bg-emerald-100/50 transition"
          >
            <Shield size={12} />
            <span>🛡️ Elena (Admin)</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-5 flex items-center gap-2 rounded-2xl bg-red-50 p-3.5 text-xs font-medium text-red-700 border border-red-200">
          <AlertCircle size={16} className="text-red-500 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">Email Address</label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-2xl border border-gray-200 bg-gray-50/50 py-3 pl-11 pr-4 text-sm text-[#172018] outline-none transition focus:border-forest-800 focus:bg-white focus:ring-2 focus:ring-emerald-100"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-600">Password</label>
            <Link to="/forgot-password" className="text-xs font-semibold text-emerald-700 hover:underline">
              Forgot?
            </Link>
          </div>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-2xl border border-gray-200 bg-gray-50/50 py-3 pl-11 pr-4 text-sm text-[#172018] outline-none transition focus:border-forest-800 focus:bg-white focus:ring-2 focus:ring-emerald-100"
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-1">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-forest-800 focus:ring-emerald-500 accent-forest-800 cursor-pointer"
            />
            <span className="text-xs font-medium text-gray-600">Remember my email</span>
          </label>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-forest-800 py-3.5 text-sm font-bold text-white shadow-lg shadow-forest-800/20 hover:bg-forest-900 transition hover:scale-[1.01] disabled:opacity-70"
        >
          {isSubmitting ? (
            <div className="h-5 w-5 rounded-full border-2 border-white border-t-transparent animate-spin" />
          ) : (
            <>
              <span>Sign In</span>
              <ArrowRight size={16} />
            </>
          )}
        </button>
      </form>

      <p className="mt-8 text-center text-xs text-gray-500">
        Don't have an account yet?{' '}
        <Link to="/register" className="font-bold text-forest-800 hover:underline">
          Create one free
        </Link>
      </p>
    </div>
  );
};

export default LoginPage;

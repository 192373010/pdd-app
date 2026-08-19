import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowRight, CheckCircle2, ArrowLeft } from 'lucide-react';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setIsSubmitted(true);
    }
  };

  return (
    <div className="rounded-3xl border border-emerald-100 bg-white p-8 shadow-card">
      <Link to="/login" className="inline-flex items-center gap-1 text-xs font-bold text-forest-800 hover:underline mb-6">
        <ArrowLeft size={14} />
        <span>Back to Login</span>
      </Link>

      <div className="text-center mb-6">
        <h2 className="text-2xl font-black text-[#172018]">Reset Password</h2>
        <p className="mt-1 text-xs text-gray-500">Enter your email and we'll send a password recovery link</p>
      </div>

      {isSubmitted ? (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 mb-3">
            <CheckCircle2 size={24} />
          </div>
          <h4 className="text-sm font-bold text-forest-900">Recovery Link Sent!</h4>
          <p className="mt-1 text-xs text-gray-600">
            If an account exists for <span className="font-semibold">{email}</span>, you will receive password reset instructions shortly.
          </p>
          <Link
            to="/login"
            className="mt-5 inline-block rounded-xl bg-forest-800 px-5 py-2.5 text-xs font-bold text-white shadow hover:bg-forest-900 transition"
          >
            Return to Sign In
          </Link>
        </div>
      ) : (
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

          <button
            type="submit"
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-forest-800 py-3.5 text-sm font-bold text-white shadow-lg shadow-forest-800/20 hover:bg-forest-900 transition"
          >
            <span>Send Recovery Email</span>
            <ArrowRight size={16} />
          </button>
        </form>
      )}
    </div>
  );
};

export default ForgotPasswordPage;

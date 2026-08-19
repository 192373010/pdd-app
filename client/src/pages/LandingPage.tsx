import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import {
  ArrowRight,
  Sparkles,
  Footprints,
  BarChart3,
  Target,
  Gift,
  Trophy,
  ShieldCheck,
  Zap,
  Globe2,
  TreeDeciduous,
  CheckCircle2,
  Leaf
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#F5F9F5]">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-32 px-6 sm:px-12 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1.5 text-xs font-bold text-forest-800 shadow-sm mb-6 animate-float">
            <Sparkles size={14} className="text-emerald-600" />
            <span>Introducing EcoTrack 2.0 — Carbon Tracking & Rewards</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-[#172018] leading-[1.15]">
            Track Your Carbon. <br />
            <span className="bg-gradient-to-r from-forest-800 via-emerald-600 to-emerald-500 bg-clip-text text-transparent">
              Change Your Impact.
            </span>
          </h1>

          <p className="mt-6 text-base sm:text-xl text-gray-600 leading-relaxed max-w-2xl mx-auto font-medium">
            EcoTrack helps you understand your carbon footprint, build sustainable habits, and earn Eco Points for verified greener choices.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/register"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-forest-800 px-8 py-4 text-base font-bold text-white shadow-xl shadow-forest-800/25 hover:bg-forest-900 transition-all hover:scale-105"
            >
              <span>Start Tracking</span>
              <ArrowRight size={18} />
            </Link>

            <a
              href="#how-it-works"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl border border-emerald-200 bg-white px-8 py-4 text-base font-bold text-forest-900 shadow-sm hover:bg-emerald-50 transition"
            >
              <span>Explore EcoTrack</span>
            </a>
          </div>
        </div>

        {/* Live Metrics Showcase Banner */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 p-6 rounded-3xl bg-white border border-emerald-100 shadow-card">
          <div className="text-center p-3">
            <p className="text-2xl sm:text-4xl font-extrabold text-forest-800">42.6 kg</p>
            <p className="text-xs sm:text-sm font-semibold text-gray-500 mt-1">Avg. Monthly Footprint</p>
          </div>
          <div className="text-center p-3 border-l border-gray-100">
            <p className="text-2xl sm:text-4xl font-extrabold text-emerald-600">12.8 kg ↓</p>
            <p className="text-xs sm:text-sm font-semibold text-gray-500 mt-1">Carbon Prevented</p>
          </div>
          <div className="text-center p-3 border-l border-gray-100">
            <p className="text-2xl sm:text-4xl font-extrabold text-amber-500">1,240</p>
            <p className="text-xs sm:text-sm font-semibold text-gray-500 mt-1">Points Earned</p>
          </div>
          <div className="text-center p-3 border-l border-gray-100">
            <p className="text-2xl sm:text-4xl font-extrabold text-forest-900">Green Guardian</p>
            <p className="text-xs sm:text-sm font-semibold text-gray-500 mt-1">User Level Status</p>
          </div>
        </div>
      </section>

      {/* The Core Product Loop: How EcoTrack Works */}
      <section id="how-it-works" className="py-20 px-6 sm:px-12 bg-white border-y border-emerald-100/70">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">The 5-Step Loop</span>
            <h2 className="mt-2 text-3xl sm:text-4xl font-black text-[#172018]">
              Track → Understand → Reduce → Earn → Reward
            </h2>
            <p className="mt-3 text-sm sm:text-base text-gray-500">
              A continuous positive reinforcement loop engineered to make sustainability simple and rewarding.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            {[
              { step: '01', title: 'Track', desc: 'Log transportation, electricity, meals, shopping, or recycling in seconds.', icon: Footprints },
              { step: '02', title: 'Understand', desc: 'Instant server-side calculations show your exact estimated kg CO₂e breakdown.', icon: BarChart3 },
              { step: '03', title: 'Reduce', desc: 'Discover personal AI insights & take greener choices like public transit or plant meals.', icon: Leaf },
              { step: '04', title: 'Earn', desc: 'Gain Eco Points for every kilogram of CO₂e saved and sustainable streak maintained.', icon: Zap },
              { step: '05', title: 'Reward', desc: 'Redeem points for real store discounts, tree planting donations, and eco vouchers.', icon: Gift }
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={idx} className="relative rounded-3xl border border-emerald-100/80 bg-[#F5F9F5] p-6 hover:shadow-card transition duration-300">
                  <div className="text-2xl font-black text-emerald-200 mb-2">{item.step}</div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-forest-800 shadow-sm mb-4 border border-emerald-100">
                    <Icon size={24} />
                  </div>
                  <h3 className="text-lg font-bold text-[#172018]">{item.title}</h3>
                  <p className="mt-2 text-xs sm:text-sm text-gray-600 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section id="features" className="py-24 px-6 sm:px-12 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">Platform Features</span>
          <h2 className="mt-2 text-3xl sm:text-4xl font-black text-[#172018]">
            Everything you need for sustainable living
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="rounded-3xl border border-emerald-100 bg-white p-8 shadow-card">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-forest-800 mb-6">
              <ShieldCheck size={28} />
            </div>
            <h3 className="text-xl font-bold text-[#172018]">Scientific Emission Factors</h3>
            <p className="mt-3 text-sm text-gray-600 leading-relaxed">
              Calculations powered by verified DEFRA, EPA, and IPCC 2024 emission models with full transparency on sources and methodology.
            </p>
          </div>

          <div className="rounded-3xl border border-emerald-100 bg-white p-8 shadow-card">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-forest-800 mb-6">
              <Target size={28} />
            </div>
            <h3 className="text-xl font-bold text-[#172018]">Actionable Challenges</h3>
            <p className="mt-3 text-sm text-gray-600 leading-relaxed">
              Join weekly eco challenges like 20km cycling or 5 plant-based meals to level up your eco rank and unlock bonus points.
            </p>
          </div>

          <div className="rounded-3xl border border-emerald-100 bg-white p-8 shadow-card">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-forest-800 mb-6">
              <Trophy size={28} />
            </div>
            <h3 className="text-xl font-bold text-[#172018]">Community Leaderboard</h3>
            <p className="mt-3 text-sm text-gray-600 leading-relaxed">
              Compete with friends and eco champions worldwide. Earn badges from "Seed" to "Planet Protector".
            </p>
          </div>
        </div>
      </section>

      {/* Rewards Preview */}
      <section id="rewards" className="py-20 px-6 sm:px-12 bg-white border-y border-emerald-100">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">Eco Marketplace</span>
              <h2 className="mt-2 text-3xl font-black text-[#172018]">Redeem for Real-World Impact</h2>
            </div>
            <Link to="/register" className="mt-4 md:mt-0 text-sm font-bold text-forest-800 hover:underline inline-flex items-center gap-1">
              <span>View all available rewards</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { title: '₹250 Sustainable Voucher', pts: 500, img: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&q=80', cat: 'Voucher' },
              { title: 'Plant 1 Native Tree', pts: 300, img: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=500&q=80', cat: 'Donation' },
              { title: 'Stainless Eco Bottle (20% off)', pts: 400, img: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500&q=80', cat: 'Product' },
              { title: 'Ocean Plastic Cleanup (5kg)', pts: 450, img: 'https://images.unsplash.com/photo-1618477247222-acbdb0e159b3?w=500&q=80', cat: 'Donation' }
            ].map((r, i) => (
              <div key={i} className="group overflow-hidden rounded-3xl border border-emerald-100 bg-[#F5F9F5] shadow-sm hover:shadow-card transition">
                <div className="h-44 overflow-hidden">
                  <img src={r.img} alt={r.title} className="h-full w-full object-cover group-hover:scale-105 transition duration-300" />
                </div>
                <div className="p-5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">{r.cat}</span>
                  <h4 className="mt-2 text-sm font-bold text-[#172018]">{r.title}</h4>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-xs font-extrabold text-forest-800">{r.pts} Eco Points</span>
                    <Link to="/register" className="text-xs font-bold text-emerald-700 hover:text-emerald-900">Redeem →</Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6 sm:px-12 max-w-5xl mx-auto text-center">
        <div className="rounded-3xl bg-gradient-to-br from-forest-800 via-forest-900 to-emerald-950 p-12 text-white shadow-2xl relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
              Ready to reduce your footprint?
            </h2>
            <p className="mt-4 text-base sm:text-lg text-emerald-100/90 max-w-xl mx-auto">
              Join thousands of eco champions tracking their impact and redeeming rewards today.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-400 px-8 py-4 text-base font-bold text-forest-950 shadow-lg hover:bg-emerald-300 transition hover:scale-105"
              >
                <span>Create Free Account</span>
                <ArrowRight size={18} />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-8 py-4 text-base font-bold text-white hover:bg-white/20 transition backdrop-blur-sm"
              >
                <span>Demo Sign In</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Modern Footer */}
      <footer className="border-t border-emerald-100 bg-white py-12 px-6 sm:px-12">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-800 text-white">
              <Leaf size={20} />
            </div>
            <span className="text-lg font-black text-[#172018]">
              Eco<span className="text-emerald-600">Track</span>
            </span>
          </div>

          <p className="text-xs text-gray-500">
            © 2026 EcoTrack Platform. All calculations represent estimated CO₂e based on standard lifecycle factors.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;

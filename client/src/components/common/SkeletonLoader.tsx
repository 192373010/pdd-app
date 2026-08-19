import React from 'react';

export const SkeletonLoader: React.FC<{ type?: 'card' | 'table' | 'chart' | 'text' }> = ({ type = 'card' }) => {
  if (type === 'chart') {
    return (
      <div className="rounded-3xl border border-emerald-100/60 bg-white p-6 shadow-soft animate-pulse">
        <div className="h-6 w-48 rounded-lg bg-emerald-100/60 mb-6"></div>
        <div className="h-64 w-full rounded-2xl bg-emerald-50/70"></div>
      </div>
    );
  }

  if (type === 'table') {
    return (
      <div className="rounded-3xl border border-emerald-100/60 bg-white p-6 shadow-soft animate-pulse space-y-4">
        <div className="h-6 w-36 rounded-lg bg-emerald-100/60"></div>
        {[...Array(4)].map((_, i) => (
          <div key={i} className="flex items-center justify-between border-b border-gray-50 py-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-emerald-100/70"></div>
              <div className="space-y-1.5">
                <div className="h-4 w-32 rounded bg-emerald-100/50"></div>
                <div className="h-3 w-20 rounded bg-gray-100"></div>
              </div>
            </div>
            <div className="h-4 w-16 rounded bg-emerald-100/60"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-emerald-100/60 bg-white p-5 shadow-soft animate-pulse">
      <div className="flex justify-between items-start">
        <div className="space-y-2">
          <div className="h-3.5 w-24 rounded bg-emerald-100/60"></div>
          <div className="h-8 w-36 rounded-lg bg-emerald-100/70"></div>
          <div className="h-3 w-20 rounded bg-gray-100"></div>
        </div>
        <div className="h-12 w-12 rounded-xl bg-emerald-100/70"></div>
      </div>
    </div>
  );
};

export default SkeletonLoader;

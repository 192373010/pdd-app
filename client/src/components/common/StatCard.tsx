import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: string;
    isPositive?: boolean; // Positive in carbon context or points context
    label: string;
  };
  variant?: 'default' | 'emerald' | 'forest' | 'accent';
  progress?: number;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  variant = 'default',
  progress
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'forest':
        return 'bg-gradient-to-br from-forest-800 to-forest-900 text-white border-forest-700 shadow-card';
      case 'emerald':
        return 'bg-gradient-to-br from-emerald-600 to-emerald-700 text-white border-emerald-500 shadow-card';
      case 'accent':
        return 'bg-white border-emerald-100 shadow-card text-[#172018]';
      default:
        return 'bg-white border-emerald-100 shadow-card text-[#172018]';
    }
  };

  const isDark = variant === 'forest' || variant === 'emerald';

  return (
    <div className={`relative overflow-hidden rounded-2xl border p-5 transition-all duration-300 hover:shadow-lg ${getVariantStyles()}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className={`text-xs font-semibold uppercase tracking-wider ${isDark ? 'text-emerald-100/80' : 'text-gray-500'}`}>
            {title}
          </p>
          <h3 className={`mt-2 text-2xl md:text-3xl font-extrabold tracking-tight ${isDark ? 'text-white' : 'text-[#172018]'}`}>
            {value}
          </h3>
          {subtitle && (
            <p className={`mt-1 text-xs ${isDark ? 'text-emerald-100/70' : 'text-gray-500'}`}>
              {subtitle}
            </p>
          )}
        </div>

        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${isDark ? 'bg-white/10 backdrop-blur-sm text-white' : 'bg-emerald-50 text-emerald-600 border border-emerald-100'}`}>
          <Icon size={24} />
        </div>
      </div>

      {progress !== undefined && (
        <div className="mt-4">
          <div className="flex items-center justify-between text-xs font-medium mb-1.5">
            <span className={isDark ? 'text-emerald-100' : 'text-gray-600'}>Level Progress</span>
            <span className={isDark ? 'text-white font-bold' : 'text-emerald-700 font-bold'}>{progress}%</span>
          </div>
          <div className={`h-2 w-full overflow-hidden rounded-full ${isDark ? 'bg-white/20' : 'bg-emerald-100'}`}>
            <div
              className={`h-full rounded-full transition-all duration-500 ${isDark ? 'bg-emerald-300' : 'bg-emerald-600'}`}
              style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
            />
          </div>
        </div>
      )}

      {trend && (
        <div className="mt-4 flex items-center gap-1.5 text-xs">
          <span className={`inline-flex items-center font-bold ${trend.isPositive ? 'text-emerald-500' : 'text-amber-500'}`}>
            {trend.value}
          </span>
          <span className={isDark ? 'text-emerald-100/70' : 'text-gray-500'}>
            {trend.label}
          </span>
        </div>
      )}
    </div>
  );
};

export default StatCard;

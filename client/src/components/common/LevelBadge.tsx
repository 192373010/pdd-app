import React from 'react';
import { Sprout, Award, Shield, Sparkles, Globe, Compass } from 'lucide-react';

interface LevelBadgeProps {
  level: string;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

export const LevelBadge: React.FC<LevelBadgeProps> = ({ level, size = 'md', showIcon = true }) => {
  const getBadgeConfig = (lvl: string) => {
    switch (lvl) {
      case 'Planet Protector':
        return { bg: 'bg-emerald-900 text-emerald-100 border-emerald-700', icon: Globe };
      case 'Earth Champion':
        return { bg: 'bg-emerald-700 text-emerald-50 border-emerald-600', icon: Award };
      case 'Green Guardian':
        return { bg: 'bg-forest-800 text-emerald-100 border-forest-700', icon: Shield };
      case 'Eco Explorer':
        return { bg: 'bg-emerald-600 text-white border-emerald-500', icon: Compass };
      case 'Sprout':
        return { bg: 'bg-emerald-500 text-white border-emerald-400', icon: Sprout };
      case 'Seed':
      default:
        return { bg: 'bg-lime-600 text-white border-lime-500', icon: Sparkles };
    }
  };

  const config = getBadgeConfig(level);
  const Icon = config.icon;

  const sizeClasses = {
    sm: 'text-xs px-2.5 py-0.5 gap-1',
    md: 'text-xs font-semibold px-3 py-1 gap-1.5',
    lg: 'text-sm font-bold px-4 py-1.5 gap-2 shadow-sm'
  }[size];

  const iconSizes = {
    sm: 12,
    md: 14,
    lg: 16
  }[size];

  return (
    <span className={`inline-flex items-center rounded-full border ${config.bg} ${sizeClasses}`}>
      {showIcon && <Icon size={iconSizes} />}
      <span>{level}</span>
    </span>
  );
};

export default LevelBadge;

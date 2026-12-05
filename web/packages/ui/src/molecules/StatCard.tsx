import React from 'react';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { Card } from '../atoms/Card';
import { cn } from '../utils/formatters';

export interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: { value: string; positive?: boolean };
  subtitle?: string;
  accent?: 'cyan' | 'emerald' | 'amber' | 'slate';
}

const accentBg = {
  cyan: 'bg-cyan-50 text-cyan-700',
  emerald: 'bg-emerald-50 text-emerald-700',
  amber: 'bg-amber-50 text-amber-700',
  slate: 'bg-slate-100 text-slate-700',
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  icon,
  trend,
  subtitle,
  accent = 'cyan',
}) => (
  <Card className="flex flex-col justify-between gap-3">
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
        <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900">{value}</p>
      </div>
      <div className={cn('flex h-11 w-11 items-center justify-center rounded-xl shrink-0', accentBg[accent])}>
        {icon}
      </div>
    </div>
    {(trend || subtitle) && (
      <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100 text-xs">
        {trend && (
          <span
            className={cn(
              'inline-flex items-center gap-1 font-semibold',
              trend.positive !== false ? 'text-emerald-700' : 'text-red-600',
            )}
          >
            {trend.positive !== false ? (
              <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <TrendingDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {trend.value}
          </span>
        )}
        {subtitle && <span className="text-slate-500 truncate">{subtitle}</span>}
      </div>
    )}
  </Card>
);

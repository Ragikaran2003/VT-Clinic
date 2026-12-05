import React from 'react';
import { cn } from '../utils/formatters';

export interface TabItem {
  id: string;
  label: string;
  count?: number;
}

export interface TabsProps {
  items: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
  className?: string;
}

export const Tabs: React.FC<TabsProps> = ({ items, activeId, onChange, className }) => (
  <div role="tablist" className={cn('inline-flex items-center gap-1 rounded-xl bg-slate-100 p-1', className)}>
    {items.map((item) => {
      const active = item.id === activeId;
      return (
        <button
          key={item.id}
          role="tab"
          type="button"
          aria-selected={active}
          onClick={() => onChange(item.id)}
          className={cn(
            'inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap',
            active ? 'bg-white text-cyan-800 shadow-sm' : 'text-slate-600 hover:text-slate-900',
          )}
        >
          <span>{item.label}</span>
          {typeof item.count === 'number' && (
            <span
              className={cn(
                'rounded-full px-1.5 py-0.5 text-[11px] font-bold',
                active ? 'bg-cyan-50 text-cyan-800' : 'bg-slate-200/80 text-slate-600',
              )}
            >
              {item.count}
            </span>
          )}
        </button>
      );
    })}
  </div>
);

export interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-12 text-center">
    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-700 mb-3">
      {icon}
    </div>
    <h3 className="text-sm font-bold text-slate-900">{title}</h3>
    <p className="mt-1 max-w-sm text-xs text-slate-500">{description}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export const InfoRow: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div className="flex items-center justify-between gap-4 py-2 text-sm border-b border-slate-100 last:border-none">
    <span className="text-slate-500 font-medium">{label}</span>
    <span className="text-slate-900 font-semibold text-right">{value}</span>
  </div>
);

import React from 'react';
import { HeartPulse } from 'lucide-react';
import { Badge } from '../atoms/Badge';
import { cn } from '../utils/formatters';

export interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  badge?: number;
}

export interface SidebarProps {
  portalLabel: string;
  subtitle: string;
  navItems: NavItem[];
  activeId: string;
  onSelect: (id: string) => void;
  footer?: React.ReactNode;
}

export const Sidebar: React.FC<SidebarProps> = ({
  portalLabel,
  subtitle,
  navItems,
  activeId,
  onSelect,
  footer,
}) => (
  <aside className="hidden lg:flex lg:flex-col w-68 shrink-0 border-r border-slate-200 bg-white">
    <div className="flex items-center gap-3 px-5 py-5 border-b border-slate-100">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-700 text-white shadow-sm shrink-0">
        <HeartPulse className="h-5 w-5" aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-base font-extrabold tracking-tight text-slate-900">VT Clinic</span>
          <Badge tone="primary">{portalLabel}</Badge>
        </div>
        <p className="text-[11px] font-medium text-slate-500 truncate">{subtitle}</p>
      </div>
    </div>

    <nav aria-label="Primary navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
      {navItems.map((item) => {
        const active = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item.id)}
            className={cn(
              'w-full flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all cursor-pointer',
              active
                ? 'bg-cyan-50 text-cyan-800 shadow-[inset_3px_0_0_#0e7490]'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
            )}
          >
            <span className="flex items-center gap-3 min-w-0">
              <span className={cn(active ? 'text-cyan-700' : 'text-slate-400')}>{item.icon}</span>
              <span className="truncate">{item.label}</span>
            </span>
            {typeof item.badge === 'number' && item.badge > 0 && (
              <span className="rounded-full bg-cyan-700 px-2 py-0.5 text-[11px] font-bold text-white">
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </nav>

    {footer && <div className="border-t border-slate-100 p-4">{footer}</div>}
  </aside>
);

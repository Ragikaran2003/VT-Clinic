import React from 'react';
import { Bell, Menu } from 'lucide-react';
import { Avatar } from '../atoms/Avatar';
import { type VtLocale } from '../i18n/translations';
import { LanguageSwitcher } from '../molecules/LanguageSwitcher';

export interface TopbarProps {
  title: string;
  subtitle?: string;
  locale: VtLocale;
  onLocaleChange: (locale: VtLocale) => void;
  userName: string;
  userRole: string;
  unreadCount?: number;
  actions?: React.ReactNode;
  onMobileMenuClick?: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({
  title,
  subtitle,
  locale,
  onLocaleChange,
  userName,
  userRole,
  unreadCount = 0,
  actions,
  onMobileMenuClick,
}) => (
  <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200 bg-white/90 backdrop-blur-md px-5 py-3.5">
    <div className="flex items-center gap-3 min-w-0">
      {onMobileMenuClick && (
        <button
          type="button"
          onClick={onMobileMenuClick}
          aria-label="Open menu"
          className="lg:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100 cursor-pointer"
        >
          <Menu className="h-5 w-5" />
        </button>
      )}
      <div className="min-w-0">
        <h1 className="text-lg font-bold tracking-tight text-slate-900 truncate">{title}</h1>
        {subtitle && <p className="text-xs text-slate-500 truncate">{subtitle}</p>}
      </div>
    </div>

    <div className="flex items-center gap-3 shrink-0">
      {actions}
      <LanguageSwitcher locale={locale} onChange={onLocaleChange} />
      <button
        type="button"
        aria-label="Notifications"
        className="relative rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 cursor-pointer"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
            {unreadCount}
          </span>
        )}
      </button>
      <div className="hidden sm:flex items-center gap-2.5 pl-2 border-l border-slate-200">
        <Avatar name={userName} size="sm" />
        <div className="leading-tight">
          <p className="text-xs font-bold text-slate-900">{userName}</p>
          <p className="text-[11px] text-slate-500">{userRole}</p>
        </div>
      </div>
    </div>
  </header>
);

import React, { useState } from 'react';
import { type VtLocale } from '../i18n/translations';
import { Sidebar, type NavItem } from '../organisms/Sidebar';
import { Topbar } from '../organisms/Topbar';

export interface DashboardLayoutProps {
  portalLabel: string;
  brandSubtitle: string;
  navItems: NavItem[];
  activeNavId: string;
  onSelectNav: (id: string) => void;
  pageTitle: string;
  pageSubtitle?: string;
  locale: VtLocale;
  onLocaleChange: (locale: VtLocale) => void;
  userName: string;
  userRole: string;
  unreadCount?: number;
  topbarActions?: React.ReactNode;
  sidebarFooter?: React.ReactNode;
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  portalLabel,
  brandSubtitle,
  navItems,
  activeNavId,
  onSelectNav,
  pageTitle,
  pageSubtitle,
  locale,
  onLocaleChange,
  userName,
  userRole,
  unreadCount,
  topbarActions,
  sidebarFooter,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <Sidebar
        portalLabel={portalLabel}
        subtitle={brandSubtitle}
        navItems={navItems}
        activeId={activeNavId}
        onSelect={onSelectNav}
        footer={sidebarFooter}
      />

      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden bg-slate-900/40 backdrop-blur-xs"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="h-full w-68 bg-white shadow-xl p-4 space-y-2"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-sm font-extrabold text-cyan-800 px-2 pb-2 border-b border-slate-100">
              VT Clinic • {portalLabel}
            </p>
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectNav(item.id);
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-cyan-50 hover:text-cyan-800 cursor-pointer"
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <Topbar
          title={pageTitle}
          subtitle={pageSubtitle}
          locale={locale}
          onLocaleChange={onLocaleChange}
          userName={userName}
          userRole={userRole}
          unreadCount={unreadCount}
          actions={topbarActions}
          onMobileMenuClick={() => setMobileMenuOpen(true)}
        />
        <main className="flex-1 p-5 sm:p-6 max-w-[1440px] w-full mx-auto space-y-6">
          {children}
        </main>
      </div>
    </div>
  );
};

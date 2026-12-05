import React from 'react';
import { Globe } from 'lucide-react';
import { VT_LOCALES, type VtLocale } from '../i18n/translations';
import { cn } from '../utils/formatters';

export interface LanguageSwitcherProps {
  locale: VtLocale;
  onChange: (locale: VtLocale) => void;
  className?: string;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ locale, onChange, className }) => (
  <div className={cn('inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1', className)}>
    <Globe className="h-4 w-4 text-cyan-700 shrink-0" aria-hidden="true" />
    <select
      aria-label="Select language"
      value={locale}
      onChange={(e) => onChange(e.target.value as VtLocale)}
      className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
    >
      {VT_LOCALES.map((item) => (
        <option key={item.code} value={item.code}>
          {item.nativeLabel}
        </option>
      ))}
    </select>
  </div>
);

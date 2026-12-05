import React from 'react';
import { cn } from '../utils/formatters';

export interface SelectOption {
  label: string;
  value: string;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  options: SelectOption[];
  hasError?: boolean;
}

export const Select: React.FC<SelectProps> = ({ options, hasError, className, ...props }) => (
  <select
    className={cn(
      'h-10 w-full rounded-xl border bg-white px-3 text-sm text-slate-900 cursor-pointer',
      'transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-600/25 focus:border-cyan-600',
      hasError ? 'border-red-500' : 'border-slate-300',
      className,
    )}
    {...props}
  >
    {options.map((opt) => (
      <option key={opt.value} value={opt.value}>
        {opt.label}
      </option>
    ))}
  </select>
);

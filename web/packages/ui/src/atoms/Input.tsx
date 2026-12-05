import React from 'react';
import { cn } from '../utils/formatters';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
  leftIcon?: React.ReactNode;
  rightElement?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ hasError, leftIcon, rightElement, className, ...props }, ref) => (
    <div className="relative flex items-center w-full">
      {leftIcon && (
        <span className="pointer-events-none absolute left-3 text-slate-400" aria-hidden="true">
          {leftIcon}
        </span>
      )}
      <input
        ref={ref}
        className={cn(
          'w-full h-10 rounded-xl border bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400',
          'transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-cyan-600/25 focus:border-cyan-600',
          'disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed',
          hasError ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : 'border-slate-300',
          leftIcon ? 'pl-10' : '',
          rightElement ? 'pr-10' : '',
          className,
        )}
        {...props}
      />
      {rightElement && <div className="absolute right-2.5 flex items-center">{rightElement}</div>}
    </div>
  ),
);
Input.displayName = 'Input';

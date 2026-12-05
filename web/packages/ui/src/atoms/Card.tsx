import React from 'react';
import { cn } from '../utils/formatters';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: 'none' | 'sm' | 'md' | 'lg';
  interactive?: boolean;
}

const paddings = {
  none: '',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6',
};

export const Card: React.FC<CardProps> = ({
  padding = 'md',
  interactive = false,
  className,
  children,
  ...props
}) => (
  <div
    className={cn(
      'rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]',
      interactive && 'transition-all duration-150 hover:border-cyan-300 hover:shadow-md cursor-pointer',
      paddings[padding],
      className,
    )}
    {...props}
  >
    {children}
  </div>
);

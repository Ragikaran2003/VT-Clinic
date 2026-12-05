import React from 'react';
import { cn } from '../utils/formatters';

export interface FormFieldProps {
  label: string;
  htmlFor?: string;
  required?: boolean;
  helperText?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  htmlFor,
  required,
  helperText,
  error,
  children,
  className,
}) => (
  <div className={cn('space-y-1.5', className)}>
    <label htmlFor={htmlFor} className="block text-sm font-semibold text-slate-800">
      {label}
      {required && <span className="ml-1 text-red-600">*</span>}
    </label>
    {children}
    {error ? (
      <p role="alert" className="text-xs font-medium text-red-600">
        {error}
      </p>
    ) : helperText ? (
      <p className="text-xs text-slate-500">{helperText}</p>
    ) : null}
  </div>
);

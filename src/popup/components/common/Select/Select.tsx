/**
 * TTags - Select Component
 * Dropdown select with label and validation
 */

import React, { forwardRef, useId } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@shared/utils';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  label?: string;
  helperText?: string;
  error?: string;
  options: SelectOption[];
  placeholder?: string;
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}

const sizeStyles = {
  sm: 'px-2.5 py-1.5 text-xs pr-8',
  md: 'px-3 py-2 text-sm pr-10',
  lg: 'px-4 py-2.5 text-base pr-12',
};

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      label,
      helperText,
      error,
      options,
      placeholder,
      size = 'md',
      fullWidth = true,
      className,
      id: providedId,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const id = providedId || generatedId;
    const hasError = Boolean(error);

    return (
      <div className={cn('flex flex-col', fullWidth && 'w-full')}>
        {label && (
          <label
            htmlFor={id}
            className="block text-xs font-medium text-neutral-600 dark:text-dark-muted mb-1.5"
          >
            {label}
          </label>
        )}

        <div className="relative">
          <select
            ref={ref}
            id={id}
            className={cn(
              // Base styles
              'w-full rounded-md border bg-white appearance-none cursor-pointer',
              'text-neutral-900',
              'transition-colors duration-150',
              'focus:outline-none focus:ring-1',
              // Dark mode
              'dark:bg-dark-card dark:text-dark-text',
              // Size
              sizeStyles[size],
              // Error state
              hasError
                ? 'border-error-500 focus:border-error-500 focus:ring-error-500'
                : 'border-neutral-300 dark:border-dark-border focus:border-primary-500 focus:ring-primary-500',
              // Disabled
              'disabled:bg-neutral-100 disabled:cursor-not-allowed dark:disabled:bg-dark-border',
              className
            )}
            aria-invalid={hasError}
            aria-describedby={hasError ? `${id}-error` : helperText ? `${id}-helper` : undefined}
            {...props}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options.map((option) => (
              <option key={option.value} value={option.value} disabled={option.disabled}>
                {option.label}
              </option>
            ))}
          </select>

          <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-neutral-400 dark:text-dark-muted">
            <ChevronDown className="w-4 h-4" />
          </div>
        </div>

        {(error || helperText) && (
          <p
            id={hasError ? `${id}-error` : `${id}-helper`}
            className={cn(
              'mt-1.5 text-xs',
              hasError ? 'text-error-500' : 'text-neutral-500 dark:text-dark-muted'
            )}
          >
            {error || helperText}
          </p>
        )}
      </div>
    );
  }
);

Select.displayName = 'Select';

/**
 * TTags - Input Component
 * Reusable text input with label and validation
 */

import React, { forwardRef, useId } from 'react';
import { AlertCircle } from 'lucide-react';
import { cn } from '@shared/utils';

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  helperText?: string;
  error?: string;
  size?: 'sm' | 'md' | 'lg';
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

const sizeStyles = {
  sm: 'px-2.5 py-1.5 text-xs',
  md: 'px-3 py-2 text-sm',
  lg: 'px-4 py-2.5 text-base',
};

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      helperText,
      error,
      size = 'md',
      leftIcon,
      rightIcon,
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
          {leftIcon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 dark:text-dark-muted">
              {leftIcon}
            </div>
          )}

          <input
            ref={ref}
            id={id}
            className={cn(
              // Base styles
              'w-full rounded-md border bg-white',
              'text-neutral-900 placeholder:text-neutral-400',
              'transition-colors duration-150',
              'focus:outline-none focus:ring-1',
              // Dark mode
              'dark:bg-dark-card dark:text-dark-text dark:placeholder:text-dark-muted',
              // Size
              sizeStyles[size],
              // Icons padding
              leftIcon ? 'pl-10' : '',
              rightIcon ? 'pr-10' : '',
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
          />

          {rightIcon && !hasError && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 dark:text-dark-muted">
              {rightIcon}
            </div>
          )}

          {hasError && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-error-500">
              <AlertCircle className="w-4 h-4" />
            </div>
          )}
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

Input.displayName = 'Input';

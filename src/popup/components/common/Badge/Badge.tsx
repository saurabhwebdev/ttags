/**
 * TTags - Badge Component
 * Small labels for status and counts
 */

import React from 'react';
import { cn } from '@shared/utils';

export type BadgeVariant = 'default' | 'primary' | 'success' | 'warning' | 'error' | 'info';
export type BadgeSize = 'sm' | 'md';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  size?: BadgeSize;
  dot?: boolean;
  removable?: boolean;
  onRemove?: () => void;
  className?: string;
}

const variantStyles: Record<BadgeVariant, string> = {
  default: `
    bg-neutral-100 text-neutral-700
    dark:bg-dark-border dark:text-dark-text
  `,
  primary: `
    bg-primary-100 text-primary-700
    dark:bg-primary-900/30 dark:text-primary-400
  `,
  success: `
    bg-success-100 text-success-700
    dark:bg-success-900/30 dark:text-success-400
  `,
  warning: `
    bg-warning-100 text-warning-700
    dark:bg-warning-900/30 dark:text-warning-400
  `,
  error: `
    bg-error-100 text-error-700
    dark:bg-error-900/30 dark:text-error-400
  `,
  info: `
    bg-secondary-100 text-secondary-700
    dark:bg-secondary-900/30 dark:text-secondary-400
  `,
};

const dotColors: Record<BadgeVariant, string> = {
  default: 'bg-neutral-500',
  primary: 'bg-primary-500',
  success: 'bg-success-500',
  warning: 'bg-warning-500',
  error: 'bg-error-500',
  info: 'bg-secondary-500',
};

const sizeStyles = {
  sm: 'px-1.5 py-0.5 text-2xs',
  md: 'px-2 py-0.5 text-xs',
};

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  size = 'md',
  dot = false,
  removable = false,
  onRemove,
  className,
}) => {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 font-medium rounded-full',
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
    >
      {dot && (
        <span className={cn('w-1.5 h-1.5 rounded-full', dotColors[variant])} />
      )}
      {children}
      {removable && (
        <button
          type="button"
          onClick={onRemove}
          className={cn(
            'ml-0.5 -mr-0.5 p-0.5 rounded-full',
            'hover:bg-black/10 dark:hover:bg-white/10',
            'focus:outline-none focus:ring-1 focus:ring-current'
          )}
        >
          <svg
            className="w-3 h-3"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </span>
  );
};

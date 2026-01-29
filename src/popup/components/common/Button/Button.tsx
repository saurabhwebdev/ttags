/**
 * TTags - Button Component
 * Reusable button with multiple variants
 */

import React, { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@shared/utils';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  loadingText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary: `
    bg-primary-500 text-white
    hover:bg-primary-600 active:bg-primary-700
    focus:ring-2 focus:ring-primary-500 focus:ring-offset-2
    dark:bg-primary-600 dark:hover:bg-primary-500
  `,
  secondary: `
    bg-neutral-100 text-neutral-700
    border border-neutral-300
    hover:bg-neutral-200 active:bg-neutral-300
    dark:bg-dark-card dark:text-dark-text dark:border-dark-border
    dark:hover:bg-dark-border
  `,
  ghost: `
    text-neutral-600
    hover:bg-neutral-100 active:bg-neutral-200
    dark:text-dark-text dark:hover:bg-dark-card
  `,
  danger: `
    bg-error-500 text-white
    hover:bg-error-600 active:bg-error-700
    focus:ring-2 focus:ring-error-500 focus:ring-offset-2
  `,
  success: `
    bg-success-500 text-white
    hover:bg-success-600 active:bg-success-700
    focus:ring-2 focus:ring-success-500 focus:ring-offset-2
  `,
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs gap-1.5',
  md: 'px-4 py-2 text-sm gap-2',
  lg: 'px-5 py-2.5 text-base gap-2',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      isLoading = false,
      loadingText,
      leftIcon,
      rightIcon,
      fullWidth = false,
      disabled,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || isLoading;

    return (
      <button
        ref={ref}
        disabled={isDisabled}
        className={cn(
          // Base styles
          'inline-flex items-center justify-center font-medium rounded-md',
          'transition-all duration-150',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          // Variant styles
          variantStyles[variant],
          // Size styles
          sizeStyles[size],
          // Full width
          fullWidth && 'w-full',
          className
        )}
        {...props}
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            {loadingText && <span>{loadingText}</span>}
          </>
        ) : (
          <>
            {leftIcon && <span className="flex-shrink-0">{leftIcon}</span>}
            {children}
            {rightIcon && <span className="flex-shrink-0">{rightIcon}</span>}
          </>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';

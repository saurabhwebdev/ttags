/**
 * TTags - Checkbox Component
 * Checkbox with label and indeterminate state
 */

import React, { forwardRef, useId, useEffect, useRef } from 'react';
import { Check, Minus } from 'lucide-react';
import { cn } from '@shared/utils';

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  label?: string;
  description?: string;
  indeterminate?: boolean;
  size?: 'sm' | 'md';
}

const sizeStyles = {
  sm: {
    box: 'w-4 h-4',
    icon: 'w-3 h-3',
    label: 'text-xs',
    description: 'text-2xs',
  },
  md: {
    box: 'w-5 h-5',
    icon: 'w-3.5 h-3.5',
    label: 'text-sm',
    description: 'text-xs',
  },
};

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  (
    {
      label,
      description,
      indeterminate = false,
      size = 'md',
      className,
      id: providedId,
      checked,
      disabled,
      ...props
    },
    forwardedRef
  ) => {
    const generatedId = useId();
    const id = providedId || generatedId;
    const internalRef = useRef<HTMLInputElement>(null);
    const styles = sizeStyles[size];

    // Handle forwarded ref
    const ref = (forwardedRef as React.RefObject<HTMLInputElement>) || internalRef;

    // Set indeterminate property
    useEffect(() => {
      if (ref.current) {
        ref.current.indeterminate = indeterminate;
      }
    }, [indeterminate, ref]);

    return (
      <label
        htmlFor={id}
        className={cn(
          'inline-flex items-start gap-2 cursor-pointer',
          disabled && 'cursor-not-allowed opacity-50',
          className
        )}
      >
        <div className="relative flex-shrink-0 mt-0.5">
          <input
            ref={ref}
            type="checkbox"
            id={id}
            checked={checked}
            disabled={disabled}
            className="sr-only peer"
            {...props}
          />
          <div
            className={cn(
              // Base styles
              'rounded border-2 transition-all duration-150',
              styles.box,
              // Unchecked
              'border-neutral-300 bg-white',
              'dark:border-dark-border dark:bg-dark-card',
              // Checked/Indeterminate
              'peer-checked:border-primary-500 peer-checked:bg-primary-500',
              'peer-indeterminate:border-primary-500 peer-indeterminate:bg-primary-500',
              // Focus
              'peer-focus-visible:ring-2 peer-focus-visible:ring-primary-500 peer-focus-visible:ring-offset-2',
              // Disabled
              'peer-disabled:bg-neutral-100 dark:peer-disabled:bg-dark-border'
            )}
          />
          {/* Check icon */}
          <div
            className={cn(
              'absolute inset-0 flex items-center justify-center text-white',
              'opacity-0 transition-opacity duration-150',
              'peer-checked:opacity-100'
            )}
          >
            <Check className={styles.icon} strokeWidth={3} />
          </div>
          {/* Indeterminate icon */}
          <div
            className={cn(
              'absolute inset-0 flex items-center justify-center text-white',
              'opacity-0 transition-opacity duration-150',
              indeterminate && !checked && 'opacity-100'
            )}
          >
            <Minus className={styles.icon} strokeWidth={3} />
          </div>
        </div>

        {(label || description) && (
          <div className="flex flex-col">
            {label && (
              <span
                className={cn(
                  'font-medium text-neutral-700 dark:text-dark-text',
                  styles.label
                )}
              >
                {label}
              </span>
            )}
            {description && (
              <span
                className={cn(
                  'text-neutral-500 dark:text-dark-muted',
                  styles.description
                )}
              >
                {description}
              </span>
            )}
          </div>
        )}
      </label>
    );
  }
);

Checkbox.displayName = 'Checkbox';

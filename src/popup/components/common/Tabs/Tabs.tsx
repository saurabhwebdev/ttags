/**
 * TTags - Tabs Component
 * Navigation tabs with icons and badges
 */

import React from 'react';
import { cn } from '@shared/utils';

export interface Tab {
  id: string;
  label: string;
  icon?: React.ReactNode;
  badge?: number | string;
  disabled?: boolean;
}

export interface TabsProps {
  tabs: Tab[];
  activeTab: string;
  onChange: (tabId: string) => void;
  variant?: 'default' | 'pills' | 'underline';
  size?: 'sm' | 'md';
  fullWidth?: boolean;
  className?: string;
}

const variantStyles = {
  default: {
    container: 'bg-neutral-100 dark:bg-dark-card p-1 rounded-lg',
    tab: 'rounded-md',
    active: 'bg-white dark:bg-dark-bg shadow-sm',
    inactive: 'hover:bg-neutral-200/50 dark:hover:bg-dark-border/50',
  },
  pills: {
    container: 'gap-1',
    tab: 'rounded-full',
    active: 'bg-primary-500 text-white',
    inactive: 'hover:bg-neutral-100 dark:hover:bg-dark-card',
  },
  underline: {
    container: 'border-b border-neutral-200 dark:border-dark-border',
    tab: 'border-b-2 -mb-px rounded-none',
    active: 'border-primary-500 text-primary-600 dark:text-primary-400',
    inactive: 'border-transparent hover:border-neutral-300 dark:hover:border-dark-border',
  },
};

const sizeStyles = {
  sm: 'px-2.5 py-1.5 text-xs gap-1.5',
  md: 'px-3 py-2 text-sm gap-2',
};

export const Tabs: React.FC<TabsProps> = ({
  tabs,
  activeTab,
  onChange,
  variant = 'default',
  size = 'md',
  fullWidth = false,
  className,
}) => {
  const styles = variantStyles[variant];

  return (
    <div
      className={cn(
        'flex',
        styles.container,
        fullWidth && 'w-full',
        className
      )}
      role="tablist"
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;

        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            aria-controls={`tabpanel-${tab.id}`}
            disabled={tab.disabled}
            onClick={() => !tab.disabled && onChange(tab.id)}
            className={cn(
              // Base styles
              'inline-flex items-center justify-center font-medium',
              'transition-all duration-150',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              // Size
              sizeStyles[size],
              // Full width
              fullWidth && 'flex-1',
              // Tab shape
              styles.tab,
              // Active/Inactive
              isActive ? styles.active : styles.inactive,
              // Text color
              !isActive && 'text-neutral-600 dark:text-dark-muted'
            )}
          >
            {tab.icon && (
              <span className="flex-shrink-0 w-4 h-4">{tab.icon}</span>
            )}
            <span>{tab.label}</span>
            {tab.badge !== undefined && (
              <span
                className={cn(
                  'ml-1.5 px-1.5 py-0.5 text-xs rounded-full font-medium',
                  isActive
                    ? variant === 'pills'
                      ? 'bg-white/20 text-white'
                      : 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400'
                    : 'bg-neutral-200 text-neutral-600 dark:bg-dark-border dark:text-dark-muted'
                )}
              >
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};

// Tab Panel wrapper
export interface TabPanelProps {
  id: string;
  activeTab: string;
  children: React.ReactNode;
  className?: string;
}

export const TabPanel: React.FC<TabPanelProps> = ({
  id,
  activeTab,
  children,
  className,
}) => {
  if (id !== activeTab) return null;

  return (
    <div
      id={`tabpanel-${id}`}
      role="tabpanel"
      aria-labelledby={id}
      className={cn('animate-in', className)}
    >
      {children}
    </div>
  );
};

/**
 * TTags - Header Component
 * Main header with logo, title and actions
 */

import React from 'react';
import { Settings, Moon, Sun, Monitor } from 'lucide-react';
import { cn } from '@shared/utils';
import { useConfigStore, useUIStore } from '@popup/stores';
import { APP_NAME, APP_VERSION } from '@shared/constants';

export interface HeaderProps {
  onSettingsClick?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onSettingsClick }) => {
  const { settings, setTheme } = useConfigStore();
  const { setActiveTab } = useUIStore();

  const cycleTheme = () => {
    const themes: Array<'light' | 'dark' | 'system'> = ['light', 'dark', 'system'];
    const currentIndex = themes.indexOf(settings.theme);
    const nextTheme = themes[(currentIndex + 1) % themes.length];
    setTheme(nextTheme);
  };

  const getThemeIcon = () => {
    switch (settings.theme) {
      case 'light':
        return <Sun className="w-4 h-4" />;
      case 'dark':
        return <Moon className="w-4 h-4" />;
      default:
        return <Monitor className="w-4 h-4" />;
    }
  };

  return (
    <header
      className={cn(
        'flex items-center justify-between px-4 h-14',
        'bg-white dark:bg-dark-card',
        'border-b border-neutral-200 dark:border-dark-border'
      )}
    >
      {/* Logo and Title */}
      <div className="flex items-center gap-3">
        <div
          className={cn(
            'flex items-center justify-center w-8 h-8 rounded-lg',
            'bg-gradient-to-br from-primary-500 to-secondary-500',
            'text-white font-bold text-sm'
          )}
        >
          TT
        </div>
        <div>
          <h1 className="font-semibold text-neutral-900 dark:text-dark-text">
            {APP_NAME}
          </h1>
          <p className="text-2xs text-neutral-500 dark:text-dark-muted">
            Tealium iQ Automation v{APP_VERSION}
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={cycleTheme}
          className={cn(
            'p-2 rounded-md',
            'text-neutral-500 dark:text-dark-muted',
            'hover:bg-neutral-100 dark:hover:bg-dark-border',
            'hover:text-neutral-700 dark:hover:text-dark-text',
            'transition-colors duration-150'
          )}
          title={`Theme: ${settings.theme}`}
        >
          {getThemeIcon()}
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('settings');
            onSettingsClick?.();
          }}
          className={cn(
            'p-2 rounded-md',
            'text-neutral-500 dark:text-dark-muted',
            'hover:bg-neutral-100 dark:hover:bg-dark-border',
            'hover:text-neutral-700 dark:hover:text-dark-text',
            'transition-colors duration-150'
          )}
          title="Settings"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};

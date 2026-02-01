/**
 * TTags - Header Component
 * Compact header with logo, status indicator, and quick actions
 */

import React from 'react';
import { Moon, Sun, Monitor, Zap, Circle } from 'lucide-react';
import { cn } from '@shared/utils';
import { useConfigStore, useTaggingStore } from '@popup/stores';
import { APP_NAME } from '@shared/constants';

export interface HeaderProps {
  onSettingsClick?: () => void;
}

export const Header: React.FC<HeaderProps> = () => {
  const { settings, setTheme } = useConfigStore();
  const { tealiumStatus, isAutoEnrichEnabled } = useTaggingStore();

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
        'flex items-center justify-between px-4 h-12',
        'bg-gradient-to-r from-primary-600 to-secondary-600',
        'shadow-sm'
      )}
    >
      {/* Logo and Title */}
      <div className="flex items-center gap-2">
        <div
          className={cn(
            'flex items-center justify-center w-7 h-7 rounded-lg',
            'bg-white/20 backdrop-blur-sm',
            'text-white font-bold text-xs'
          )}
        >
          <Zap className="w-4 h-4" />
        </div>
        <div>
          <h1 className="font-bold text-white text-sm tracking-tight">
            {APP_NAME}
          </h1>
        </div>
      </div>

      {/* Status Indicators */}
      <div className="flex items-center gap-3">
        {/* Tealium Status */}
        <div className="flex items-center gap-1.5">
          <Circle
            className={cn(
              'w-2 h-2',
              tealiumStatus?.isLoaded
                ? 'fill-success-400 text-success-400'
                : 'fill-neutral-400 text-neutral-400'
            )}
          />
          <span className="text-2xs text-white/80">
            {tealiumStatus?.isLoaded ? 'Connected' : 'Offline'}
          </span>
        </div>

        {/* Auto-Enrich Status */}
        {isAutoEnrichEnabled && (
          <div className="flex items-center gap-1 px-2 py-0.5 bg-success-500/30 rounded-full">
            <Zap className="w-3 h-3 text-success-300" />
            <span className="text-2xs text-success-200 font-medium">Auto</span>
          </div>
        )}

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={cycleTheme}
          className={cn(
            'p-1.5 rounded-md',
            'text-white/70',
            'hover:bg-white/10',
            'hover:text-white',
            'transition-colors duration-150'
          )}
          title={`Theme: ${settings.theme}`}
        >
          {getThemeIcon()}
        </button>
      </div>
    </header>
  );
};

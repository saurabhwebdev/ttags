/**
 * TTags - Configuration Store
 * Manages Tealium configuration and app settings
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AppSettings, TealiumConfig, TealiumEnvironment, ThemeMode, NamingConvention } from '@shared/types';
import { DEFAULT_TEALIUM_CONFIG, DEFAULT_APP_SETTINGS, STORAGE_KEYS } from '@shared/constants';

interface ConfigState {
  // Tealium Config
  config: TealiumConfig;
  setAccountName: (name: string) => void;
  setProfileName: (name: string) => void;
  setEnvironment: (env: TealiumEnvironment) => void;
  setConfig: (config: Partial<TealiumConfig>) => void;
  resetConfig: () => void;

  // App Settings
  settings: AppSettings;
  setTheme: (theme: ThemeMode) => void;
  setNamingConvention: (convention: NamingConvention) => void;
  setSettings: (settings: Partial<AppSettings>) => void;
  resetSettings: () => void;

  // Recent profiles
  recentProfiles: TealiumConfig[];
  addRecentProfile: (config: TealiumConfig) => void;
  clearRecentProfiles: () => void;

  // Validation
  isConfigValid: () => boolean;
}

export const useConfigStore = create<ConfigState>()(
  persist(
    (set, get) => ({
      // Initial state
      config: DEFAULT_TEALIUM_CONFIG,
      settings: DEFAULT_APP_SETTINGS,
      recentProfiles: [],

      // Tealium Config Actions
      setAccountName: (name) =>
        set((state) => ({
          config: { ...state.config, accountName: name },
        })),

      setProfileName: (name) =>
        set((state) => ({
          config: { ...state.config, profileName: name },
        })),

      setEnvironment: (env) =>
        set((state) => ({
          config: { ...state.config, environment: env },
        })),

      setConfig: (config) =>
        set((state) => ({
          config: { ...state.config, ...config },
        })),

      resetConfig: () =>
        set({ config: DEFAULT_TEALIUM_CONFIG }),

      // App Settings Actions
      setTheme: (theme) => {
        // Apply theme to document
        if (theme === 'dark') {
          document.documentElement.classList.add('dark');
        } else if (theme === 'light') {
          document.documentElement.classList.remove('dark');
        } else {
          // System preference
          const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
          document.documentElement.classList.toggle('dark', prefersDark);
        }

        set((state) => ({
          settings: { ...state.settings, theme },
        }));
      },

      setNamingConvention: (convention) =>
        set((state) => ({
          settings: { ...state.settings, namingConvention: convention },
        })),

      setSettings: (settings) =>
        set((state) => ({
          settings: { ...state.settings, ...settings },
        })),

      resetSettings: () =>
        set({ settings: DEFAULT_APP_SETTINGS }),

      // Recent Profiles Actions
      addRecentProfile: (config) =>
        set((state) => {
          const filtered = state.recentProfiles.filter(
            (p) =>
              p.accountName !== config.accountName ||
              p.profileName !== config.profileName
          );
          return {
            recentProfiles: [config, ...filtered].slice(0, 5),
          };
        }),

      clearRecentProfiles: () =>
        set({ recentProfiles: [] }),

      // Validation
      isConfigValid: () => {
        const { config } = get();
        return (
          config.accountName.trim().length > 0 &&
          config.profileName.trim().length > 0
        );
      },
    }),
    {
      name: STORAGE_KEYS.config,
      partialize: (state) => ({
        config: state.config,
        settings: state.settings,
        recentProfiles: state.recentProfiles,
      }),
    }
  )
);

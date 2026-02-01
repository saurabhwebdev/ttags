/**
 * TTags - Main Application Component
 * Clean, streamlined UI for Tealium iQ automation
 */

import React, { useEffect } from 'react';
import { Search, Zap, Download, Settings, Layers } from 'lucide-react';
import { cn } from '@shared/utils';
import { useUIStore, useConfigStore, useTaggingStore } from './stores';
import { Header, ConfigPanel } from './components/layout';
import { Tabs, TabPanel, ToastContainer } from './components/common';
import { ScannerPanel } from './components/scanner';
import { ExportPanel } from './components/export';
import { TaggingPanel } from './components/tagging/TaggingPanel';
import { sendToContentScript } from '@shared/messaging';
import type { TabId } from '@shared/types';

// Simplified tab configuration - removed Variables and Rules
const TABS: Array<{ id: TabId; label: string; icon: React.ReactNode }> = [
  { id: 'tagging', label: 'Tagging', icon: <Zap className="w-4 h-4" /> },
  { id: 'scan', label: 'Scan', icon: <Search className="w-4 h-4" /> },
  { id: 'export', label: 'Export', icon: <Download className="w-4 h-4" /> },
  { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
];

export const App: React.FC = () => {
  const { activeTab, setActiveTab, notifications, removeNotification } = useUIStore();
  const { setTealiumStatus } = useTaggingStore();

  // Restore state on popup open
  useEffect(() => {
    const restoreState = async () => {
      try {
        // Check Tealium status
        const response = await sendToContentScript('GET_TEALIUM_STATUS', {}) as {
          status?: { isLoaded: boolean; account: string; profile: string; environment: string };
        };
        if (response?.status) {
          setTealiumStatus(response.status as any);
        }
      } catch {
        // Tab might not be ready, ignore
      }
    };

    restoreState();
  }, [setTealiumStatus]);

  return (
    <div className="flex flex-col h-screen w-[400px] bg-white dark:bg-dark-bg">
      {/* Compact Header */}
      <Header />

      {/* Config Panel - Always visible but compact */}
      <ConfigPanel collapsed={activeTab !== 'settings'} />

      {/* Navigation Tabs - Cleaner design */}
      <div className="px-3 py-2 bg-neutral-50 dark:bg-dark-card border-b border-neutral-200 dark:border-dark-border">
        <Tabs
          tabs={TABS}
          activeTab={activeTab}
          onChange={(id) => setActiveTab(id as TabId)}
          variant="pills"
          size="sm"
          fullWidth
        />
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden">
        <TabPanel id="tagging" activeTab={activeTab} className="h-full">
          <TaggingPanel />
        </TabPanel>

        <TabPanel id="scan" activeTab={activeTab} className="h-full">
          <ScannerPanel />
        </TabPanel>

        <TabPanel id="export" activeTab={activeTab} className="h-full">
          <ExportPanel />
        </TabPanel>

        <TabPanel id="settings" activeTab={activeTab} className="h-full">
          <SettingsPanel />
        </TabPanel>
      </main>

      {/* Toast Notifications */}
      <ToastContainer
        notifications={notifications}
        onDismiss={removeNotification}
        position="top-right"
      />
    </div>
  );
};

// Settings Panel Component
const SettingsPanel: React.FC = () => {
  const { settings, setTheme, setNamingConvention, setSettings } = useConfigStore();

  return (
    <div className="p-4 space-y-5 overflow-auto h-full">
      {/* Appearance */}
      <section>
        <h3 className="text-sm font-semibold text-neutral-800 dark:text-dark-text mb-3 flex items-center gap-2">
          <Layers className="w-4 h-4 text-primary-500" />
          Appearance
        </h3>
        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium text-neutral-600 dark:text-dark-muted mb-2 block">
              Theme
            </label>
            <div className="flex gap-2">
              {(['light', 'dark', 'system'] as const).map((theme) => (
                <button
                  key={theme}
                  onClick={() => setTheme(theme)}
                  className={cn(
                    'flex-1 px-3 py-2 text-xs font-medium rounded-lg border-2',
                    'transition-all duration-150',
                    settings.theme === theme
                      ? 'bg-primary-500 text-white border-primary-500 shadow-sm'
                      : 'bg-white dark:bg-dark-card text-neutral-600 dark:text-dark-text border-neutral-200 dark:border-dark-border hover:border-primary-300'
                  )}
                >
                  {theme.charAt(0).toUpperCase() + theme.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Code Generation */}
      <section>
        <h3 className="text-sm font-semibold text-neutral-800 dark:text-dark-text mb-3 flex items-center gap-2">
          <Settings className="w-4 h-4 text-secondary-500" />
          Code Generation
        </h3>
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-neutral-600 dark:text-dark-muted mb-2 block">
              Naming Convention
            </label>
            <div className="flex gap-2">
              {(['snake_case', 'camelCase', 'kebab-case'] as const).map((convention) => (
                <button
                  key={convention}
                  onClick={() => setNamingConvention(convention)}
                  className={cn(
                    'flex-1 px-2 py-2 text-2xs font-mono rounded-lg border-2',
                    'transition-all duration-150',
                    settings.namingConvention === convention
                      ? 'bg-secondary-500 text-white border-secondary-500 shadow-sm'
                      : 'bg-white dark:bg-dark-card text-neutral-600 dark:text-dark-text border-neutral-200 dark:border-dark-border hover:border-secondary-300'
                  )}
                >
                  {convention}
                </button>
              ))}
            </div>
          </div>

          {/* Toggle */}
          <div className="flex items-center justify-between p-3 bg-neutral-50 dark:bg-dark-bg rounded-lg">
            <div>
              <label className="text-xs font-medium text-neutral-700 dark:text-dark-text">
                Include Timestamps
              </label>
              <p className="text-2xs text-neutral-500 dark:text-dark-muted">
                Add timestamps to generated code
              </p>
            </div>
            <button
              onClick={() => setSettings({ includeTimestamp: !settings.includeTimestamp })}
              className={cn(
                'relative w-12 h-6 rounded-full transition-colors duration-200',
                settings.includeTimestamp
                  ? 'bg-success-500'
                  : 'bg-neutral-300 dark:bg-dark-border'
              )}
            >
              <span
                className={cn(
                  'absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-200',
                  settings.includeTimestamp ? 'translate-x-7' : 'translate-x-1'
                )}
              />
            </button>
          </div>
        </div>
      </section>

      {/* About */}
      <section>
        <div className="p-4 bg-gradient-to-br from-primary-50 to-secondary-50 dark:from-primary-900/20 dark:to-secondary-900/20 rounded-xl border border-primary-100 dark:border-primary-800">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-primary-500 rounded-lg flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-neutral-800 dark:text-dark-text">TTags</p>
              <p className="text-xs text-neutral-500 dark:text-dark-muted">v1.0.0</p>
            </div>
          </div>
          <p className="text-xs text-neutral-600 dark:text-dark-text">
            Tealium iQ Automation Tool - SDR-driven automatic tagging with Adobe Analytics support.
          </p>
        </div>
      </section>
    </div>
  );
};

export default App;

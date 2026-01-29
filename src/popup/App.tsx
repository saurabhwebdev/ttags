/**
 * TTags - Main Application Component
 */

import React from 'react';
import { Search, Zap, Variable, GitBranch, Download, Settings } from 'lucide-react';
import { cn } from '@shared/utils';
import { useUIStore } from './stores';
import { Header, ConfigPanel } from './components/layout';
import { Tabs, TabPanel, ToastContainer } from './components/common';
import { ScannerPanel } from './components/scanner';
import { ExportPanel } from './components/export';
import { TaggingPanel } from './components/tagging/TaggingPanel';
import type { TabId } from '@shared/types';

// Tab configuration
const TABS: Array<{ id: TabId; label: string; icon: React.ReactNode }> = [
  { id: 'scan', label: 'Scan', icon: <Search className="w-4 h-4" /> },
  { id: 'tagging', label: 'Tagging', icon: <Zap className="w-4 h-4" /> },
  { id: 'variables', label: 'Variables', icon: <Variable className="w-4 h-4" /> },
  { id: 'rules', label: 'Rules', icon: <GitBranch className="w-4 h-4" /> },
  { id: 'export', label: 'Export', icon: <Download className="w-4 h-4" /> },
  { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
];

export const App: React.FC = () => {
  const { activeTab, setActiveTab, notifications, removeNotification } = useUIStore();

  return (
    <div className="flex flex-col h-screen bg-white dark:bg-dark-bg">
      {/* Header */}
      <Header />

      {/* Config Panel */}
      <ConfigPanel collapsed={activeTab !== 'settings'} />

      {/* Navigation Tabs */}
      <div className="px-4 py-2 border-b border-neutral-200 dark:border-dark-border">
        <Tabs
          tabs={TABS}
          activeTab={activeTab}
          onChange={(id) => setActiveTab(id as TabId)}
          variant="default"
          size="sm"
          fullWidth
        />
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden">
        <TabPanel id="scan" activeTab={activeTab} className="h-full">
          <ScannerPanel />
        </TabPanel>

        <TabPanel id="tagging" activeTab={activeTab} className="h-full">
          <TaggingPanel />
        </TabPanel>

        <TabPanel id="variables" activeTab={activeTab} className="h-full">
          <VariablesPanel />
        </TabPanel>

        <TabPanel id="rules" activeTab={activeTab} className="h-full">
          <RulesPanel />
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

// Placeholder panels (to be fully implemented)
const VariablesPanel: React.FC = () => (
  <div className="flex items-center justify-center h-full p-8">
    <div className="text-center">
      <Variable className="w-12 h-12 mx-auto mb-4 text-neutral-300 dark:text-dark-muted" />
      <h3 className="text-sm font-medium text-neutral-700 dark:text-dark-text mb-1">
        Variable Editor
      </h3>
      <p className="text-xs text-neutral-500 dark:text-dark-muted max-w-[200px]">
        Edit and manage data layer variables here. Coming in Phase 2.
      </p>
    </div>
  </div>
);

const RulesPanel: React.FC = () => (
  <div className="flex items-center justify-center h-full p-8">
    <div className="text-center">
      <GitBranch className="w-12 h-12 mx-auto mb-4 text-neutral-300 dark:text-dark-muted" />
      <h3 className="text-sm font-medium text-neutral-700 dark:text-dark-text mb-1">
        Load Rule Builder
      </h3>
      <p className="text-xs text-neutral-500 dark:text-dark-muted max-w-[200px]">
        Create and manage load rules here. Coming in Phase 2.
      </p>
    </div>
  </div>
);

const SettingsPanel: React.FC = () => {
  const { settings, setTheme, setNamingConvention, setSettings } = useConfigStore();

  return (
    <div className="p-4 space-y-6 overflow-auto h-full">
      <div>
        <h3 className="text-sm font-medium text-neutral-700 dark:text-dark-text mb-3">
          Appearance
        </h3>
        <div className="space-y-3">
          <div>
            <label className="ttags-label">Theme</label>
            <div className="flex gap-2">
              {(['light', 'dark', 'system'] as const).map((theme) => (
                <button
                  key={theme}
                  onClick={() => setTheme(theme)}
                  className={cn(
                    'px-3 py-2 text-xs font-medium rounded-md border',
                    'transition-colors duration-150',
                    settings.theme === theme
                      ? 'bg-primary-500 text-white border-primary-500'
                      : 'bg-white dark:bg-dark-card text-neutral-600 dark:text-dark-text border-neutral-300 dark:border-dark-border hover:bg-neutral-100 dark:hover:bg-dark-border'
                  )}
                >
                  {theme.charAt(0).toUpperCase() + theme.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-medium text-neutral-700 dark:text-dark-text mb-3">
          Code Generation
        </h3>
        <div className="space-y-3">
          <div>
            <label className="ttags-label">Naming Convention</label>
            <div className="flex gap-2">
              {(['snake_case', 'camelCase', 'kebab-case'] as const).map((convention) => (
                <button
                  key={convention}
                  onClick={() => setNamingConvention(convention)}
                  className={cn(
                    'px-3 py-2 text-xs font-mono rounded-md border',
                    'transition-colors duration-150',
                    settings.namingConvention === convention
                      ? 'bg-primary-500 text-white border-primary-500'
                      : 'bg-white dark:bg-dark-card text-neutral-600 dark:text-dark-text border-neutral-300 dark:border-dark-border hover:bg-neutral-100 dark:hover:bg-dark-border'
                  )}
                >
                  {convention}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <label className="text-xs font-medium text-neutral-700 dark:text-dark-text">
                Include Timestamps
              </label>
              <p className="text-2xs text-neutral-500 dark:text-dark-muted">
                Add generation timestamps to code comments
              </p>
            </div>
            <button
              onClick={() => setSettings({ includeTimestamp: !settings.includeTimestamp })}
              className={cn(
                'relative w-11 h-6 rounded-full transition-colors duration-200',
                settings.includeTimestamp
                  ? 'bg-primary-500'
                  : 'bg-neutral-300 dark:bg-dark-border'
              )}
            >
              <span
                className={cn(
                  'absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200',
                  settings.includeTimestamp ? 'translate-x-6' : 'translate-x-1'
                )}
              />
            </button>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-medium text-neutral-700 dark:text-dark-text mb-3">
          About
        </h3>
        <div className="p-3 bg-neutral-50 dark:bg-dark-card rounded-md text-xs text-neutral-600 dark:text-dark-text">
          <p className="font-medium">TTags v1.0.0</p>
          <p className="text-neutral-500 dark:text-dark-muted mt-1">
            Tealium iQ Automation Tool
          </p>
          <p className="text-neutral-400 dark:text-dark-muted mt-2">
            Enterprise-grade Chrome extension for automated tag management setup.
          </p>
        </div>
      </div>
    </div>
  );
};

// Need to import useConfigStore for SettingsPanel
import { useConfigStore } from './stores';

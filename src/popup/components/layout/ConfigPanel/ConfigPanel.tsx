/**
 * TTags - ConfigPanel Component
 * Tealium account/profile configuration panel
 */

import React from 'react';
import { Building2, FolderKanban } from 'lucide-react';
import { cn } from '@shared/utils';
import { useConfigStore } from '@popup/stores';
import { Input, Select } from '@popup/components/common';
import { TEALIUM_ENVIRONMENTS } from '@shared/constants';
import type { TealiumEnvironment } from '@shared/types';

export interface ConfigPanelProps {
  collapsed?: boolean;
  className?: string;
}

export const ConfigPanel: React.FC<ConfigPanelProps> = ({
  collapsed = false,
  className,
}) => {
  const {
    config,
    setAccountName,
    setProfileName,
    setEnvironment,
  } = useConfigStore();

  const environmentOptions = Object.entries(TEALIUM_ENVIRONMENTS).map(
    ([value, { label }]) => ({
      value,
      label,
    })
  );

  if (collapsed) {
    return (
      <div
        className={cn(
          'px-4 py-2 bg-neutral-50 dark:bg-dark-bg',
          'border-b border-neutral-200 dark:border-dark-border',
          className
        )}
      >
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-4">
            <span className="text-neutral-500 dark:text-dark-muted">
              Account:{' '}
              <span className="font-medium text-neutral-700 dark:text-dark-text">
                {config.accountName || 'Not set'}
              </span>
            </span>
            <span className="text-neutral-500 dark:text-dark-muted">
              Profile:{' '}
              <span className="font-medium text-neutral-700 dark:text-dark-text">
                {config.profileName || 'Not set'}
              </span>
            </span>
          </div>
          <span
            className={cn(
              'px-2 py-0.5 rounded-full text-2xs font-medium',
              config.environment === 'prod'
                ? 'bg-success-100 text-success-700 dark:bg-success-900/30 dark:text-success-400'
                : config.environment === 'qa'
                ? 'bg-warning-100 text-warning-700 dark:bg-warning-900/30 dark:text-warning-400'
                : 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400'
            )}
          >
            {TEALIUM_ENVIRONMENTS[config.environment].label}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'p-4 bg-neutral-50 dark:bg-dark-bg',
        'border-b border-neutral-200 dark:border-dark-border',
        className
      )}
    >
      <div className="grid grid-cols-3 gap-3">
        <Input
          label="Account Name"
          placeholder="e.g., mycompany"
          value={config.accountName}
          onChange={(e) => setAccountName(e.target.value)}
          leftIcon={<Building2 className="w-4 h-4" />}
          size="sm"
        />

        <Input
          label="Profile Name"
          placeholder="e.g., main"
          value={config.profileName}
          onChange={(e) => setProfileName(e.target.value)}
          leftIcon={<FolderKanban className="w-4 h-4" />}
          size="sm"
        />

        <Select
          label="Environment"
          value={config.environment}
          onChange={(e) => setEnvironment(e.target.value as TealiumEnvironment)}
          options={environmentOptions}
          size="sm"
        />
      </div>
    </div>
  );
};

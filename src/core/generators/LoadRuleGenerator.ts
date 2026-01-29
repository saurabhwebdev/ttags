/**
 * TTags - Load Rule Generator
 * Generates Tealium iQ load rule definitions in JSON format
 */

import type { TealiumConfig, AppSettings, LoadRule } from '@shared/types';
import { generateId } from '@shared/utils';

export class LoadRuleGenerator {
  private config: TealiumConfig;

  constructor(config: TealiumConfig, _settings: AppSettings) {
    this.config = config;
  }

  /**
   * Generate Tealium load rule definitions as JSON
   */
  generate(): string {
    const rules = this.buildLoadRules();
    return JSON.stringify(rules, null, 2);
  }

  /**
   * Build the standard load rules
   */
  private buildLoadRules(): LoadRule[] {
    const rules: LoadRule[] = [];

    // All Pages rule
    rules.push({
      id: generateId('rule'),
      name: 'All Pages',
      description: 'Fires on all page views',
      conditions: [],
      logic: 'AND',
      isEnabled: true,
    });

    // Page View Events
    rules.push({
      id: generateId('rule'),
      name: 'Page View Events',
      description: 'Fires on page_view events',
      conditions: [
        {
          id: generateId('cond'),
          variable: 'event_name',
          operator: 'equals',
          value: 'page_view',
          negate: false,
        },
      ],
      logic: 'AND',
      isEnabled: true,
    });

    // Click Events
    rules.push({
      id: generateId('rule'),
      name: 'Click Events',
      description: 'Fires on click events',
      conditions: [
        {
          id: generateId('cond'),
          variable: 'event_name',
          operator: 'equals',
          value: 'click',
          negate: false,
        },
      ],
      logic: 'AND',
      isEnabled: true,
    });

    // Form Submit Events
    rules.push({
      id: generateId('rule'),
      name: 'Form Submit Events',
      description: 'Fires on form submission events',
      conditions: [
        {
          id: generateId('cond'),
          variable: 'event_name',
          operator: 'equals',
          value: 'form_submit',
          negate: false,
        },
      ],
      logic: 'AND',
      isEnabled: true,
    });

    // Non-Page View Events (for link calls)
    rules.push({
      id: generateId('rule'),
      name: 'Non-Page View Events',
      description: 'Fires on all events except page_view',
      conditions: [
        {
          id: generateId('cond'),
          variable: 'event_name',
          operator: 'not_equals',
          value: 'page_view',
          negate: false,
        },
      ],
      logic: 'AND',
      isEnabled: true,
    });

    // Environment-specific rules
    if (this.config.environment === 'dev') {
      rules.push({
        id: generateId('rule'),
        name: 'Development Only',
        description: 'Fires only in development environment',
        conditions: [
          {
            id: generateId('cond'),
            variable: 'tealium_environment',
            operator: 'equals',
            value: 'dev',
            negate: false,
          },
        ],
        logic: 'AND',
        isEnabled: true,
      });
    }

    if (this.config.environment === 'prod') {
      rules.push({
        id: generateId('rule'),
        name: 'Production Only',
        description: 'Fires only in production environment',
        conditions: [
          {
            id: generateId('cond'),
            variable: 'tealium_environment',
            operator: 'equals',
            value: 'prod',
            negate: false,
          },
        ],
        logic: 'AND',
        isEnabled: true,
      });
    }

    return rules;
  }
}

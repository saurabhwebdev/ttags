/**
 * TTags - Data Layer Generator
 * Generates utag_data JavaScript code
 */

import type { TealiumConfig, AppSettings, PageMetadata } from '@shared/types';
import { STANDARD_DATA_LAYER_VARS } from '@shared/constants';

export class DataLayerGenerator {
  private config: TealiumConfig;
  private settings: AppSettings;

  constructor(config: TealiumConfig, settings: AppSettings) {
    this.config = config;
    this.settings = settings;
  }

  /**
   * Generate the utag_data JavaScript snippet
   */
  generate(metadata: PageMetadata): string {
    const timestamp = this.settings.includeTimestamp
      ? `// Generated: ${new Date().toISOString()}\n`
      : '';

    const header = this.generateHeader();
    const dataLayer = this.generateDataLayer(metadata);
    const helper = this.generateHelperFunctions();

    return `${timestamp}${header}${dataLayer}\n${helper}`;
  }

  private generateHeader(): string {
    return `/**
 * TTags - Tealium Data Layer
 * Account: ${this.config.accountName}
 * Profile: ${this.config.profileName}
 * Environment: ${this.config.environment}
 *
 * Place this script in the <head> section BEFORE utag.js
 */

`;
  }

  private generateDataLayer(metadata: PageMetadata): string {
    const vars: Record<string, string> = {};

    // Add standard page variables
    STANDARD_DATA_LAYER_VARS.page.forEach(({ name, defaultValue }) => {
      vars[name] = this.getValueExpression(name, metadata, defaultValue);
    });

    // Add event variables
    vars['event_name'] = '"page_view"';

    // Add configuration info
    vars['tealium_account'] = `"${this.config.accountName}"`;
    vars['tealium_profile'] = `"${this.config.profileName}"`;
    vars['tealium_environment'] = `"${this.config.environment}"`;

    // Format the object
    const entries = Object.entries(vars)
      .map(([key, value]) => `  ${key}: ${value}`)
      .join(',\n');

    return `var utag_data = {\n${entries}\n};`;
  }

  private getValueExpression(
    varName: string,
    metadata: PageMetadata,
    defaultExpression: string
  ): string {
    // Use actual values from metadata where available
    switch (varName) {
      case 'page_name':
        return metadata.pageTitle ? `"${this.escapeString(metadata.pageTitle)}"` : defaultExpression;
      case 'page_url':
        return metadata.pageUrl ? `"${this.escapeString(metadata.pageUrl)}"` : defaultExpression;
      case 'page_path':
        return metadata.pagePath ? `"${this.escapeString(metadata.pagePath)}"` : defaultExpression;
      case 'page_hostname':
        return metadata.pageHostname ? `"${this.escapeString(metadata.pageHostname)}"` : defaultExpression;
      case 'page_referrer':
        return 'document.referrer || ""';
      case 'page_language':
        return metadata.language ? `"${this.escapeString(metadata.language)}"` : defaultExpression;
      default:
        return defaultExpression;
    }
  }

  private generateHelperFunctions(): string {
    return `
/**
 * Helper function to update data layer and fire tags
 * @param {Object} data - Data to merge into utag_data
 * @param {string} eventType - 'view' for page views, 'link' for events
 */
function ttagsTrack(data, eventType) {
  if (typeof utag === 'undefined') {
    console.warn('TTags: utag not loaded yet');
    return;
  }

  // Merge data into utag_data
  if (data && typeof data === 'object') {
    Object.assign(utag_data, data);
  }

  // Fire the appropriate utag method
  if (eventType === 'view') {
    utag.view(utag_data);
  } else {
    utag.link(utag_data);
  }
}

/**
 * Track a custom event
 * @param {string} eventName - Name of the event
 * @param {Object} eventData - Additional event data
 */
function ttagsEvent(eventName, eventData) {
  ttagsTrack({
    event_name: eventName,
    ...eventData
  }, 'link');
}
`;
  }

  private escapeString(str: string): string {
    return str
      .replace(/\\/g, '\\\\')
      .replace(/"/g, '\\"')
      .replace(/\n/g, '\\n')
      .replace(/\r/g, '\\r')
      .replace(/\t/g, '\\t');
  }
}

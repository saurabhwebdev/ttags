/**
 * TTags - Event Tracking Generator
 * Generates JavaScript code for click and form tracking
 */

import type { TealiumConfig, AppSettings, ScannedElement } from '@shared/types';
import { convertToNamingConvention } from '@shared/utils';

export class EventTrackingGenerator {
  private config: TealiumConfig;
  private settings: AppSettings;

  constructor(config: TealiumConfig, settings: AppSettings) {
    this.config = config;
    this.settings = settings;
  }

  /**
   * Generate event tracking JavaScript code
   */
  generate(elements: ScannedElement[]): string {
    const timestamp = this.settings.includeTimestamp
      ? `// Generated: ${new Date().toISOString()}\n`
      : '';

    const header = this.generateHeader();
    const clickTracking = this.generateClickTracking(elements);
    const formTracking = this.generateFormTracking(elements);
    const initCode = this.generateInitialization();

    return `${timestamp}${header}${clickTracking}\n${formTracking}\n${initCode}`;
  }

  private generateHeader(): string {
    return `/**
 * TTags - Event Tracking Script
 * Account: ${this.config.accountName}
 * Profile: ${this.config.profileName}
 *
 * This script handles click and form tracking.
 * Place after utag.js has loaded.
 */

(function() {
  'use strict';

  // Ensure utag_data exists
  window.utag_data = window.utag_data || {};

`;
  }

  private generateClickTracking(elements: ScannedElement[]): string {
    const clickElements = elements.filter(
      (el) => el.type === 'button' || el.type === 'link'
    );

    if (clickElements.length === 0) {
      return `  // No click elements configured\n`;
    }

    const trackingConfig = clickElements
      .map((el) => this.generateElementConfig(el))
      .join(',\n');

    return `  /**
   * Click Tracking Configuration
   */
  var clickConfig = [
${trackingConfig}
  ];

  /**
   * Handle click events using event delegation
   */
  function handleClick(event) {
    var target = event.target;

    // Traverse up the DOM to find matching elements
    while (target && target !== document.body) {
      for (var i = 0; i < clickConfig.length; i++) {
        var config = clickConfig[i];
        if (target.matches && target.matches(config.selector)) {
          trackClick(target, config);
          return;
        }
      }
      target = target.parentElement;
    }
  }

  /**
   * Track a click event
   */
  function trackClick(element, config) {
    var data = {
      event_name: config.eventName || 'click',
      click_text: element.textContent ? element.textContent.trim().substring(0, 100) : '',
      click_id: element.id || '',
      click_classes: element.className || '',
      click_href: element.href || '',
      click_element: config.trackingName || element.tagName.toLowerCase()
    };

    // Merge any custom data
    if (config.customData) {
      Object.assign(data, config.customData);
    }

    // Update utag_data and fire tag
    Object.assign(window.utag_data, data);

    if (typeof utag !== 'undefined' && utag.link) {
      utag.link(window.utag_data);
    }

    // Log for debugging in dev
    if (window.location.hostname === 'localhost' || '${this.config.environment}' === 'dev') {
      console.log('TTags Click:', data);
    }
  }

`;
  }

  private generateFormTracking(elements: ScannedElement[]): string {
    const formElements = elements.filter((el) => el.type === 'form');

    if (formElements.length === 0) {
      return `  // No form elements configured\n`;
    }

    const formConfig = formElements
      .map((el) => this.generateFormConfig(el))
      .join(',\n');

    return `  /**
   * Form Tracking Configuration
   */
  var formConfig = [
${formConfig}
  ];

  /**
   * Handle form submit events
   */
  function handleFormSubmit(event) {
    var form = event.target;

    for (var i = 0; i < formConfig.length; i++) {
      var config = formConfig[i];
      if (form.matches && form.matches(config.selector)) {
        trackFormSubmit(form, config);
        return;
      }
    }
  }

  /**
   * Track a form submission
   */
  function trackFormSubmit(form, config) {
    var fieldNames = [];
    var inputs = form.querySelectorAll('input, select, textarea');

    inputs.forEach(function(input) {
      if (input.name && input.type !== 'password' && input.type !== 'hidden') {
        fieldNames.push(input.name);
      }
    });

    var data = {
      event_name: config.eventName || 'form_submit',
      form_id: form.id || '',
      form_name: form.name || config.trackingName || '',
      form_action: form.action || '',
      form_method: form.method || 'GET',
      form_fields: fieldNames.join(',')
    };

    // Merge any custom data
    if (config.customData) {
      Object.assign(data, config.customData);
    }

    // Update utag_data and fire tag
    Object.assign(window.utag_data, data);

    if (typeof utag !== 'undefined' && utag.link) {
      utag.link(window.utag_data);
    }

    // Log for debugging in dev
    if (window.location.hostname === 'localhost' || '${this.config.environment}' === 'dev') {
      console.log('TTags Form Submit:', data);
    }
  }

`;
  }

  private generateInitialization(): string {
    return `  /**
   * Initialize event tracking
   */
  function init() {
    // Click tracking via delegation
    document.addEventListener('click', handleClick, true);

    // Form submit tracking
    document.addEventListener('submit', handleFormSubmit, true);

    console.log('TTags: Event tracking initialized');
  }

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
`;
  }

  private generateElementConfig(element: ScannedElement): string {
    const trackingName = element.trackingName || this.generateTrackingName(element);
    const eventName = element.eventName || 'click';

    return `    {
      selector: '${this.escapeSelector(element.selector)}',
      trackingName: '${trackingName}',
      eventName: '${eventName}'
    }`;
  }

  private generateFormConfig(element: ScannedElement): string {
    const trackingName = element.trackingName || this.generateTrackingName(element);
    const eventName = element.eventName || 'form_submit';

    return `    {
      selector: '${this.escapeSelector(element.selector)}',
      trackingName: '${trackingName}',
      eventName: '${eventName}'
    }`;
  }

  private generateTrackingName(element: ScannedElement): string {
    const base = element.text?.slice(0, 30) ||
                 element.attributes?.id ||
                 element.type;

    return convertToNamingConvention(
      `${element.type}_${base}`,
      this.settings.namingConvention
    );
  }

  private escapeSelector(selector: string): string {
    return selector.replace(/'/g, "\\'");
  }
}

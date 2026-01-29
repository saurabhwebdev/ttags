/**
 * TTags - Application Constants
 * Centralized configuration and default values
 */

import type {
  AppSettings,
  ScanOptions,
  TealiumConfig,
  TealiumEnvironment,
} from '../types';

// =============================================================================
// Application Metadata
// =============================================================================

export const APP_NAME = 'TTags';
export const APP_VERSION = '1.0.0';
export const APP_DESCRIPTION = 'Tealium iQ Automation Tool';

// =============================================================================
// Default Configurations
// =============================================================================

export const DEFAULT_TEALIUM_CONFIG: TealiumConfig = {
  accountName: '',
  profileName: '',
  environment: 'dev',
};

export const DEFAULT_APP_SETTINGS: AppSettings = {
  theme: 'system',
  namingConvention: 'snake_case',
  defaultEnvironment: 'dev',
  autoScan: false,
  includeTimestamp: true,
};

export const DEFAULT_SCAN_OPTIONS: ScanOptions = {
  includeButtons: true,
  includeLinks: true,
  includeForms: true,
  includeImages: false,
  includeVideos: false,
  includeCustom: false,
  maxDepth: 10,
};

// =============================================================================
// Tealium Environment Configuration
// =============================================================================

export const TEALIUM_ENVIRONMENTS: Record<TealiumEnvironment, { label: string; utag: string }> = {
  dev: {
    label: 'Development',
    utag: 'utag.js',
  },
  qa: {
    label: 'QA / Staging',
    utag: 'utag.js',
  },
  prod: {
    label: 'Production',
    utag: 'utag.js',
  },
};

export const TEALIUM_CDN_BASE = 'https://tags.tiqcdn.com/utag';

// =============================================================================
// Element Selectors for Scanning
// =============================================================================

export const ELEMENT_SELECTORS = {
  buttons: [
    'button',
    'input[type="button"]',
    'input[type="submit"]',
    'input[type="reset"]',
    '[role="button"]',
    '.btn',
    '.button',
    '[data-track]',
    '[data-analytics]',
  ],
  links: [
    'a[href]',
    '[role="link"]',
  ],
  forms: [
    'form',
  ],
  inputs: [
    'input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="reset"])',
    'textarea',
    'select',
  ],
  images: [
    'img[src]',
    'picture source',
    '[role="img"]',
  ],
  videos: [
    'video',
    'iframe[src*="youtube"]',
    'iframe[src*="vimeo"]',
    'iframe[src*="wistia"]',
  ],
  ctas: [
    '.cta',
    '.call-to-action',
    '[data-cta]',
    '.hero-button',
    '.primary-action',
  ],
};

// =============================================================================
// Ignored Elements (Skip during scanning)
// =============================================================================

export const IGNORED_SELECTORS = [
  '[data-ttags-ignore]',
  '.ttags-overlay',
  '.ttags-highlight',
  'script',
  'style',
  'noscript',
  'template',
  '[hidden]',
  '[aria-hidden="true"]',
];

// =============================================================================
// Reserved Variable Names
// =============================================================================

export const RESERVED_VARIABLE_NAMES = [
  // JavaScript reserved words
  'break', 'case', 'catch', 'continue', 'debugger', 'default', 'delete',
  'do', 'else', 'finally', 'for', 'function', 'if', 'in', 'instanceof',
  'new', 'return', 'switch', 'this', 'throw', 'try', 'typeof', 'var',
  'void', 'while', 'with', 'class', 'const', 'enum', 'export', 'extends',
  'import', 'super', 'implements', 'interface', 'let', 'package', 'private',
  'protected', 'public', 'static', 'yield',
  // Tealium reserved
  'utag', 'utag_data', 'utag_cfg_ovrd', 'tealium_event',
];

// =============================================================================
// Standard Data Layer Variables
// =============================================================================

export const STANDARD_DATA_LAYER_VARS = {
  page: [
    { name: 'page_name', description: 'Page name/title', defaultValue: 'document.title' },
    { name: 'page_url', description: 'Full page URL', defaultValue: 'window.location.href' },
    { name: 'page_path', description: 'URL path', defaultValue: 'window.location.pathname' },
    { name: 'page_hostname', description: 'Hostname', defaultValue: 'window.location.hostname' },
    { name: 'page_hash', description: 'URL hash', defaultValue: 'window.location.hash' },
    { name: 'page_query', description: 'Query string', defaultValue: 'window.location.search' },
    { name: 'page_referrer', description: 'Referrer URL', defaultValue: 'document.referrer' },
    { name: 'page_language', description: 'Page language', defaultValue: 'document.documentElement.lang' },
  ],
  event: [
    { name: 'event_name', description: 'Event name', defaultValue: 'page_view' },
    { name: 'event_category', description: 'Event category', defaultValue: '' },
    { name: 'event_action', description: 'Event action', defaultValue: '' },
    { name: 'event_label', description: 'Event label', defaultValue: '' },
    { name: 'event_value', description: 'Event value', defaultValue: '' },
  ],
  user: [
    { name: 'user_id', description: 'User identifier', defaultValue: '' },
    { name: 'user_type', description: 'User type/segment', defaultValue: '' },
    { name: 'user_logged_in', description: 'Login status', defaultValue: 'false' },
  ],
};

// =============================================================================
// Event Templates
// =============================================================================

export const EVENT_TEMPLATES = {
  pageView: {
    name: 'Page View',
    eventName: 'page_view',
    triggerType: 'dom_ready',
  },
  click: {
    name: 'Click Event',
    eventName: 'click',
    triggerType: 'click',
  },
  formSubmit: {
    name: 'Form Submit',
    eventName: 'form_submit',
    triggerType: 'submit',
  },
  scroll: {
    name: 'Scroll Depth',
    eventName: 'scroll',
    triggerType: 'scroll_depth',
  },
};

// =============================================================================
// Load Rule Templates
// =============================================================================

export const LOAD_RULE_TEMPLATES = {
  allPages: {
    name: 'All Pages',
    description: 'Fires on all page views',
    conditions: [],
    logic: 'AND' as const,
  },
  clickEvents: {
    name: 'Click Events',
    description: 'Fires on click events',
    conditions: [
      { variable: 'event_name', operator: 'equals' as const, value: 'click', negate: false },
    ],
    logic: 'AND' as const,
  },
  formSubmitEvents: {
    name: 'Form Submit Events',
    description: 'Fires on form submissions',
    conditions: [
      { variable: 'event_name', operator: 'equals' as const, value: 'form_submit', negate: false },
    ],
    logic: 'AND' as const,
  },
};

// =============================================================================
// UI Constants
// =============================================================================

export const POPUP_DIMENSIONS = {
  width: 420,
  minHeight: 500,
  maxHeight: 600,
};

export const TOAST_DURATION = {
  short: 2000,
  medium: 4000,
  long: 6000,
};

export const ANIMATION_DURATION = {
  fast: 150,
  normal: 200,
  slow: 300,
};

// =============================================================================
// Storage Keys
// =============================================================================

export const STORAGE_KEYS = {
  config: 'ttags_config',
  settings: 'ttags_settings',
  projects: 'ttags_projects',
  currentProject: 'ttags_current_project',
  recentScans: 'ttags_recent_scans',
  theme: 'ttags_theme',
};

// =============================================================================
// Message Types
// =============================================================================

export const MESSAGE_TYPES = {
  SCAN_PAGE: 'SCAN_PAGE',
  SCAN_COMPLETE: 'SCAN_COMPLETE',
  SCAN_ERROR: 'SCAN_ERROR',
  START_PICKER: 'START_PICKER',
  STOP_PICKER: 'STOP_PICKER',
  ELEMENT_PICKED: 'ELEMENT_PICKED',
  HIGHLIGHT_ELEMENT: 'HIGHLIGHT_ELEMENT',
  CLEAR_HIGHLIGHTS: 'CLEAR_HIGHLIGHTS',
  INJECT_PREVIEW: 'INJECT_PREVIEW',
  REMOVE_PREVIEW: 'REMOVE_PREVIEW',
  GET_PAGE_STATE: 'GET_PAGE_STATE',
  PAGE_STATE_RESPONSE: 'PAGE_STATE_RESPONSE',
  PING: 'PING',
  PONG: 'PONG',
} as const;

// =============================================================================
// Validation Rules
// =============================================================================

export const VALIDATION = {
  variableName: {
    minLength: 1,
    maxLength: 64,
    pattern: /^[a-zA-Z_][a-zA-Z0-9_]*$/,
  },
  accountName: {
    minLength: 1,
    maxLength: 32,
    pattern: /^[a-zA-Z0-9_-]+$/,
  },
  profileName: {
    minLength: 1,
    maxLength: 32,
    pattern: /^[a-zA-Z0-9_-]+$/,
  },
};

// =============================================================================
// Export Formats
// =============================================================================

export const EXPORT_FORMATS = {
  javascript: {
    extension: '.js',
    mimeType: 'application/javascript',
  },
  json: {
    extension: '.json',
    mimeType: 'application/json',
  },
  markdown: {
    extension: '.md',
    mimeType: 'text/markdown',
  },
  text: {
    extension: '.txt',
    mimeType: 'text/plain',
  },
};

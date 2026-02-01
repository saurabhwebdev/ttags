/**
 * TTags - Shared Type Definitions
 * Enterprise-grade type system for Tealium iQ automation
 */

// =============================================================================
// Configuration Types
// =============================================================================

export interface TealiumConfig {
  accountName: string;
  profileName: string;
  environment: TealiumEnvironment;
}

export type TealiumEnvironment = 'dev' | 'qa' | 'prod';

export interface AppSettings {
  theme: ThemeMode;
  namingConvention: NamingConvention;
  defaultEnvironment: TealiumEnvironment;
  autoScan: boolean;
  includeTimestamp: boolean;
}

export type ThemeMode = 'light' | 'dark' | 'system';
export type NamingConvention = 'snake_case' | 'camelCase' | 'kebab-case';

// =============================================================================
// Scanner Types
// =============================================================================

export interface ScanOptions {
  includeButtons: boolean;
  includeLinks: boolean;
  includeForms: boolean;
  includeImages: boolean;
  includeVideos: boolean;
  includeCustom: boolean;
  maxDepth: number;
}

export interface PageMetadata {
  pageTitle: string;
  pageUrl: string;
  pagePath: string;
  pageHostname: string;
  pageProtocol: string;
  pageHash: string;
  queryString: string;
  referrer: string;
  canonicalUrl: string;
  metaDescription: string;
  metaKeywords: string;
  language: string;
  charset: string;
}

export interface ScannedElement {
  id: string;
  type: ElementType;
  tagName: string;
  selector: string;
  xpath: string;
  text: string;
  attributes: Record<string, string>;
  classes: string[];
  position: ElementPosition;
  isVisible: boolean;
  isSelected: boolean;
  trackingName: string;
  eventName: string;
}

export type ElementType =
  | 'button'
  | 'link'
  | 'form'
  | 'input'
  | 'image'
  | 'video'
  | 'custom';

export interface ElementPosition {
  top: number;
  left: number;
  width: number;
  height: number;
}

export interface FormElement extends ScannedElement {
  fields: FormField[];
  action: string;
  method: 'GET' | 'POST' | string;
  enctype: string;
  hasFileUpload: boolean;
}

export interface FormField {
  name: string;
  type: string;
  id: string;
  required: boolean;
  placeholder: string;
  label: string;
}

export interface ScanResults {
  metadata: PageMetadata;
  elements: {
    buttons: ScannedElement[];
    links: ScannedElement[];
    forms: FormElement[];
    images: ScannedElement[];
    videos: ScannedElement[];
    custom: ScannedElement[];
  };
  summary: ScanSummary;
  timestamp: number;
  url: string;
  scanDuration: number;
}

export interface ScanSummary {
  totalElements: number;
  buttonCount: number;
  linkCount: number;
  formCount: number;
  imageCount: number;
  videoCount: number;
  customCount: number;
}

// =============================================================================
// Tealium Variable Types
// =============================================================================

export interface TealiumVariable {
  id: string;
  name: string;
  type: VariableType;
  description: string;
  defaultValue: string;
  mappedTo: string;
  dataType: DataType;
  isRequired: boolean;
  isArray: boolean;
}

export type VariableType =
  | 'UDO'
  | 'QueryString'
  | 'Cookie'
  | 'JavaScript'
  | 'DOM'
  | 'Meta';

export type DataType =
  | 'string'
  | 'number'
  | 'boolean'
  | 'array'
  | 'object';

// =============================================================================
// Load Rule Types
// =============================================================================

export interface LoadRule {
  id: string;
  name: string;
  description: string;
  conditions: RuleCondition[];
  logic: RuleLogic;
  isEnabled: boolean;
}

export type RuleLogic = 'AND' | 'OR';

export interface RuleCondition {
  id: string;
  variable: string;
  operator: RuleOperator;
  value: string;
  negate: boolean;
}

export type RuleOperator =
  | 'equals'
  | 'not_equals'
  | 'contains'
  | 'not_contains'
  | 'starts_with'
  | 'ends_with'
  | 'regex'
  | 'exists'
  | 'not_exists'
  | 'greater_than'
  | 'less_than';

// =============================================================================
// Tag Types
// =============================================================================

export interface TagTemplate {
  id: string;
  name: string;
  description: string;
  vendor: string;
  category: TagCategory;
  loadRules: string[];
  configuration: Record<string, unknown>;
}

export type TagCategory =
  | 'analytics'
  | 'advertising'
  | 'conversion'
  | 'remarketing'
  | 'social'
  | 'custom';

// =============================================================================
// Event Types
// =============================================================================

export interface TrackingEvent {
  id: string;
  name: string;
  eventType: EventType;
  trigger: EventTrigger;
  payload: EventPayload;
  selector: string;
  isEnabled: boolean;
}

export type EventType =
  | 'page_view'
  | 'click'
  | 'form_submit'
  | 'scroll'
  | 'video'
  | 'custom';

export interface EventTrigger {
  type: TriggerType;
  selector?: string;
  threshold?: number;
  delay?: number;
}

export type TriggerType =
  | 'dom_ready'
  | 'window_load'
  | 'click'
  | 'submit'
  | 'scroll_depth'
  | 'time_on_page'
  | 'visibility'
  | 'custom';

export interface EventPayload {
  variables: Record<string, string>;
  customData: Record<string, unknown>;
}

// =============================================================================
// Generated Output Types
// =============================================================================

export interface GeneratedOutput {
  dataLayer: GeneratedFile;
  eventTracking: GeneratedFile;
  variables: GeneratedFile;
  loadRules: GeneratedFile;
  implementationGuide: GeneratedFile;
}

export interface GeneratedFile {
  filename: string;
  content: string;
  language: CodeLanguage;
  size: number;
}

export type CodeLanguage = 'javascript' | 'json' | 'markdown' | 'text';

// =============================================================================
// Project Types
// =============================================================================

export interface Project {
  id: string;
  name: string;
  description: string;
  config: TealiumConfig;
  settings: AppSettings;
  scanResults: ScanResults | null;
  variables: TealiumVariable[];
  loadRules: LoadRule[];
  events: TrackingEvent[];
  generatedOutput: GeneratedOutput | null;
  createdAt: number;
  updatedAt: number;
  version: string;
}

// =============================================================================
// Messaging Types
// =============================================================================

export type MessageType =
  | 'SCAN_PAGE'
  | 'SCAN_COMPLETE'
  | 'SCAN_ERROR'
  | 'START_PICKER'
  | 'STOP_PICKER'
  | 'ELEMENT_PICKED'
  | 'HIGHLIGHT_ELEMENT'
  | 'CLEAR_HIGHLIGHTS'
  | 'INJECT_PREVIEW'
  | 'REMOVE_PREVIEW'
  | 'GET_PAGE_STATE'
  | 'PAGE_STATE_RESPONSE'
  | 'PING'
  | 'PONG'
  // Tealium Tagging
  | 'INJECT_TEALIUM'
  | 'GET_TEALIUM_STATUS'
  | 'FIRE_TAG'
  | 'TAG_FIRED'
  | 'START_MONITORING'
  | 'STOP_MONITORING'
  | 'GET_FIRED_TAGS'
  | 'CLEAR_TAG_HISTORY'
  | 'SET_UTAG_DATA'
  | 'ATTACH_LISTENER'
  | 'DETACH_LISTENER'
  | 'DETACH_ALL_LISTENERS'
  // Data Extraction
  | 'EXTRACT_DATA'
  | 'GET_ELEMENT_DATA'
  | 'GET_PAGE_DATA'
  // Background Script
  | 'INJECT_PAGE_SCRIPT'
  // Auto-Enrich
  | 'START_AUTO_ENRICH'
  | 'STOP_AUTO_ENRICH'
  | 'GET_AUTO_ENRICH_STATUS'
  // Reporting
  | 'GET_TAGGING_REPORT'
  | 'GET_UNTAGGED_ELEMENTS'
  | 'GET_MATCH_RULES'
  | 'CLEAR_TRACKING';

export interface Message<T = unknown> {
  type: MessageType;
  payload: T;
  timestamp: number;
  source: 'popup' | 'content' | 'background';
  id: string;
}

export interface ScanPagePayload {
  options: ScanOptions;
}

export interface ScanCompletePayload {
  results: ScanResults;
}

export interface ScanErrorPayload {
  error: string;
  code: string;
}

export interface ElementPickedPayload {
  element: ScannedElement;
}

export interface HighlightElementPayload {
  selector: string;
  color?: string;
}

// =============================================================================
// UI State Types
// =============================================================================

export type TabId = 'scan' | 'tagging' | 'export' | 'settings';

export interface UIState {
  activeTab: TabId;
  isScanning: boolean;
  isPicking: boolean;
  isGenerating: boolean;
  isExporting: boolean;
  error: AppError | null;
  notification: Notification | null;
}

export interface AppError {
  code: string;
  message: string;
  details?: string;
}

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  duration?: number;
}

export type NotificationType = 'success' | 'error' | 'warning' | 'info';

// =============================================================================
// Validation Types
// =============================================================================

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
}

export interface ValidationError {
  code: string;
  field: string;
  message: string;
}

export interface ValidationWarning {
  code: string;
  field: string;
  message: string;
  suggestion?: string;
}

// =============================================================================
// Solution Design Types
// =============================================================================

export interface SolutionDesign {
  id: string;
  name: string;
  version: string;
  variables: SolutionVariable[];
  events: SolutionEvent[];
  importedAt: number;
  source: 'csv' | 'excel' | 'manual';
}

export interface SolutionVariable {
  id: string;
  name: string;                    // Variable name in data layer (e.g., "product_id")
  description: string;             // Human-readable description
  dataType: DataType;              // string, number, boolean, array
  sampleValue: string;             // Example value
  isRequired: boolean;             // Is this variable mandatory?
  source: VariableSource;          // Where to extract the value from
  sourceConfig: VariableSourceConfig;
  // Analytics mappings (for reference)
  adobeMapping?: AdobeMapping;
  ga4Mapping?: GA4Mapping;
}

export type VariableSource =
  | 'static'           // Hardcoded value
  | 'attribute'        // From element attribute (data-*, id, class, etc.)
  | 'text'             // From element innerText
  | 'url'              // From URL (path, param, hash)
  | 'meta'             // From meta tags
  | 'cookie'           // From cookies
  | 'localStorage'     // From localStorage
  | 'sessionStorage'   // From sessionStorage
  | 'javascript'       // Custom JS expression
  | 'dataLayer';       // From existing utag_data

export interface VariableSourceConfig {
  // For 'attribute' source
  attributeName?: string;

  // For 'url' source
  urlPart?: 'pathname' | 'search' | 'hash' | 'hostname' | 'param';
  paramName?: string;

  // For 'meta' source
  metaName?: string;

  // For 'cookie', 'localStorage', 'sessionStorage'
  key?: string;

  // For 'javascript' source
  expression?: string;

  // For 'dataLayer' source
  dataLayerKey?: string;

  // For 'static' source
  staticValue?: string;

  // Common: fallback value if source returns empty
  fallbackValue?: string;

  // Transform function (optional)
  transform?: 'lowercase' | 'uppercase' | 'trim' | 'slugify' | 'none';
}

export interface AdobeMapping {
  eVar?: string;       // e.g., "eVar10"
  prop?: string;       // e.g., "prop5"
  event?: string;      // e.g., "event15" or "scAdd"
  listVar?: string;    // e.g., "list1"
}

export interface GA4Mapping {
  parameterName: string;
  scope: 'event' | 'user';
}

export interface SolutionEvent {
  id: string;
  name: string;                    // Event name (e.g., "cart_add", "form_submit")
  displayName: string;             // Human-readable name
  description: string;
  tealiumMethod: 'link' | 'view'; // utag.link or utag.view
  triggerType: EventTriggerType;
  variables: string[];             // IDs of SolutionVariables to include
  requiredVariables: string[];     // IDs of required variables for this event
  adobeEvents?: string[];          // Adobe events to fire (e.g., ['event1', 'event3'])
}

export type EventTriggerType =
  | 'click'
  | 'submit'
  | 'pageview'
  | 'scroll'
  | 'visibility'
  | 'custom';

// =============================================================================
// Variable Mapping Types (Element -> Solution Design)
// =============================================================================

export interface ElementMapping {
  id: string;
  elementId: string;               // ID of ScannedElement
  eventId: string;                 // ID of SolutionEvent to fire
  variableMappings: VariableMapping[];
  isEnabled: boolean;
}

export interface VariableMapping {
  variableId: string;              // ID of SolutionVariable
  extractionMethod: ExtractionMethod;
  extractionConfig: ExtractionConfig;
  overrideValue?: string;          // Optional hardcoded override
}

export type ExtractionMethod =
  | 'auto'             // Auto-detect from element
  | 'attribute'        // From specific attribute
  | 'text'             // From innerText
  | 'computed'         // From CSS computed style
  | 'parent'           // From parent element
  | 'sibling'          // From sibling element
  | 'custom';          // Custom JS expression

export interface ExtractionConfig {
  attributeName?: string;
  selector?: string;              // For parent/sibling
  expression?: string;            // For custom JS
  position?: 'before' | 'after';  // For sibling
}

// =============================================================================
// Live Tagging Types
// =============================================================================

export interface TealiumInstance {
  isLoaded: boolean;
  account: string;
  profile: string;
  environment: TealiumEnvironment;
  utagUrl: string;
}

export interface FiredTag {
  id: string;
  timestamp: number;
  method: 'link' | 'view';
  eventName: string;
  data: Record<string, unknown>;
  elementSelector?: string;
  success: boolean;
  error?: string;
}

export interface TagMonitorState {
  isMonitoring: boolean;
  firedTags: FiredTag[];
  interceptedCalls: InterceptedCall[];
}

export interface InterceptedCall {
  id: string;
  timestamp: number;
  type: 'utag.link' | 'utag.view' | 'utag.track';
  data: Record<string, unknown>;
  stack?: string;
}

// =============================================================================
// Import/Export Types
// =============================================================================

export interface CSVImportConfig {
  delimiter: ',' | ';' | '\t';
  hasHeader: boolean;
  columnMapping: CSVColumnMapping;
}

export interface CSVColumnMapping {
  variableName: number;           // Column index for variable name
  description?: number;
  dataType?: number;
  sampleValue?: number;
  isRequired?: number;
  adobeEvar?: number;
  adobeProp?: number;
  adobeEvent?: number;
}

export interface ExportConfig {
  format: 'javascript' | 'json' | 'csv';
  includeComments: boolean;
  includeTimestamp: boolean;
  minified: boolean;
}

// =============================================================================
// Extended Message Types
// =============================================================================

export type ExtendedMessageType = MessageType
  | 'INJECT_TEALIUM'
  | 'TEALIUM_READY'
  | 'FIRE_TAG'
  | 'TAG_FIRED'
  | 'START_MONITORING'
  | 'STOP_MONITORING'
  | 'ATTACH_LISTENERS'
  | 'DETACH_LISTENERS'
  | 'GET_ELEMENT_DATA'
  | 'ELEMENT_DATA_RESPONSE';

// =============================================================================
// SDR Matching Types
// =============================================================================

/**
 * Pattern-based matching rule for connecting elements to SDR events
 */
export interface SDRMatchRule {
  id: string;
  eventId: string;                   // Which SolutionEvent this matches to
  eventName: string;                 // Event name for quick reference
  priority: number;                  // Higher priority = checked first
  conditions: SDRMatchCondition[];   // All conditions must match (AND logic)
  isEnabled: boolean;
}

export interface SDRMatchCondition {
  type: SDRMatchConditionType;
  value: string;                     // Pattern or value to match
  operator: SDRMatchOperator;
  caseSensitive?: boolean;
}

export type SDRMatchConditionType =
  | 'text'              // Match element text content
  | 'href'              // Match link href
  | 'class'             // Match CSS class
  | 'id'                // Match element ID
  | 'tagName'           // Match tag name (a, button, etc.)
  | 'attribute'         // Match any attribute (use value as "attr:pattern")
  | 'dataAttribute'     // Match data-* attributes
  | 'ariaLabel'         // Match aria-label
  | 'parentClass'       // Match parent element class
  | 'region'            // Match page region (header, footer, nav, main)
  | 'fileExtension'     // Match file extension in href
  | 'urlPattern'        // Match URL pattern in href
  | 'elementType';      // Match our ElementType (button, link, form, etc.)

export type SDRMatchOperator =
  | 'equals'
  | 'contains'
  | 'startsWith'
  | 'endsWith'
  | 'regex'
  | 'exists'
  | 'notExists';

/**
 * Result of matching an element against SDR rules
 */
export interface SDRMatchResult {
  element: ScannedElement;
  matched: boolean;
  matchedEvent: SolutionEvent | null;
  matchedRule: SDRMatchRule | null;
  matchScore: number;                // Confidence score 0-100
  variableValues: Record<string, unknown>;  // Extracted variable values
  adobeEvents: string[];             // Adobe events to fire
  fallbackReason?: string;           // Why fallback was used (if no match)
}

/**
 * Tracking state for unmatched/fallback elements
 */
export interface UntaggedElement {
  id: string;
  element: ScannedElement;
  reason: UntaggedReason;
  suggestedEvent?: string;           // AI-suggested event based on context
  flaggedAt: number;
  reviewed: boolean;
}

export type UntaggedReason =
  | 'no_sdr_match'                   // No SDR rule matched
  | 'ambiguous_match'                // Multiple rules matched with similar scores
  | 'low_confidence'                 // Match score too low
  | 'missing_variables'              // Required variables couldn't be extracted
  | 'fallback_used';                 // Generic fallback was applied

/**
 * Summary report for tagging session
 */
export interface TaggingReport {
  sessionId: string;
  startTime: number;
  endTime?: number;
  pageUrl: string;

  // Counts
  totalElementsScanned: number;
  totalElementsTagged: number;
  totalElementsUntagged: number;
  totalFallbackTags: number;

  // Detailed breakdown
  tagsByEvent: Record<string, number>;    // event_name -> count
  tagsByType: Record<ElementType, number>; // element type -> count
  variablesFired: Record<string, number>; // variable_name -> count
  adobeEventsFired: Record<string, number>; // event1, event2 -> count

  // Issues
  untaggedElements: UntaggedElement[];
  errors: TaggingError[];

  // SDR coverage
  sdrCoverage: {
    totalEvents: number;
    eventsUsed: number;
    eventCoverage: number;            // percentage
    totalVariables: number;
    variablesUsed: number;
    variableCoverage: number;         // percentage
  };
}

export interface TaggingError {
  id: string;
  timestamp: number;
  elementId?: string;
  eventName?: string;
  errorType: 'extraction' | 'firing' | 'validation' | 'unknown';
  message: string;
  stack?: string;
}

/**
 * Auto-enrich configuration with SDR matching
 */
export interface AutoEnrichConfig {
  solutionDesign: SolutionDesign;
  matchRules: SDRMatchRule[];
  enableFallback: boolean;
  fallbackEventName: string;
  minMatchScore: number;              // Minimum score to consider a match (0-100)
  trackUntagged: boolean;             // Whether to track untagged elements
  debugMode: boolean;                 // Log detailed matching info
}

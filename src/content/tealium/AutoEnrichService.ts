/**
 * TTags - Auto Enrich Service
 * Automatically enriches Tealium data layer with SDR-defined variables
 * Uses SDRMatcherService to match elements to SDR events dynamically
 *
 * Key Features:
 * - Dynamic SDR matching (not hardcoded event types)
 * - Variable extraction based on SDR definitions
 * - Untagged element tracking for SDR review
 * - Real-time reporting
 */

import { generateId } from '@shared/utils';
import { SDRMatcherService } from '@core/matching/SDRMatcherService';
import type {
  SolutionDesign,
  SDRMatchResult,
  UntaggedElement,
  TaggingReport,
  TaggingError,
  ElementType,
} from '@shared/types';

// =============================================================================
// Types
// =============================================================================

interface EnrichmentConfig {
  solutionDesign: SolutionDesign;
  enabled: boolean;
  enableFallback: boolean;
  fallbackEventName: string;
  minMatchScore: number;
  trackUntagged: boolean;
  debugMode: boolean;
}

interface ExtractedData {
  [key: string]: string | number | boolean | null;
}

// =============================================================================
// Auto Enrich Service
// =============================================================================

export class AutoEnrichService {
  private config: EnrichmentConfig | null = null;
  private isActive = false;
  private clickHandler: ((e: MouseEvent) => void) | null = null;
  private submitHandler: ((e: Event) => void) | null = null;

  // SDR Matcher instance
  private matcher: SDRMatcherService;

  // Tracking & Reporting
  private sessionId: string = '';
  private sessionStartTime: number = 0;
  private tagCount = 0;
  private fallbackCount = 0;
  private errors: TaggingError[] = [];
  private tagsByEvent: Map<string, number> = new Map();
  private tagsByType: Map<ElementType, number> = new Map();
  private variablesFired: Map<string, number> = new Map();
  private adobeEventsFired: Map<string, number> = new Map();

  constructor() {
    this.matcher = new SDRMatcherService();
  }

  /**
   * Start auto-enrichment with given SDR
   */
  start(solutionDesign: SolutionDesign, options?: Partial<EnrichmentConfig>): void {
    if (this.isActive) {
      this.stop();
    }

    // Initialize configuration
    this.config = {
      solutionDesign,
      enabled: true,
      enableFallback: options?.enableFallback ?? true,
      fallbackEventName: options?.fallbackEventName ?? 'generic_link_click',
      minMatchScore: options?.minMatchScore ?? 30,
      trackUntagged: options?.trackUntagged ?? true,
      debugMode: options?.debugMode ?? false,
    };

    // Initialize the SDR matcher
    this.matcher.initialize(solutionDesign, this.config.debugMode);

    // Reset tracking
    this.sessionId = generateId('session');
    this.sessionStartTime = Date.now();
    this.tagCount = 0;
    this.fallbackCount = 0;
    this.errors = [];
    this.tagsByEvent.clear();
    this.tagsByType.clear();
    this.variablesFired.clear();
    this.adobeEventsFired.clear();

    // Add click interceptor at capture phase (before other handlers)
    this.clickHandler = (e: MouseEvent) => this.handleClick(e);
    document.addEventListener('click', this.clickHandler, true);

    // Also intercept form submits
    this.submitHandler = (e: Event) => this.handleFormSubmit(e as SubmitEvent);
    document.addEventListener('submit', this.submitHandler, true);

    this.isActive = true;

    console.log('TTags: Auto-enrich started with SDR matching');
    console.log('TTags: SDR has', solutionDesign.variables.length, 'variables and', solutionDesign.events.length, 'events');
    console.log('TTags: Generated', this.matcher.getMatchRules().length, 'match rules');
  }

  /**
   * Stop auto-enrichment
   */
  stop(): void {
    if (this.clickHandler) {
      document.removeEventListener('click', this.clickHandler, true);
      this.clickHandler = null;
    }
    if (this.submitHandler) {
      document.removeEventListener('submit', this.submitHandler, true);
      this.submitHandler = null;
    }
    this.isActive = false;

    console.log('TTags: Auto-enrich stopped');
    console.log('TTags: Session stats - Tags:', this.tagCount, 'Fallbacks:', this.fallbackCount);
  }

  /**
   * Check if auto-enrich is active
   */
  isEnabled(): boolean {
    return this.isActive;
  }

  /**
   * Handle click events
   */
  private handleClick(e: MouseEvent): void {
    if (!this.config?.enabled || !this.config.solutionDesign) return;

    const target = e.target as Element;
    if (!target) return;

    // Find the actual clickable element (might be nested)
    const clickable = this.findClickableElement(target);
    if (!clickable) return;

    try {
      // Use SDR Matcher to find the best match
      const matchResult = this.matcher.matchElement(clickable);

      // Track the match
      this.trackMatch(matchResult);

      // If no match and fallback disabled, skip
      if (!matchResult.matched && !this.config.enableFallback) {
        if (this.config.debugMode) {
          console.log('TTags: No match for element, fallback disabled:', clickable);
        }
        return;
      }

      // Check minimum match score
      if (matchResult.matched && matchResult.matchScore < this.config.minMatchScore) {
        if (this.config.debugMode) {
          console.log('TTags: Match score too low:', matchResult.matchScore, '< ', this.config.minMatchScore);
        }

        // Use fallback instead
        if (this.config.enableFallback) {
          this.fireTag(matchResult.variableValues as ExtractedData, this.config.fallbackEventName, false);
          this.fallbackCount++;
        }
        return;
      }

      // Determine event name
      const eventName = matchResult.matchedEvent?.name || this.config.fallbackEventName;
      const isFallback = !matchResult.matched;

      if (isFallback) {
        this.fallbackCount++;
      }

      // Fire the tag
      this.fireTag(matchResult.variableValues as ExtractedData, eventName, matchResult.matched);

      if (this.config.debugMode) {
        console.log('TTags: Matched and fired:', eventName, 'Score:', matchResult.matchScore);
        console.log('TTags: Variables:', matchResult.variableValues);
      }
    } catch (error) {
      this.recordError('firing', error, clickable);
    }
  }

  /**
   * Handle form submit events
   */
  private handleFormSubmit(e: SubmitEvent): void {
    if (!this.config?.enabled || !this.config.solutionDesign) return;

    const form = e.target as HTMLFormElement;
    if (!form) return;

    try {
      // Match the form element
      const matchResult = this.matcher.matchElement(form);

      // Track the match
      this.trackMatch(matchResult);

      const eventName = matchResult.matchedEvent?.name || 'form_submit_attempt';

      // Add form-specific variables
      const formData: ExtractedData = {
        ...(matchResult.variableValues as ExtractedData),
        form_name: form.getAttribute('name') || form.getAttribute('id') || 'Unknown Form',
        form_action: form.action || '',
        form_method: form.method || 'GET',
      };

      // Fire the tag
      this.fireTag(formData, eventName, matchResult.matched);

      if (this.config.debugMode) {
        console.log('TTags: Form submit fired:', eventName, formData);
      }
    } catch (error) {
      this.recordError('firing', error, form);
    }
  }

  /**
   * Find the actual clickable element (traverse up to find a, button, etc.)
   */
  private findClickableElement(target: Element): Element | null {
    let current: Element | null = target;

    while (current && current !== document.body) {
      const tagName = current.tagName.toLowerCase();
      if (
        tagName === 'a' ||
        tagName === 'button' ||
        tagName === 'input' ||
        current.getAttribute('role') === 'button' ||
        current.hasAttribute('onclick') ||
        current.hasAttribute('data-track') ||
        current.hasAttribute('data-analytics')
      ) {
        return current;
      }
      current = current.parentElement;
    }

    return target; // Return original if nothing specific found
  }

  /**
   * Track match result for reporting
   */
  private trackMatch(result: SDRMatchResult): void {
    if (!result.matched && this.config?.trackUntagged) {
      // Already tracked by matcher
    }

    // Track by event
    if (result.matchedEvent) {
      const count = this.tagsByEvent.get(result.matchedEvent.name) || 0;
      this.tagsByEvent.set(result.matchedEvent.name, count + 1);
    }

    // Track by element type
    const typeCount = this.tagsByType.get(result.element.type) || 0;
    this.tagsByType.set(result.element.type, typeCount + 1);

    // Track variables
    for (const varName of Object.keys(result.variableValues)) {
      const varCount = this.variablesFired.get(varName) || 0;
      this.variablesFired.set(varName, varCount + 1);
    }

    // Track Adobe events
    for (const adobeEvent of result.adobeEvents) {
      const aeCount = this.adobeEventsFired.get(adobeEvent) || 0;
      this.adobeEventsFired.set(adobeEvent, aeCount + 1);
    }

    this.tagCount++;
  }

  /**
   * Record an error
   */
  private recordError(type: TaggingError['errorType'], error: unknown, element?: Element): void {
    const err: TaggingError = {
      id: generateId('err'),
      timestamp: Date.now(),
      elementId: element?.id,
      errorType: type,
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    };
    this.errors.push(err);
    console.error('TTags: Error:', err);
  }

  /**
   * Fire a tag with data
   */
  private fireTag(data: ExtractedData, eventType: string, isMatch: boolean): void {
    // Add metadata
    data.tealium_event = eventType;
    data.event_name = eventType;
    data.ttags_matched = isMatch;
    data.ttags_session_id = this.sessionId;

    // Determine if this should be a view or link call
    const isPageView = eventType.includes('page_load') || eventType.includes('page_view');
    const method = isPageView ? 'FIRE_VIEW_WITH_DATA' : 'FIRE_LINK_WITH_DATA';

    // Send to page script to update utag_data AND fire the tag
    window.dispatchEvent(
      new CustomEvent('ttags-to-page', {
        detail: {
          type: method,
          payload: { data, eventType },
          requestId: `enrich_${Date.now()}`,
        },
      })
    );
  }

  // ==========================================================================
  // Reporting Methods
  // ==========================================================================

  /**
   * Get current tagging report
   */
  getReport(): TaggingReport {
    const sdr = this.config?.solutionDesign;

    return {
      sessionId: this.sessionId,
      startTime: this.sessionStartTime,
      endTime: undefined,
      pageUrl: window.location.href,

      totalElementsScanned: this.tagCount + this.matcher.getUntaggedElements().length,
      totalElementsTagged: this.tagCount - this.fallbackCount,
      totalElementsUntagged: this.matcher.getUntaggedElements().length,
      totalFallbackTags: this.fallbackCount,

      tagsByEvent: Object.fromEntries(this.tagsByEvent),
      tagsByType: Object.fromEntries(this.tagsByType) as Record<ElementType, number>,
      variablesFired: Object.fromEntries(this.variablesFired),
      adobeEventsFired: Object.fromEntries(this.adobeEventsFired),

      untaggedElements: this.matcher.getUntaggedElements(),
      errors: this.errors,

      sdrCoverage: {
        totalEvents: sdr?.events.length || 0,
        eventsUsed: this.matcher.getEventsUsed().length,
        eventCoverage: sdr ? (this.matcher.getEventsUsed().length / sdr.events.length) * 100 : 0,
        totalVariables: sdr?.variables.length || 0,
        variablesUsed: this.matcher.getVariablesUsed().length,
        variableCoverage: sdr ? (this.matcher.getVariablesUsed().length / sdr.variables.length) * 100 : 0,
      },
    };
  }

  /**
   * Get untagged elements
   */
  getUntaggedElements(): UntaggedElement[] {
    return this.matcher.getUntaggedElements();
  }

  /**
   * Get match rules
   */
  getMatchRules() {
    return this.matcher.getMatchRules();
  }

  /**
   * Clear all tracking data
   */
  clearTracking(): void {
    this.matcher.clearTracking();
    this.tagCount = 0;
    this.fallbackCount = 0;
    this.errors = [];
    this.tagsByEvent.clear();
    this.tagsByType.clear();
    this.variablesFired.clear();
    this.adobeEventsFired.clear();
  }
}

// Export singleton
export const autoEnrichService = new AutoEnrichService();

/**
 * TTags - SDR Matcher Service
 * Matches DOM elements to SDR (Solution Design Reference) events
 * using pattern-based rules and intelligent heuristics
 */

import { generateId } from '@shared/utils';
import type {
  SolutionDesign,
  SolutionEvent,
  SolutionVariable,
  SDRMatchRule,
  SDRMatchCondition,
  SDRMatchResult,
  SDRMatchConditionType,
  ScannedElement,
  UntaggedElement,
  ElementType,
} from '@shared/types';

// =============================================================================
// Types
// =============================================================================

interface ClickContext {
  element: Element;
  tagName: string;
  text: string;
  href?: string;
  id?: string;
  classes: string[];
  dataAttributes: Record<string, string>;
  ariaLabel?: string;
  region?: string;
  elementType: ElementType;
}

interface MatchCandidate {
  rule: SDRMatchRule;
  event: SolutionEvent;
  score: number;
  matchedConditions: number;
  totalConditions: number;
}

// =============================================================================
// SDR Matcher Service
// =============================================================================

export class SDRMatcherService {
  private solutionDesign: SolutionDesign | null = null;
  private matchRules: SDRMatchRule[] = [];
  private debugMode = false;

  // Tracking
  private untaggedElements: UntaggedElement[] = [];
  private matchHistory: Map<string, SDRMatchResult> = new Map();
  private eventsUsed: Set<string> = new Set();
  private variablesUsed: Set<string> = new Set();

  /**
   * Initialize the matcher with a solution design
   */
  initialize(solutionDesign: SolutionDesign, debugMode = false): void {
    this.solutionDesign = solutionDesign;
    this.debugMode = debugMode;

    // Generate match rules from SDR events
    this.matchRules = this.generateMatchRulesFromSDR(solutionDesign);

    // Reset tracking
    this.untaggedElements = [];
    this.matchHistory.clear();
    this.eventsUsed.clear();
    this.variablesUsed.clear();

    if (this.debugMode) {
      console.log('TTags SDR Matcher: Initialized with', solutionDesign.events.length, 'events');
      console.log('TTags SDR Matcher: Generated', this.matchRules.length, 'match rules');
    }
  }

  /**
   * Generate match rules from SDR event definitions
   */
  private generateMatchRulesFromSDR(sdr: SolutionDesign): SDRMatchRule[] {
    const rules: SDRMatchRule[] = [];

    for (const event of sdr.events) {
      const eventRules = this.createRulesForEvent(event);
      rules.push(...eventRules);
    }

    // Sort by priority (higher first)
    return rules.sort((a, b) => b.priority - a.priority);
  }

  /**
   * Create match rules for a specific event based on its name and trigger type
   */
  private createRulesForEvent(event: SolutionEvent): SDRMatchRule[] {
    const rules: SDRMatchRule[] = [];
    const eventName = event.name.toLowerCase();

    // PDF Download
    if (eventName.includes('pdf') || eventName.includes('download')) {
      rules.push({
        id: generateId('rule'),
        eventId: event.id,
        eventName: event.name,
        priority: 100,
        conditions: [
          { type: 'fileExtension', value: 'pdf|doc|docx|xls|xlsx|ppt|pptx|zip|csv', operator: 'regex' },
        ],
        isEnabled: true,
      });
    }

    // Exit Link
    if (eventName.includes('exit') || eventName.includes('external')) {
      rules.push({
        id: generateId('rule'),
        eventId: event.id,
        eventName: event.name,
        priority: 90,
        conditions: [
          { type: 'urlPattern', value: '^https?://', operator: 'regex' },
          { type: 'attribute', value: 'href:external', operator: 'contains' },
        ],
        isEnabled: true,
      });
    }

    // Video Tracking
    if (eventName.includes('video')) {
      rules.push({
        id: generateId('rule'),
        eventId: event.id,
        eventName: event.name,
        priority: 95,
        conditions: [
          { type: 'tagName', value: 'video', operator: 'equals' },
        ],
        isEnabled: true,
      });
      rules.push({
        id: generateId('rule'),
        eventId: event.id,
        eventName: event.name,
        priority: 94,
        conditions: [
          { type: 'urlPattern', value: 'youtube|vimeo|wistia', operator: 'regex' },
        ],
        isEnabled: true,
      });
      rules.push({
        id: generateId('rule'),
        eventId: event.id,
        eventName: event.name,
        priority: 93,
        conditions: [
          { type: 'class', value: 'video', operator: 'contains' },
        ],
        isEnabled: true,
      });
    }

    // Social Interaction / Share
    if (eventName.includes('social')) {
      const socialPatterns = 'facebook|twitter|linkedin|instagram|pinterest|whatsapp|share';
      rules.push({
        id: generateId('rule'),
        eventId: event.id,
        eventName: event.name,
        priority: 85,
        conditions: [
          { type: 'urlPattern', value: socialPatterns, operator: 'regex' },
        ],
        isEnabled: true,
      });
      rules.push({
        id: generateId('rule'),
        eventId: event.id,
        eventName: event.name,
        priority: 84,
        conditions: [
          { type: 'class', value: 'social|share', operator: 'regex' },
        ],
        isEnabled: true,
      });
    }

    // Form Submit
    if (eventName.includes('form')) {
      rules.push({
        id: generateId('rule'),
        eventId: event.id,
        eventName: event.name,
        priority: 80,
        conditions: [
          { type: 'elementType', value: 'form', operator: 'equals' },
        ],
        isEnabled: true,
      });
      rules.push({
        id: generateId('rule'),
        eventId: event.id,
        eventName: event.name,
        priority: 79,
        conditions: [
          { type: 'tagName', value: 'button', operator: 'equals' },
          { type: 'attribute', value: 'type:submit', operator: 'contains' },
        ],
        isEnabled: true,
      });
    }

    // Accordion
    if (eventName.includes('accordion') || eventName.includes('expand') || eventName.includes('collapse')) {
      rules.push({
        id: generateId('rule'),
        eventId: event.id,
        eventName: event.name,
        priority: 75,
        conditions: [
          { type: 'class', value: 'accordion|collapse|expand|faq', operator: 'regex' },
        ],
        isEnabled: true,
      });
      rules.push({
        id: generateId('rule'),
        eventId: event.id,
        eventName: event.name,
        priority: 74,
        conditions: [
          { type: 'dataAttribute', value: 'accordion|toggle|collapse', operator: 'regex' },
        ],
        isEnabled: true,
      });
    }

    // Search
    if (eventName.includes('search')) {
      rules.push({
        id: generateId('rule'),
        eventId: event.id,
        eventName: event.name,
        priority: 70,
        conditions: [
          { type: 'class', value: 'search', operator: 'contains' },
        ],
        isEnabled: true,
      });
      rules.push({
        id: generateId('rule'),
        eventId: event.id,
        eventName: event.name,
        priority: 69,
        conditions: [
          { type: 'parentClass', value: 'search-result', operator: 'contains' },
        ],
        isEnabled: true,
      });
    }

    // Navigation
    if (eventName.includes('nav') || eventName.includes('menu')) {
      rules.push({
        id: generateId('rule'),
        eventId: event.id,
        eventName: event.name,
        priority: 60,
        conditions: [
          { type: 'region', value: 'nav|navigation|header', operator: 'regex' },
          { type: 'elementType', value: 'link', operator: 'equals' },
        ],
        isEnabled: true,
      });
    }

    // CTA (Call to Action)
    if (eventName.includes('cta') || eventName.includes('call_to_action')) {
      rules.push({
        id: generateId('rule'),
        eventId: event.id,
        eventName: event.name,
        priority: 65,
        conditions: [
          { type: 'class', value: 'cta|call-to-action|btn-primary|btn-cta', operator: 'regex' },
        ],
        isEnabled: true,
      });
    }

    // Generic Link Click (lowest priority)
    if (eventName.includes('link_click') || eventName.includes('generic')) {
      rules.push({
        id: generateId('rule'),
        eventId: event.id,
        eventName: event.name,
        priority: 10,
        conditions: [
          { type: 'elementType', value: 'link', operator: 'equals' },
        ],
        isEnabled: true,
      });
      rules.push({
        id: generateId('rule'),
        eventId: event.id,
        eventName: event.name,
        priority: 9,
        conditions: [
          { type: 'elementType', value: 'button', operator: 'equals' },
        ],
        isEnabled: true,
      });
    }

    return rules;
  }

  /**
   * Match an element against all SDR rules
   */
  matchElement(element: Element, scannedElement?: ScannedElement): SDRMatchResult {
    if (!this.solutionDesign) {
      return this.createNoMatchResult(element, scannedElement, 'SDR not loaded');
    }

    const context = this.extractClickContext(element, scannedElement);
    const candidates: MatchCandidate[] = [];

    // Try each rule
    for (const rule of this.matchRules) {
      if (!rule.isEnabled) continue;

      const { matches, score, matchedCount } = this.evaluateRule(rule, context);

      if (matches) {
        const event = this.solutionDesign.events.find(e => e.id === rule.eventId);
        if (event) {
          candidates.push({
            rule,
            event,
            score,
            matchedConditions: matchedCount,
            totalConditions: rule.conditions.length,
          });
        }
      }
    }

    // Pick the best match
    if (candidates.length === 0) {
      return this.handleNoMatch(element, context, scannedElement);
    }

    // Sort by score, then by priority
    candidates.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return b.rule.priority - a.rule.priority;
    });

    const best = candidates[0];

    // Check for ambiguous matches
    if (candidates.length > 1 && candidates[1].score >= best.score * 0.9) {
      if (this.debugMode) {
        console.log('TTags SDR Matcher: Ambiguous match between', best.event.name, 'and', candidates[1].event.name);
      }
    }

    // Extract variable values
    const variableValues = this.extractVariables(best.event, context);

    // Track usage
    this.eventsUsed.add(best.event.id);
    for (const varName of Object.keys(variableValues)) {
      this.variablesUsed.add(varName);
    }

    const result: SDRMatchResult = {
      element: scannedElement || this.elementToScanned(element, context),
      matched: true,
      matchedEvent: best.event,
      matchedRule: best.rule,
      matchScore: best.score,
      variableValues,
      adobeEvents: best.event.adobeEvents || [],
    };

    // Store in history
    this.matchHistory.set(result.element.id, result);

    if (this.debugMode) {
      console.log('TTags SDR Matcher: Matched', context.text?.substring(0, 30), 'to', best.event.name, 'with score', best.score);
    }

    return result;
  }

  /**
   * Evaluate a single rule against a click context
   */
  private evaluateRule(rule: SDRMatchRule, context: ClickContext): { matches: boolean; score: number; matchedCount: number } {
    let matchedCount = 0;
    let totalWeight = 0;
    let matchedWeight = 0;

    for (const condition of rule.conditions) {
      const weight = this.getConditionWeight(condition.type);
      totalWeight += weight;

      if (this.evaluateCondition(condition, context)) {
        matchedCount++;
        matchedWeight += weight;
      }
    }

    // All conditions must match
    const matches = matchedCount === rule.conditions.length;

    // Score based on weighted match + priority
    const score = matches ? (matchedWeight / totalWeight) * 100 * (rule.priority / 100) : 0;

    return { matches, score, matchedCount };
  }

  /**
   * Get weight for a condition type (higher = more specific)
   */
  private getConditionWeight(type: SDRMatchConditionType): number {
    const weights: Record<SDRMatchConditionType, number> = {
      fileExtension: 10,
      id: 9,
      dataAttribute: 8,
      ariaLabel: 7,
      urlPattern: 7,
      class: 6,
      text: 5,
      href: 5,
      parentClass: 4,
      region: 4,
      attribute: 4,
      tagName: 3,
      elementType: 2,
    };
    return weights[type] || 1;
  }

  /**
   * Evaluate a single condition
   */
  private evaluateCondition(condition: SDRMatchCondition, context: ClickContext): boolean {
    const value = this.getContextValue(condition.type, context);
    if (value === undefined || value === null) {
      return condition.operator === 'notExists';
    }

    const pattern = condition.caseSensitive ? condition.value : condition.value.toLowerCase();
    const target = condition.caseSensitive ? String(value) : String(value).toLowerCase();

    switch (condition.operator) {
      case 'equals':
        return target === pattern;
      case 'contains':
        return target.includes(pattern);
      case 'startsWith':
        return target.startsWith(pattern);
      case 'endsWith':
        return target.endsWith(pattern);
      case 'regex':
        try {
          const regex = new RegExp(pattern, condition.caseSensitive ? '' : 'i');
          return regex.test(target);
        } catch {
          return false;
        }
      case 'exists':
        return value !== '' && value !== undefined;
      case 'notExists':
        return value === '' || value === undefined;
      default:
        return false;
    }
  }

  /**
   * Get the value from context for a given condition type
   */
  private getContextValue(type: SDRMatchConditionType, context: ClickContext): string | undefined {
    switch (type) {
      case 'text':
        return context.text;
      case 'href':
        return context.href;
      case 'class':
        return context.classes.join(' ');
      case 'id':
        return context.id;
      case 'tagName':
        return context.tagName;
      case 'ariaLabel':
        return context.ariaLabel;
      case 'region':
        return context.region;
      case 'elementType':
        return context.elementType;
      case 'fileExtension':
        if (!context.href) return undefined;
        const match = context.href.match(/\.([a-z0-9]+)(?:\?|#|$)/i);
        return match ? match[1].toLowerCase() : undefined;
      case 'urlPattern':
        return context.href;
      case 'dataAttribute':
        return Object.entries(context.dataAttributes)
          .map(([k, v]) => `${k}:${v}`)
          .join(' ');
      case 'parentClass':
        return context.element.parentElement?.className || '';
      case 'attribute':
        return Array.from(context.element.attributes)
          .map(a => `${a.name}:${a.value}`)
          .join(' ');
      default:
        return undefined;
    }
  }

  /**
   * Extract click context from an element
   */
  private extractClickContext(element: Element, scanned?: ScannedElement): ClickContext {
    const tagName = element.tagName.toLowerCase();
    const href = element.getAttribute('href') || undefined;
    const text = element.textContent?.trim().substring(0, 200) || '';

    // Extract data attributes
    const dataAttributes: Record<string, string> = {};
    Array.from(element.attributes).forEach(attr => {
      if (attr.name.startsWith('data-')) {
        dataAttributes[attr.name.replace('data-', '')] = attr.value;
      }
    });

    // Determine region
    let region: string | undefined;
    const regionElement = element.closest('header, footer, nav, main, aside, [role="navigation"], [role="banner"], [role="contentinfo"]');
    if (regionElement) {
      region = regionElement.tagName.toLowerCase();
      if (regionElement.getAttribute('role')) {
        region = regionElement.getAttribute('role') || region;
      }
    }

    // Determine element type
    let elementType: ElementType = 'custom';
    if (tagName === 'a') elementType = 'link';
    else if (tagName === 'button' || element.getAttribute('role') === 'button') elementType = 'button';
    else if (tagName === 'form') elementType = 'form';
    else if (tagName === 'input') elementType = 'input';
    else if (tagName === 'video') elementType = 'video';
    else if (tagName === 'img') elementType = 'image';

    return {
      element,
      tagName,
      text,
      href,
      id: element.id || undefined,
      classes: Array.from(element.classList),
      dataAttributes,
      ariaLabel: element.getAttribute('aria-label') || undefined,
      region,
      elementType: scanned?.type || elementType,
    };
  }

  /**
   * Extract variable values based on SDR variable definitions
   */
  private extractVariables(event: SolutionEvent, context: ClickContext): Record<string, unknown> {
    if (!this.solutionDesign) return {};

    const values: Record<string, unknown> = {};

    // Add event identifiers
    values.tealium_event = event.name;
    values.event_name = event.name;

    // Extract page-level variables
    this.extractPageVariables(values);

    // Extract element-level variables
    this.extractElementVariables(values, context);

    // Extract SDR-defined variables
    for (const varId of event.variables) {
      const variable = this.solutionDesign.variables.find(v => v.id === varId);
      if (variable) {
        const value = this.extractVariableValue(variable, context);
        if (value !== undefined && value !== null && value !== '') {
          values[variable.name] = value;
        }
      }
    }

    // Add all variables that have sample values (for testing)
    for (const variable of this.solutionDesign.variables) {
      if (!values[variable.name] && variable.sampleValue) {
        // Try to extract, fall back to sample
        const extracted = this.extractVariableValue(variable, context);
        values[variable.name] = extracted || variable.sampleValue;
      }
    }

    // Add Adobe events
    if (event.adobeEvents && event.adobeEvents.length > 0) {
      values.adobe_events = event.adobeEvents.join(',');
    }

    return values;
  }

  /**
   * Extract a single variable value based on its source configuration
   */
  private extractVariableValue(variable: SolutionVariable, context: ClickContext): unknown {
    const config = variable.sourceConfig;

    switch (variable.source) {
      case 'text':
        return context.text;

      case 'attribute':
        const attrName = config.attributeName || 'data-value';
        return context.element.getAttribute(attrName) || context.dataAttributes[attrName.replace('data-', '')];

      case 'url':
        switch (config.urlPart) {
          case 'pathname':
            return window.location.pathname;
          case 'search':
            return window.location.search;
          case 'hash':
            return window.location.hash;
          case 'hostname':
            return window.location.hostname;
          case 'param':
            const params = new URLSearchParams(window.location.search);
            return params.get(config.paramName || '') || undefined;
          default:
            return window.location.href;
        }

      case 'meta':
        const meta = document.querySelector(`meta[name="${config.metaName}"], meta[property="${config.metaName}"]`);
        return meta?.getAttribute('content');

      case 'cookie':
        const cookies = document.cookie.split(';').map(c => c.trim());
        const cookie = cookies.find(c => c.startsWith(`${config.key}=`));
        return cookie ? cookie.split('=')[1] : undefined;

      case 'localStorage':
        return localStorage.getItem(config.key || '');

      case 'sessionStorage':
        return sessionStorage.getItem(config.key || '');

      case 'dataLayer':
        return (window as any).utag_data?.[config.dataLayerKey || variable.name];

      case 'static':
        return config.staticValue;

      case 'javascript':
        try {
          return new Function('return ' + (config.expression || ''))();
        } catch {
          return undefined;
        }

      default:
        return undefined;
    }
  }

  /**
   * Extract common page-level variables
   */
  private extractPageVariables(values: Record<string, unknown>): void {
    values.page_name = document.title || 'Untitled';
    values.page_url = window.location.href;
    values.page_path = window.location.pathname;
    values.hostname = window.location.hostname;

    const pathParts = window.location.pathname.split('/').filter(Boolean);
    values.channel = pathParts[0] || 'home';
    if (pathParts[0]) values.site_section1 = pathParts[0];
    if (pathParts[1]) values.site_section2 = pathParts[1];
    if (pathParts[2]) values.site_section3 = pathParts[2];
    if (pathParts[3]) values.site_section4 = pathParts[3];

    values.page_type = this.determinePageType();
    values.referrer = document.referrer || '';
    values.hit_timestamp = new Date().toISOString();
  }

  /**
   * Extract element-level variables
   */
  private extractElementVariables(values: Record<string, unknown>, context: ClickContext): void {
    // Link variables
    values.link_text = context.dataAttributes['track-name'] ||
                       context.dataAttributes['analytics-name'] ||
                       context.ariaLabel ||
                       context.text ||
                       'no link text';

    if (context.href) {
      values.link_href = context.href;
    }

    values.link_location = context.region || 'body';

    // Download variables
    if (context.href) {
      const filename = context.href.split('/').pop() || '';
      const ext = filename.split('.').pop()?.toLowerCase();
      if (ext && ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'zip', 'csv'].includes(ext)) {
        values.download_name = filename;
        values.download_type = ext;
      }
    }
  }

  /**
   * Determine page type heuristically
   */
  private determinePageType(): string {
    const path = window.location.pathname.toLowerCase();
    if (path === '/' || path === '') return 'homepage';
    if (path.includes('search')) return 'search_results';
    if (path.includes('product')) return 'product';
    if (path.includes('category')) return 'category';
    if (path.includes('cart')) return 'cart';
    if (path.includes('checkout')) return 'checkout';
    if (path.includes('contact') || path.includes('support')) return 'support';
    if (path.includes('form')) return 'form';
    if (path.includes('article') || path.includes('blog')) return 'article';
    return 'content';
  }

  /**
   * Handle case when no rule matches
   */
  private handleNoMatch(element: Element, context: ClickContext, scanned?: ScannedElement): SDRMatchResult {
    const scannedElement = scanned || this.elementToScanned(element, context);

    // Add to untagged tracking
    const untagged: UntaggedElement = {
      id: generateId('untag'),
      element: scannedElement,
      reason: 'no_sdr_match',
      suggestedEvent: this.suggestEvent(context),
      flaggedAt: Date.now(),
      reviewed: false,
    };
    this.untaggedElements.push(untagged);

    // Return fallback result
    const fallbackEvent = this.solutionDesign?.events.find(e =>
      e.name.includes('generic') || e.name.includes('link_click')
    );

    const variableValues = this.extractVariables(
      fallbackEvent || { id: '', name: 'generic_link_click', displayName: 'Generic Link Click', description: '', tealiumMethod: 'link', triggerType: 'click', variables: [], requiredVariables: [] },
      context
    );

    return {
      element: scannedElement,
      matched: false,
      matchedEvent: fallbackEvent || null,
      matchedRule: null,
      matchScore: 0,
      variableValues,
      adobeEvents: fallbackEvent?.adobeEvents || [],
      fallbackReason: 'No SDR rule matched this element',
    };
  }

  /**
   * Suggest an event based on context
   */
  private suggestEvent(context: ClickContext): string {
    if (context.href?.match(/\.(pdf|doc|xlsx?)$/i)) return 'pdf_download';
    if (context.href?.startsWith('http') && !context.href.includes(window.location.hostname)) return 'exit_link';
    if (context.tagName === 'video' || context.classes.some(c => c.includes('video'))) return 'video_tracking';
    if (context.classes.some(c => c.includes('social') || c.includes('share'))) return 'social_interaction';
    if (context.classes.some(c => c.includes('accordion') || c.includes('faq'))) return 'accordion_click';
    if (context.elementType === 'form') return 'form_submit';
    return 'generic_link_click';
  }

  /**
   * Convert DOM element to ScannedElement format
   */
  private elementToScanned(element: Element, context: ClickContext): ScannedElement {
    const rect = element.getBoundingClientRect();
    return {
      id: generateId('el'),
      type: context.elementType,
      tagName: context.tagName,
      selector: this.generateSelector(element),
      xpath: this.generateXPath(element),
      text: context.text,
      attributes: Object.fromEntries(
        Array.from(element.attributes).map(a => [a.name, a.value])
      ),
      classes: context.classes,
      position: {
        top: rect.top + window.scrollY,
        left: rect.left + window.scrollX,
        width: rect.width,
        height: rect.height,
      },
      isVisible: this.isVisible(element),
      isSelected: false,
      trackingName: context.text.substring(0, 50) || context.tagName,
      eventName: '',
    };
  }

  /**
   * Generate a CSS selector for an element
   */
  private generateSelector(element: Element): string {
    if (element.id) return `#${element.id}`;

    const parts: string[] = [];
    let current: Element | null = element;

    while (current && current !== document.body) {
      let selector = current.tagName.toLowerCase();

      if (current.id) {
        selector = `#${current.id}`;
        parts.unshift(selector);
        break;
      } else if (current.className) {
        const classes = Array.from(current.classList).slice(0, 2).join('.');
        if (classes) selector += `.${classes}`;
      }

      const parentElem: Element | null = current.parentElement;
      if (parentElem) {
        const currentTagName = current.tagName;
        const children: Element[] = Array.prototype.slice.call(parentElem.children);
        const siblings = children.filter(c => c.tagName === currentTagName);
        if (siblings.length > 1) {
          const index = siblings.indexOf(current) + 1;
          selector += `:nth-of-type(${index})`;
        }
      }

      parts.unshift(selector);
      current = current.parentElement;
    }

    return parts.slice(-4).join(' > ');
  }

  /**
   * Generate XPath for an element
   */
  private generateXPath(element: Element): string {
    if (element.id) return `//*[@id="${element.id}"]`;

    const parts: string[] = [];
    let current: Element | null = element;

    while (current && current !== document.body) {
      let part = current.tagName.toLowerCase();

      const parentElem: Element | null = current.parentElement;
      if (parentElem) {
        const currentTagName = current.tagName;
        const children: Element[] = Array.prototype.slice.call(parentElem.children);
        const siblings = children.filter(c => c.tagName === currentTagName);
        if (siblings.length > 1) {
          const index = siblings.indexOf(current) + 1;
          part += `[${index}]`;
        }
      }

      parts.unshift(part);
      current = current.parentElement;
    }

    return '//' + parts.join('/');
  }

  /**
   * Check if element is visible
   */
  private isVisible(element: Element): boolean {
    const style = window.getComputedStyle(element);
    return style.display !== 'none' &&
           style.visibility !== 'hidden' &&
           parseFloat(style.opacity) > 0;
  }

  /**
   * Create a no-match result
   */
  private createNoMatchResult(element: Element, scanned?: ScannedElement, reason?: string): SDRMatchResult {
    const context = this.extractClickContext(element, scanned);
    return {
      element: scanned || this.elementToScanned(element, context),
      matched: false,
      matchedEvent: null,
      matchedRule: null,
      matchScore: 0,
      variableValues: {},
      adobeEvents: [],
      fallbackReason: reason || 'Unknown',
    };
  }

  // ==========================================================================
  // Public Getters
  // ==========================================================================

  getUntaggedElements(): UntaggedElement[] {
    return [...this.untaggedElements];
  }

  getMatchHistory(): Map<string, SDRMatchResult> {
    return new Map(this.matchHistory);
  }

  getEventsUsed(): string[] {
    return Array.from(this.eventsUsed);
  }

  getVariablesUsed(): string[] {
    return Array.from(this.variablesUsed);
  }

  getMatchRules(): SDRMatchRule[] {
    return [...this.matchRules];
  }

  clearTracking(): void {
    this.untaggedElements = [];
    this.matchHistory.clear();
    this.eventsUsed.clear();
    this.variablesUsed.clear();
  }

  /**
   * Add custom match rules
   */
  addMatchRule(rule: SDRMatchRule): void {
    this.matchRules.push(rule);
    this.matchRules.sort((a, b) => b.priority - a.priority);
  }

  /**
   * Remove a match rule
   */
  removeMatchRule(ruleId: string): void {
    this.matchRules = this.matchRules.filter(r => r.id !== ruleId);
  }
}

// Export singleton
export const sdrMatcherService = new SDRMatcherService();

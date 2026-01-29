/**
 * TTags - Data Extractor
 * Extracts variable values from DOM elements, URL, cookies, etc.
 */

import type {
  VariableSource,
  VariableSourceConfig,
  SolutionVariable,
  ExtractionMethod,
  ExtractionConfig,
} from '@shared/types';

// =============================================================================
// Extraction Results
// =============================================================================

export interface ExtractionResult {
  value: string | null;
  source: string;
  success: boolean;
  error?: string;
}

// =============================================================================
// Data Extractor Class
// =============================================================================

export class DataExtractor {
  /**
   * Extract value based on variable configuration
   */
  extractFromConfig(
    variable: SolutionVariable,
    element?: Element | null
  ): ExtractionResult {
    try {
      const value = this.extract(
        variable.source,
        variable.sourceConfig,
        element
      );

      // Apply transform if specified
      const transformed = this.applyTransform(
        value,
        variable.sourceConfig.transform
      );

      // Use fallback if empty
      const finalValue = transformed || variable.sourceConfig.fallbackValue || null;

      return {
        value: finalValue,
        source: variable.source,
        success: finalValue !== null,
      };
    } catch (error) {
      return {
        value: null,
        source: variable.source,
        success: false,
        error: error instanceof Error ? error.message : 'Extraction failed',
      };
    }
  }

  /**
   * Extract value from element using extraction method
   */
  extractFromElement(
    element: Element,
    method: ExtractionMethod,
    config: ExtractionConfig
  ): ExtractionResult {
    try {
      let value: string | null = null;

      switch (method) {
        case 'auto':
          value = this.autoExtract(element);
          break;
        case 'attribute':
          value = element.getAttribute(config.attributeName || '') || null;
          break;
        case 'text':
          value = element.textContent?.trim() || null;
          break;
        case 'computed':
          value = this.extractComputed(element, config.attributeName || '');
          break;
        case 'parent':
          value = this.extractFromRelative(element, 'parent', config);
          break;
        case 'sibling':
          value = this.extractFromRelative(element, 'sibling', config);
          break;
        case 'custom':
          value = this.extractCustom(element, config.expression || '');
          break;
      }

      return {
        value,
        source: method,
        success: value !== null,
      };
    } catch (error) {
      return {
        value: null,
        source: method,
        success: false,
        error: error instanceof Error ? error.message : 'Extraction failed',
      };
    }
  }

  /**
   * Core extraction based on source type
   */
  private extract(
    source: VariableSource,
    config: VariableSourceConfig,
    element?: Element | null
  ): string | null {
    switch (source) {
      case 'static':
        return config.staticValue || null;

      case 'attribute':
        if (!element) return null;
        return element.getAttribute(config.attributeName || '') || null;

      case 'text':
        if (!element) return null;
        return element.textContent?.trim() || null;

      case 'url':
        return this.extractFromUrl(config);

      case 'meta':
        return this.extractFromMeta(config.metaName || '');

      case 'cookie':
        return this.getCookie(config.key || '');

      case 'localStorage':
        return this.getStorage('localStorage', config.key || '');

      case 'sessionStorage':
        return this.getStorage('sessionStorage', config.key || '');

      case 'javascript':
        return this.evaluateExpression(config.expression || '');

      case 'dataLayer':
        return this.getFromDataLayer(config.dataLayerKey || '');

      default:
        return null;
    }
  }

  /**
   * Auto-extract: intelligently determine best value from element
   */
  private autoExtract(element: Element): string | null {
    // Priority order for auto-extraction:
    // 1. data-track-* attributes
    // 2. aria-label
    // 3. title
    // 4. innerText (truncated)
    // 5. id
    // 6. name

    // Check data-track attributes
    const dataAttrs = Array.from(element.attributes)
      .filter(attr => attr.name.startsWith('data-track') || attr.name.startsWith('data-analytics'));
    if (dataAttrs.length > 0) {
      return dataAttrs[0].value;
    }

    // Check aria-label
    const ariaLabel = element.getAttribute('aria-label');
    if (ariaLabel) return ariaLabel.trim();

    // Check title
    const title = element.getAttribute('title');
    if (title) return title.trim();

    // Get text content (truncated)
    const text = element.textContent?.trim();
    if (text && text.length > 0) {
      return text.length > 100 ? text.substring(0, 100) + '...' : text;
    }

    // Check id
    const id = element.id;
    if (id) return id;

    // Check name
    const name = element.getAttribute('name');
    if (name) return name;

    return null;
  }

  /**
   * Extract from URL parts
   */
  private extractFromUrl(config: VariableSourceConfig): string | null {
    const url = new URL(window.location.href);

    switch (config.urlPart) {
      case 'pathname':
        return url.pathname;
      case 'search':
        return url.search;
      case 'hash':
        return url.hash;
      case 'hostname':
        return url.hostname;
      case 'param':
        return url.searchParams.get(config.paramName || '') || null;
      default:
        return url.href;
    }
  }

  /**
   * Extract from meta tag
   */
  private extractFromMeta(name: string): string | null {
    // Try name attribute
    let meta = document.querySelector(`meta[name="${name}"]`);
    if (meta) {
      return meta.getAttribute('content') || null;
    }

    // Try property attribute (for Open Graph)
    meta = document.querySelector(`meta[property="${name}"]`);
    if (meta) {
      return meta.getAttribute('content') || null;
    }

    return null;
  }

  /**
   * Get cookie value
   */
  private getCookie(name: string): string | null {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) {
      return parts.pop()?.split(';').shift() || null;
    }
    return null;
  }

  /**
   * Get from localStorage or sessionStorage
   */
  private getStorage(type: 'localStorage' | 'sessionStorage', key: string): string | null {
    try {
      const storage = type === 'localStorage' ? localStorage : sessionStorage;
      return storage.getItem(key);
    } catch {
      return null;
    }
  }

  /**
   * Evaluate custom JavaScript expression
   */
  private evaluateExpression(expression: string): string | null {
    try {
      // Create a safe evaluation context
      const fn = new Function('document', 'window', 'location', `return ${expression}`);
      const result = fn(document, window, location);
      return result != null ? String(result) : null;
    } catch {
      return null;
    }
  }

  /**
   * Get value from utag_data or window data layer
   */
  private getFromDataLayer(key: string): string | null {
    try {
      // Check utag_data first
      const utagData = (window as unknown as Record<string, unknown>).utag_data as Record<string, unknown> | undefined;
      if (utagData && key in utagData) {
        const value = utagData[key];
        return value != null ? String(value) : null;
      }

      // Check for nested key (e.g., "page.name")
      const parts = key.split('.');
      let current: unknown = utagData;
      for (const part of parts) {
        if (current && typeof current === 'object' && part in (current as Record<string, unknown>)) {
          current = (current as Record<string, unknown>)[part];
        } else {
          return null;
        }
      }

      return current != null ? String(current) : null;
    } catch {
      return null;
    }
  }

  /**
   * Extract computed CSS value
   */
  private extractComputed(element: Element, property: string): string | null {
    try {
      const computed = window.getComputedStyle(element);
      return computed.getPropertyValue(property) || null;
    } catch {
      return null;
    }
  }

  /**
   * Extract from parent or sibling element
   */
  private extractFromRelative(
    element: Element,
    direction: 'parent' | 'sibling',
    config: ExtractionConfig
  ): string | null {
    let target: Element | null = null;

    if (direction === 'parent') {
      if (config.selector) {
        target = element.closest(config.selector);
      } else {
        target = element.parentElement;
      }
    } else {
      // Sibling
      if (config.position === 'before') {
        target = element.previousElementSibling;
      } else {
        target = element.nextElementSibling;
      }

      // If selector provided, search for it
      if (config.selector && target) {
        target = target.matches(config.selector) ? target :
          target.querySelector(config.selector);
      }
    }

    if (!target) return null;

    // Extract from target
    if (config.attributeName) {
      return target.getAttribute(config.attributeName) || null;
    }
    return target.textContent?.trim() || null;
  }

  /**
   * Extract using custom JS expression with element context
   */
  private extractCustom(element: Element, expression: string): string | null {
    try {
      const fn = new Function('el', 'element', 'document', 'window', `return ${expression}`);
      const result = fn(element, element, document, window);
      return result != null ? String(result) : null;
    } catch {
      return null;
    }
  }

  /**
   * Apply transform to extracted value
   */
  private applyTransform(
    value: string | null,
    transform?: 'lowercase' | 'uppercase' | 'trim' | 'slugify' | 'none'
  ): string | null {
    if (!value || !transform || transform === 'none') {
      return value;
    }

    switch (transform) {
      case 'lowercase':
        return value.toLowerCase();
      case 'uppercase':
        return value.toUpperCase();
      case 'trim':
        return value.trim();
      case 'slugify':
        return this.slugify(value);
      default:
        return value;
    }
  }

  /**
   * Convert string to slug
   */
  private slugify(text: string): string {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '_')
      .replace(/^-+|-+$/g, '');
  }

  /**
   * Bulk extract all variables for an element
   */
  extractAll(
    variables: SolutionVariable[],
    element?: Element | null
  ): Record<string, string | null> {
    const result: Record<string, string | null> = {};

    for (const variable of variables) {
      const extraction = this.extractFromConfig(variable, element);
      result[variable.name] = extraction.value;
    }

    return result;
  }

  /**
   * Extract common element data (for auto-mapping)
   */
  extractElementData(element: Element): Record<string, string | null> {
    return {
      element_id: element.id || null,
      element_class: element.className || null,
      element_tag: element.tagName.toLowerCase(),
      element_text: element.textContent?.trim()?.substring(0, 100) || null,
      element_href: element.getAttribute('href') || null,
      element_name: element.getAttribute('name') || null,
      element_type: element.getAttribute('type') || null,
      element_value: (element as HTMLInputElement).value || null,
      element_aria_label: element.getAttribute('aria-label') || null,
      element_title: element.getAttribute('title') || null,
      element_data_track: element.getAttribute('data-track') || null,
      element_data_analytics: element.getAttribute('data-analytics') || null,
    };
  }

  /**
   * Extract page-level data
   */
  extractPageData(): Record<string, string | null> {
    return {
      page_title: document.title || null,
      page_url: window.location.href,
      page_path: window.location.pathname,
      page_hostname: window.location.hostname,
      page_protocol: window.location.protocol.replace(':', ''),
      page_hash: window.location.hash || null,
      page_query: window.location.search || null,
      page_referrer: document.referrer || null,
      page_language: document.documentElement.lang || null,
      meta_description: this.extractFromMeta('description'),
      meta_keywords: this.extractFromMeta('keywords'),
      og_title: this.extractFromMeta('og:title'),
      og_description: this.extractFromMeta('og:description'),
      og_image: this.extractFromMeta('og:image'),
      canonical_url: document.querySelector('link[rel="canonical"]')?.getAttribute('href') || null,
    };
  }
}

// Export singleton instance
export const dataExtractor = new DataExtractor();

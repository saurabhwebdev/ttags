/**
 * TTags - Page Scanner
 * Scans the page for trackable elements
 */

import type {
  ScanOptions,
  ScanResults,
  PageMetadata,
  ScannedElement,
  FormElement,
  FormField,
  ScanSummary,
} from '@shared/types';
import { ELEMENT_SELECTORS, IGNORED_SELECTORS } from '@shared/constants';
import {
  generateSelector,
  generateXPath,
  getElementText,
  isElementVisible,
  getElementPosition,
  generateId,
} from '@shared/utils';

export class PageScanner {
  /**
   * Scan the page and return results
   */
  scan(options: ScanOptions): ScanResults {
    const startTime = performance.now();

    const metadata = this.extractMetadata();
    const elements = this.scanElements(options);
    const summary = this.calculateSummary(elements);

    const endTime = performance.now();

    return {
      metadata,
      elements,
      summary,
      timestamp: Date.now(),
      url: window.location.href,
      scanDuration: Math.round(endTime - startTime),
    };
  }

  /**
   * Extract page metadata
   */
  private extractMetadata(): PageMetadata {
    const canonical = document.querySelector('link[rel="canonical"]');
    const metaDesc = document.querySelector('meta[name="description"]');
    const metaKeywords = document.querySelector('meta[name="keywords"]');

    return {
      pageTitle: document.title || '',
      pageUrl: window.location.href,
      pagePath: window.location.pathname,
      pageHostname: window.location.hostname,
      pageProtocol: window.location.protocol.replace(':', ''),
      pageHash: window.location.hash,
      queryString: window.location.search,
      referrer: document.referrer || '',
      canonicalUrl: canonical?.getAttribute('href') || '',
      metaDescription: metaDesc?.getAttribute('content') || '',
      metaKeywords: metaKeywords?.getAttribute('content') || '',
      language: document.documentElement.lang || 'en',
      charset: document.characterSet || 'UTF-8',
    };
  }

  /**
   * Scan for trackable elements
   */
  private scanElements(options: ScanOptions): ScanResults['elements'] {
    return {
      buttons: options.includeButtons ? this.scanButtons() : [],
      links: options.includeLinks ? this.scanLinks() : [],
      forms: options.includeForms ? this.scanForms() : [],
      images: options.includeImages ? this.scanImages() : [],
      videos: options.includeVideos ? this.scanVideos() : [],
      custom: [],
    };
  }

  /**
   * Scan for buttons
   */
  private scanButtons(): ScannedElement[] {
    const elements: ScannedElement[] = [];
    const seen = new Set<Element>();

    ELEMENT_SELECTORS.buttons.forEach((selector) => {
      try {
        document.querySelectorAll(selector).forEach((el) => {
          if (seen.has(el) || this.shouldIgnore(el)) return;
          seen.add(el);

          const scanned = this.createScannedElement(el, 'button');
          if (scanned) elements.push(scanned);
        });
      } catch {
        // Invalid selector, skip
      }
    });

    return elements;
  }

  /**
   * Scan for links
   */
  private scanLinks(): ScannedElement[] {
    const elements: ScannedElement[] = [];
    const seen = new Set<Element>();

    ELEMENT_SELECTORS.links.forEach((selector) => {
      try {
        document.querySelectorAll(selector).forEach((el) => {
          if (seen.has(el) || this.shouldIgnore(el)) return;

          // Skip internal anchors and javascript: links
          const href = el.getAttribute('href') || '';
          if (href.startsWith('#') || href.startsWith('javascript:')) return;

          seen.add(el);

          const scanned = this.createScannedElement(el, 'link');
          if (scanned) elements.push(scanned);
        });
      } catch {
        // Invalid selector, skip
      }
    });

    return elements;
  }

  /**
   * Scan for forms
   */
  private scanForms(): FormElement[] {
    const elements: FormElement[] = [];

    document.querySelectorAll('form').forEach((form) => {
      if (this.shouldIgnore(form)) return;

      const fields = this.extractFormFields(form);
      const hasFileUpload = form.querySelector('input[type="file"]') !== null;

      const base = this.createScannedElement(form, 'form');
      if (!base) return;

      elements.push({
        ...base,
        fields,
        action: form.action || '',
        method: (form.method || 'GET').toUpperCase(),
        enctype: form.enctype || 'application/x-www-form-urlencoded',
        hasFileUpload,
      });
    });

    return elements;
  }

  /**
   * Extract form fields
   */
  private extractFormFields(form: HTMLFormElement): FormField[] {
    const fields: FormField[] = [];

    form.querySelectorAll('input, select, textarea').forEach((input) => {
      const el = input as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

      // Skip hidden, submit, button, and password fields
      if (
        el instanceof HTMLInputElement &&
        ['hidden', 'submit', 'button', 'reset', 'password'].includes(el.type)
      ) {
        return;
      }

      if (!el.name) return;

      // Find associated label
      const label = this.findLabel(el);

      fields.push({
        name: el.name,
        type: el instanceof HTMLInputElement ? el.type : el.tagName.toLowerCase(),
        id: el.id || '',
        required: el.required,
        placeholder: (el as HTMLInputElement).placeholder || '',
        label: label || '',
      });
    });

    return fields;
  }

  /**
   * Find label for form field
   */
  private findLabel(input: HTMLElement): string {
    // Check for associated label via 'for' attribute
    if (input.id) {
      const label = document.querySelector(`label[for="${input.id}"]`);
      if (label) return label.textContent?.trim() || '';
    }

    // Check for wrapping label
    const parent = input.closest('label');
    if (parent) {
      // Get text excluding the input's own text
      const clone = parent.cloneNode(true) as HTMLElement;
      clone.querySelectorAll('input, select, textarea').forEach((el) => el.remove());
      return clone.textContent?.trim() || '';
    }

    // Check aria-label
    return input.getAttribute('aria-label') || '';
  }

  /**
   * Scan for images (placeholder)
   */
  private scanImages(): ScannedElement[] {
    return [];
  }

  /**
   * Scan for videos (placeholder)
   */
  private scanVideos(): ScannedElement[] {
    return [];
  }

  /**
   * Create a scanned element object
   */
  private createScannedElement(
    el: Element,
    type: ScannedElement['type']
  ): ScannedElement | null {
    if (!isElementVisible(el)) return null;

    const position = getElementPosition(el);
    const attributes: Record<string, string> = {};

    // Extract relevant attributes
    ['id', 'name', 'class', 'href', 'title', 'aria-label', 'data-track', 'data-analytics'].forEach(
      (attr) => {
        const value = el.getAttribute(attr);
        if (value) attributes[attr] = value;
      }
    );

    return {
      id: generateId('el'),
      type,
      tagName: el.tagName.toLowerCase(),
      selector: generateSelector(el),
      xpath: generateXPath(el),
      text: getElementText(el),
      attributes,
      classes: el.className ? el.className.split(/\s+/).filter(Boolean) : [],
      position,
      isVisible: true,
      isSelected: true, // Selected by default
      trackingName: '',
      eventName: type === 'form' ? 'form_submit' : 'click',
    };
  }

  /**
   * Check if element should be ignored
   */
  private shouldIgnore(el: Element): boolean {
    return IGNORED_SELECTORS.some((selector) => {
      try {
        return el.matches(selector);
      } catch {
        return false;
      }
    });
  }

  /**
   * Calculate scan summary
   */
  private calculateSummary(elements: ScanResults['elements']): ScanSummary {
    return {
      totalElements:
        elements.buttons.length +
        elements.links.length +
        elements.forms.length +
        elements.images.length +
        elements.videos.length +
        elements.custom.length,
      buttonCount: elements.buttons.length,
      linkCount: elements.links.length,
      formCount: elements.forms.length,
      imageCount: elements.images.length,
      videoCount: elements.videos.length,
      customCount: elements.custom.length,
    };
  }
}

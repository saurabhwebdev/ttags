/**
 * TTags - Element Highlighter
 * Highlights elements on the page with an overlay
 */

const HIGHLIGHT_CLASS = 'ttags-highlight';
const OVERLAY_ID = 'ttags-highlight-overlay';

export class ElementHighlighter {
  private overlay: HTMLDivElement | null = null;
  private currentElement: Element | null = null;

  /**
   * Highlight an element by selector
   */
  highlight(selector: string, color: string = '#0052CC'): void {
    try {
      const element = document.querySelector(selector);
      if (!element) return;

      this.currentElement = element;
      this.createOverlay(element, color);
    } catch {
      // Invalid selector
    }
  }

  /**
   * Clear all highlights
   */
  clear(): void {
    this.removeOverlay();
    this.currentElement = null;
  }

  /**
   * Create highlight overlay
   */
  private createOverlay(element: Element, color: string): void {
    // Remove existing overlay
    this.removeOverlay();

    const rect = element.getBoundingClientRect();

    // Create overlay element
    this.overlay = document.createElement('div');
    this.overlay.id = OVERLAY_ID;
    this.overlay.style.cssText = `
      position: fixed;
      top: ${rect.top}px;
      left: ${rect.left}px;
      width: ${rect.width}px;
      height: ${rect.height}px;
      background-color: ${color};
      opacity: 0.2;
      pointer-events: none;
      z-index: 2147483647;
      border: 2px solid ${color};
      border-radius: 4px;
      transition: all 0.15s ease;
      box-sizing: border-box;
    `;

    // Create label
    const label = document.createElement('div');
    label.style.cssText = `
      position: absolute;
      top: -24px;
      left: 0;
      background-color: ${color};
      color: white;
      font-size: 11px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      padding: 2px 8px;
      border-radius: 3px;
      white-space: nowrap;
      max-width: 200px;
      overflow: hidden;
      text-overflow: ellipsis;
    `;
    label.textContent = this.getElementLabel(element);
    this.overlay.appendChild(label);

    document.body.appendChild(this.overlay);

    // Add outline to element
    (element as HTMLElement).style.outline = `2px solid ${color}`;
    element.classList.add(HIGHLIGHT_CLASS);
  }

  /**
   * Remove highlight overlay
   */
  private removeOverlay(): void {
    // Remove overlay element
    const existing = document.getElementById(OVERLAY_ID);
    if (existing) {
      existing.remove();
    }
    this.overlay = null;

    // Remove outline from previously highlighted element
    if (this.currentElement) {
      (this.currentElement as HTMLElement).style.outline = '';
      this.currentElement.classList.remove(HIGHLIGHT_CLASS);
    }

    // Also remove any orphaned highlights
    document.querySelectorAll(`.${HIGHLIGHT_CLASS}`).forEach((el) => {
      (el as HTMLElement).style.outline = '';
      el.classList.remove(HIGHLIGHT_CLASS);
    });
  }

  /**
   * Get label text for element
   */
  private getElementLabel(element: Element): string {
    const tag = element.tagName.toLowerCase();
    const id = element.id ? `#${element.id}` : '';
    const className =
      element.className && typeof element.className === 'string'
        ? `.${element.className.split(' ')[0]}`
        : '';

    return `${tag}${id || className}`;
  }
}

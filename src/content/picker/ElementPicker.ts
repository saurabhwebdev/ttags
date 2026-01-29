/**
 * TTags - Element Picker
 * Allows users to click elements on the page to select them
 */

import type { ScannedElement } from '@shared/types';
import {
  generateSelector,
  generateXPath,
  getElementText,
  getElementPosition,
  generateId,
} from '@shared/utils';

const PICKER_OVERLAY_ID = 'ttags-picker-overlay';
const PICKER_INFO_ID = 'ttags-picker-info';

type PickerCallback = (element: ScannedElement) => void;

export class ElementPicker {
  private isActive = false;
  private overlay: HTMLDivElement | null = null;
  private infoPanel: HTMLDivElement | null = null;
  private callback: PickerCallback | null = null;
  private hoveredElement: Element | null = null;

  /**
   * Start element picking mode
   */
  start(callback: PickerCallback): void {
    if (this.isActive) return;

    this.isActive = true;
    this.callback = callback;

    this.createOverlay();
    this.createInfoPanel();
    this.addEventListeners();

    document.body.style.cursor = 'crosshair';
  }

  /**
   * Stop element picking mode
   */
  stop(): void {
    if (!this.isActive) return;

    this.isActive = false;
    this.callback = null;

    this.removeOverlay();
    this.removeInfoPanel();
    this.removeEventListeners();

    document.body.style.cursor = '';
  }

  /**
   * Create picker overlay
   */
  private createOverlay(): void {
    this.overlay = document.createElement('div');
    this.overlay.id = PICKER_OVERLAY_ID;
    this.overlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 0;
      height: 0;
      background-color: rgba(0, 82, 204, 0.15);
      border: 2px solid #0052CC;
      border-radius: 4px;
      pointer-events: none;
      z-index: 2147483646;
      transition: all 0.1s ease;
      box-sizing: border-box;
    `;
    document.body.appendChild(this.overlay);
  }

  /**
   * Create info panel
   */
  private createInfoPanel(): void {
    this.infoPanel = document.createElement('div');
    this.infoPanel.id = PICKER_INFO_ID;
    this.infoPanel.style.cssText = `
      position: fixed;
      bottom: 20px;
      left: 50%;
      transform: translateX(-50%);
      background-color: #1D2125;
      color: #B6C2CF;
      font-size: 12px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      padding: 12px 20px;
      border-radius: 8px;
      box-shadow: 0 4px 24px rgba(0, 0, 0, 0.3);
      z-index: 2147483647;
      max-width: 400px;
      text-align: center;
    `;
    this.infoPanel.innerHTML = `
      <div style="font-weight: 600; color: #fff; margin-bottom: 4px;">
        Element Picker Active
      </div>
      <div style="color: #8C9BAB;">
        Click on any element to select it. Press <kbd style="background: #2C333A; padding: 2px 6px; border-radius: 3px; margin: 0 2px;">Esc</kbd> to cancel.
      </div>
    `;
    document.body.appendChild(this.infoPanel);
  }

  /**
   * Remove overlay
   */
  private removeOverlay(): void {
    if (this.overlay) {
      this.overlay.remove();
      this.overlay = null;
    }
  }

  /**
   * Remove info panel
   */
  private removeInfoPanel(): void {
    if (this.infoPanel) {
      this.infoPanel.remove();
      this.infoPanel = null;
    }
  }

  /**
   * Add event listeners
   */
  private addEventListeners(): void {
    document.addEventListener('mouseover', this.handleMouseOver, true);
    document.addEventListener('mouseout', this.handleMouseOut, true);
    document.addEventListener('click', this.handleClick, true);
    document.addEventListener('keydown', this.handleKeyDown, true);
  }

  /**
   * Remove event listeners
   */
  private removeEventListeners(): void {
    document.removeEventListener('mouseover', this.handleMouseOver, true);
    document.removeEventListener('mouseout', this.handleMouseOut, true);
    document.removeEventListener('click', this.handleClick, true);
    document.removeEventListener('keydown', this.handleKeyDown, true);
  }

  /**
   * Handle mouse over
   */
  private handleMouseOver = (event: MouseEvent): void => {
    if (!this.isActive || !this.overlay) return;

    const target = event.target as Element;

    // Skip our own elements
    if (
      target.id === PICKER_OVERLAY_ID ||
      target.id === PICKER_INFO_ID ||
      target.closest(`#${PICKER_INFO_ID}`)
    ) {
      return;
    }

    this.hoveredElement = target;
    const rect = target.getBoundingClientRect();

    this.overlay.style.top = `${rect.top}px`;
    this.overlay.style.left = `${rect.left}px`;
    this.overlay.style.width = `${rect.width}px`;
    this.overlay.style.height = `${rect.height}px`;

    // Update info panel with element info
    if (this.infoPanel) {
      const tag = target.tagName.toLowerCase();
      const id = target.id ? `#${target.id}` : '';
      const className =
        target.className && typeof target.className === 'string'
          ? `.${target.className.split(' ')[0]}`
          : '';
      const text = getElementText(target).substring(0, 50);

      this.infoPanel.innerHTML = `
        <div style="font-weight: 600; color: #fff; margin-bottom: 4px;">
          ${tag}${id || className}
        </div>
        <div style="color: #8C9BAB; font-size: 11px;">
          ${text ? `"${text}"` : '(no text)'}
        </div>
        <div style="color: #6B778C; margin-top: 8px; font-size: 11px;">
          Click to select • <kbd style="background: #2C333A; padding: 2px 6px; border-radius: 3px;">Esc</kbd> to cancel
        </div>
      `;
    }
  };

  /**
   * Handle mouse out
   */
  private handleMouseOut = (_event: MouseEvent): void => {
    // Keep overlay visible as long as we're over something
  };

  /**
   * Handle click
   */
  private handleClick = (event: MouseEvent): void => {
    if (!this.isActive || !this.hoveredElement) return;

    event.preventDefault();
    event.stopPropagation();

    const element = this.hoveredElement;
    const scanned = this.createScannedElement(element);

    if (scanned && this.callback) {
      this.callback(scanned);
    }

    this.stop();
  };

  /**
   * Handle keydown (Esc to cancel)
   */
  private handleKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') {
      this.stop();
    }
  };

  /**
   * Create scanned element from DOM element
   */
  private createScannedElement(element: Element): ScannedElement | null {
    const position = getElementPosition(element);
    const attributes: Record<string, string> = {};

    ['id', 'name', 'class', 'href', 'title', 'aria-label'].forEach((attr) => {
      const value = element.getAttribute(attr);
      if (value) attributes[attr] = value;
    });

    // Determine element type
    let type: ScannedElement['type'] = 'custom';
    const tag = element.tagName.toLowerCase();

    if (tag === 'button' || tag === 'input' && element.getAttribute('type') === 'submit') {
      type = 'button';
    } else if (tag === 'a') {
      type = 'link';
    } else if (tag === 'form') {
      type = 'form';
    }

    return {
      id: generateId('picked'),
      type,
      tagName: tag,
      selector: generateSelector(element),
      xpath: generateXPath(element),
      text: getElementText(element),
      attributes,
      classes: element.className ? element.className.split(/\s+/).filter(Boolean) : [],
      position,
      isVisible: true,
      isSelected: true,
      trackingName: '',
      eventName: type === 'form' ? 'form_submit' : 'click',
    };
  }
}

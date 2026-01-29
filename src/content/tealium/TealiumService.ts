/**
 * TTags - Tealium Service
 * Handles Tealium utag.js injection and tag firing in content script
 * Uses a page script bridge for MAIN world access
 */

import type {
  TealiumEnvironment,
  FiredTag,
  InterceptedCall,
} from '@shared/types';
import { generateId } from '@shared/utils';

// =============================================================================
// Types
// =============================================================================

interface PageScriptMessage {
  type: string;
  payload: Record<string, unknown>;
  requestId?: string;
}

interface PendingRequest {
  resolve: (value: unknown) => void;
  reject: (reason: Error) => void;
  timeout: ReturnType<typeof setTimeout>;
}

// =============================================================================
// Tealium Service Class
// =============================================================================

export class TealiumService {
  private isPageScriptInjected = false;
  private account = '';
  private profile = '';
  private environment: TealiumEnvironment = 'dev';
  private firedTags: FiredTag[] = [];
  private interceptedCalls: InterceptedCall[] = [];
  private isMonitoring = false;
  private pendingRequests: Map<string, PendingRequest> = new Map();
  private eventListeners: Map<string, { element: Element; handler: EventListener }> = new Map();

  constructor() {
    // Listen for messages from page script
    window.addEventListener('ttags-from-page', ((event: CustomEvent<PageScriptMessage>) => {
      this.handlePageMessage(event.detail);
    }) as EventListener);
  }

  /**
   * Handle messages from the page script (MAIN world)
   */
  private handlePageMessage(message: PageScriptMessage): void {
    const { type, payload, requestId } = message;

    // Handle response to pending request
    if (requestId && this.pendingRequests.has(requestId)) {
      const request = this.pendingRequests.get(requestId)!;
      clearTimeout(request.timeout);
      this.pendingRequests.delete(requestId);
      request.resolve(payload);
      return;
    }

    // Handle unsolicited messages (intercepted calls, etc.)
    switch (type) {
      case 'PAGE_SCRIPT_READY':
        console.log('TTags: Page script is ready');
        break;
      case 'INTERCEPTED_CALL':
        this.handleInterceptedCall(payload);
        break;
    }
  }

  /**
   * Handle intercepted utag call from page script
   */
  private handleInterceptedCall(payload: Record<string, unknown>): void {
    const call: InterceptedCall = {
      id: generateId('int'),
      timestamp: payload.timestamp as number || Date.now(),
      type: payload.type as InterceptedCall['type'],
      data: payload.data as Record<string, unknown>,
      stack: payload.stack as string,
    };

    this.interceptedCalls.push(call);
    this.notifyInterceptedCall(call);
  }

  /**
   * Send message to page script and wait for response
   */
  private sendToPage(type: string, payload: Record<string, unknown> = {}, timeout = 10000): Promise<Record<string, unknown>> {
    return new Promise((resolve, reject) => {
      const requestId = generateId('req');

      const timeoutId = setTimeout(() => {
        this.pendingRequests.delete(requestId);
        reject(new Error(`Request ${type} timed out`));
      }, timeout);

      this.pendingRequests.set(requestId, {
        resolve: resolve as (value: unknown) => void,
        reject,
        timeout: timeoutId,
      });

      window.dispatchEvent(
        new CustomEvent('ttags-to-page', {
          detail: { type, payload, requestId },
        })
      );
    });
  }

  /**
   * Inject the page script into MAIN world via background script
   * This bypasses CSP by using chrome.scripting.executeScript
   */
  private async injectPageScript(): Promise<boolean> {
    if (this.isPageScriptInjected) return true;

    try {
      // Request background script to inject page script with MAIN world access
      const response = await chrome.runtime.sendMessage({
        type: 'INJECT_PAGE_SCRIPT',
        payload: {},
        timestamp: Date.now(),
        source: 'content',
      });

      if (response?.success) {
        this.isPageScriptInjected = true;
        console.log('TTags: Page script injected via background script');
        return true;
      } else {
        console.error('TTags: Failed to inject page script:', response?.error);
        return false;
      }
    } catch (error) {
      console.error('TTags: Error requesting page script injection:', error);
      return false;
    }
  }

  /**
   * Get Tealium utag.js URL
   */
  private getUtagUrl(): string {
    return `https://tags.tiqcdn.com/utag/${this.account}/${this.profile}/${this.environment}/utag.js`;
  }

  /**
   * Check if Tealium is already loaded on the page
   */
  async checkStatus(): Promise<{ isLoaded: boolean; info: { account: string; profile: string; environment: string } | null; isMonitoring: boolean }> {
    await this.injectPageScript();

    try {
      const response = await this.sendToPage('CHECK_STATUS');
      return {
        isLoaded: response.isLoaded as boolean,
        info: response.info as { account: string; profile: string; environment: string } | null,
        isMonitoring: response.isMonitoring as boolean,
      };
    } catch {
      return { isLoaded: false, info: null, isMonitoring: false };
    }
  }

  /**
   * Inject Tealium utag.js onto the page
   */
  async inject(
    account: string,
    profile: string,
    environment: TealiumEnvironment
  ): Promise<boolean> {
    console.log('TTags: Starting Tealium injection...', { account, profile, environment });

    // Validate inputs
    if (!account || !profile) {
      console.error('TTags: Missing account or profile');
      throw new Error('Account and profile are required');
    }

    // Inject page script first
    await this.injectPageScript();

    // Wait a bit for page script to initialize
    await new Promise(resolve => setTimeout(resolve, 100));

    // Check if already loaded with same config
    const status = await this.checkStatus();
    if (status.isLoaded) {
      console.log('TTags: Tealium already exists on page', status.info);
      if (
        status.info?.account === account &&
        status.info?.profile === profile
      ) {
        this.account = account;
        this.profile = profile;
        this.environment = environment;
        console.log('TTags: Reusing existing Tealium instance');
        return true;
      }
    }

    this.account = account;
    this.profile = profile;
    this.environment = environment;

    const utagUrl = this.getUtagUrl();
    console.log('TTags: Loading utag.js from:', utagUrl);

    try {
      const response = await this.sendToPage('LOAD_UTAG', { url: utagUrl }, 15000);

      if (response.success) {
        console.log('TTags: Tealium loaded successfully');
        return true;
      } else {
        throw new Error(response.error as string || 'Failed to load utag.js');
      }
    } catch (error) {
      console.error('TTags: Failed to inject Tealium', error);
      throw error;
    }
  }

  /**
   * Fire utag.link() call
   */
  async fireLink(
    data: Record<string, unknown>,
    eventName?: string,
    elementSelector?: string
  ): Promise<FiredTag> {
    const tag: FiredTag = {
      id: generateId('tag'),
      timestamp: Date.now(),
      method: 'link',
      eventName: eventName || String(data.event_name || data.tealium_event || 'link'),
      data: { ...data },
      elementSelector,
      success: false,
    };

    try {
      await this.injectPageScript();

      const response = await this.sendToPage('FIRE_LINK', {
        data,
        eventName: tag.eventName,
      });

      tag.success = response.success as boolean;
      if (!tag.success) {
        tag.error = response.error as string;
      }
      console.log('TTags: Fired utag.link', response);
    } catch (error) {
      tag.error = error instanceof Error ? error.message : 'Unknown error';
      console.error('TTags: Error firing utag.link', error);
    }

    this.firedTags.push(tag);
    this.notifyTagFired(tag);
    return tag;
  }

  /**
   * Fire utag.view() call
   */
  async fireView(data: Record<string, unknown>, eventName?: string): Promise<FiredTag> {
    const tag: FiredTag = {
      id: generateId('tag'),
      timestamp: Date.now(),
      method: 'view',
      eventName: eventName || String(data.page_name || data.tealium_event || 'view'),
      data: { ...data },
      success: false,
    };

    try {
      await this.injectPageScript();

      const response = await this.sendToPage('FIRE_VIEW', {
        data,
        eventName: tag.eventName,
      });

      tag.success = response.success as boolean;
      if (!tag.success) {
        tag.error = response.error as string;
      }
      console.log('TTags: Fired utag.view', response);
    } catch (error) {
      tag.error = error instanceof Error ? error.message : 'Unknown error';
      console.error('TTags: Error firing utag.view', error);
    }

    this.firedTags.push(tag);
    this.notifyTagFired(tag);
    return tag;
  }

  /**
   * Start monitoring all utag calls
   */
  async startMonitoring(): Promise<boolean> {
    try {
      await this.injectPageScript();

      const response = await this.sendToPage('START_MONITORING');
      this.isMonitoring = response.monitoring as boolean || response.success as boolean;
      console.log('TTags: Monitoring started:', this.isMonitoring);
      return this.isMonitoring;
    } catch (error) {
      console.error('TTags: Failed to start monitoring', error);
      return false;
    }
  }

  /**
   * Stop monitoring utag calls
   */
  async stopMonitoring(): Promise<void> {
    try {
      await this.sendToPage('STOP_MONITORING');
      this.isMonitoring = false;
      console.log('TTags: Monitoring stopped');
    } catch (error) {
      console.error('TTags: Failed to stop monitoring', error);
    }
  }

  /**
   * Attach click listener to element for tracking
   */
  attachListener(
    elementSelector: string,
    eventName: string,
    getData: () => Record<string, unknown>
  ): string {
    const element = document.querySelector(elementSelector);
    if (!element) {
      console.warn(`TTags: Element not found: ${elementSelector}`);
      return '';
    }

    const listenerId = generateId('listener');

    const handler = (event: Event) => {
      event.preventDefault();
      const data = getData();
      this.fireLink(data, eventName, elementSelector);

      // Continue with original action after a short delay
      setTimeout(() => {
        if (element.tagName === 'A') {
          const href = (element as HTMLAnchorElement).href;
          if (href) window.location.href = href;
        } else if (element.tagName === 'BUTTON' || element.tagName === 'INPUT') {
          const form = (element as HTMLElement).closest('form');
          if (form) form.submit();
        }
      }, 100);
    };

    element.addEventListener('click', handler);
    this.eventListeners.set(listenerId, { element, handler });

    console.log(`TTags: Attached listener to ${elementSelector} for event ${eventName}`);
    return listenerId;
  }

  /**
   * Detach a specific listener
   */
  detachListener(listenerId: string): void {
    const listener = this.eventListeners.get(listenerId);
    if (listener) {
      listener.element.removeEventListener('click', listener.handler);
      this.eventListeners.delete(listenerId);
      console.log(`TTags: Detached listener ${listenerId}`);
    }
  }

  /**
   * Detach all listeners
   */
  detachAllListeners(): void {
    this.eventListeners.forEach((listener, id) => {
      listener.element.removeEventListener('click', listener.handler);
      console.log(`TTags: Detached listener ${id}`);
    });
    this.eventListeners.clear();
  }

  /**
   * Get all fired tags
   */
  getFiredTags(): FiredTag[] {
    return [...this.firedTags];
  }

  /**
   * Get all intercepted calls
   */
  getInterceptedCalls(): InterceptedCall[] {
    return [...this.interceptedCalls];
  }

  /**
   * Clear fired tags history
   */
  clearFiredTags(): void {
    this.firedTags = [];
  }

  /**
   * Clear intercepted calls history
   */
  clearInterceptedCalls(): void {
    this.interceptedCalls = [];
  }

  /**
   * Get current utag_data
   */
  async getUtagData(): Promise<Record<string, unknown> | null> {
    try {
      await this.injectPageScript();
      const response = await this.sendToPage('GET_UTAG_DATA');
      return response.data as Record<string, unknown> | null;
    } catch {
      return null;
    }
  }

  /**
   * Set utag_data values
   */
  async setUtagData(data: Record<string, unknown>): Promise<void> {
    try {
      await this.injectPageScript();
      await this.sendToPage('SET_UTAG_DATA', { data });
      console.log('TTags: Updated utag_data', data);
    } catch (error) {
      console.error('TTags: Failed to set utag_data', error);
    }
  }

  /**
   * Get service status
   */
  async getStatus(): Promise<{
    isLoaded: boolean;
    isMonitoring: boolean;
    account: string;
    profile: string;
    environment: string;
    firedTagsCount: number;
    interceptedCallsCount: number;
    activeListeners: number;
  }> {
    const pageStatus = await this.checkStatus();

    return {
      isLoaded: pageStatus.isLoaded,
      isMonitoring: pageStatus.isMonitoring,
      account: this.account || pageStatus.info?.account || '',
      profile: this.profile || pageStatus.info?.profile || '',
      environment: this.environment || pageStatus.info?.environment || '',
      firedTagsCount: this.firedTags.length,
      interceptedCallsCount: this.interceptedCalls.length,
      activeListeners: this.eventListeners.size,
    };
  }

  /**
   * Notify about fired tag (sends message to popup)
   */
  private notifyTagFired(tag: FiredTag): void {
    try {
      chrome.runtime.sendMessage({
        type: 'TAG_FIRED',
        payload: { tag },
        timestamp: Date.now(),
        source: 'content',
      });
    } catch {
      // Popup might not be open
    }
  }

  /**
   * Notify about intercepted call (sends message to popup)
   */
  private notifyInterceptedCall(call: InterceptedCall): void {
    try {
      chrome.runtime.sendMessage({
        type: 'CALL_INTERCEPTED',
        payload: { call },
        timestamp: Date.now(),
        source: 'content',
      });
    } catch {
      // Popup might not be open
    }
  }
}

// Export singleton instance
export const tealiumService = new TealiumService();

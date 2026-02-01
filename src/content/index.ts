/**
 * TTags - Content Script
 * Handles page scanning, element picking, and Tealium tagging
 */

import { createMessageListener } from '@shared/messaging';
import { PageScanner } from './scanner/PageScanner';
import { ElementHighlighter } from './overlay/ElementHighlighter';
import { ElementPicker } from './picker/ElementPicker';
import { TealiumService } from './tealium/TealiumService';
import { AutoEnrichService } from './tealium/AutoEnrichService';
import { DataExtractor } from '../core/extractors/DataExtractor';
import type { ScannedElement, TealiumEnvironment, SolutionVariable, SolutionDesign } from '@shared/types';

// Initialize services
const scanner = new PageScanner();
const highlighter = new ElementHighlighter();
const picker = new ElementPicker();
const tealiumService = new TealiumService();
const autoEnrichService = new AutoEnrichService();
const dataExtractor = new DataExtractor();

// Handle messages from popup
createMessageListener({
  PING: () => {
    return { status: 'ok' };
  },

  SCAN_PAGE: (payload) => {
    try {
      // payload IS the options object directly
      const options = payload as Parameters<typeof scanner.scan>[0];
      const results = scanner.scan(options);
      return { results };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Scan failed';
      return { error: message };
    }
  },

  START_PICKER: () => {
    picker.start((element: ScannedElement) => {
      chrome.runtime.sendMessage({
        type: 'ELEMENT_PICKED',
        payload: { element },
        timestamp: Date.now(),
        source: 'content',
      });
    });
    return { status: 'picking' };
  },

  STOP_PICKER: () => {
    picker.stop();
    return { status: 'stopped' };
  },

  HIGHLIGHT_ELEMENT: (payload) => {
    try {
      const { selector, color } = payload as { selector: string; color?: string };
      highlighter.highlight(selector, color);
      return { status: 'highlighted' };
    } catch {
      return { status: 'not_found' };
    }
  },

  CLEAR_HIGHLIGHTS: () => {
    highlighter.clear();
    return { status: 'cleared' };
  },

  GET_PAGE_STATE: () => {
    return {
      url: window.location.href,
      title: document.title,
      readyState: document.readyState,
    };
  },

  // ==========================================================================
  // Tealium Injection & Tagging
  // ==========================================================================

  INJECT_TEALIUM: async (payload) => {
    try {
      const { account, profile, environment } = payload as {
        account: string;
        profile: string;
        environment: TealiumEnvironment;
      };

      const success = await tealiumService.inject(account, profile, environment);
      const status = await tealiumService.getStatus();
      return {
        success,
        status,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Injection failed',
      };
    }
  },

  GET_TEALIUM_STATUS: async () => {
    const status = await tealiumService.getStatus();
    const pageStatus = await tealiumService.checkStatus();
    const utagData = await tealiumService.getUtagData();
    return {
      status,
      existingTealium: pageStatus.info,
      utagData,
    };
  },

  FIRE_TAG: async (payload) => {
    try {
      const { method, data, eventName, elementSelector } = payload as {
        method: 'link' | 'view';
        data: Record<string, unknown>;
        eventName?: string;
        elementSelector?: string;
      };

      let tag;
      if (method === 'link') {
        tag = await tealiumService.fireLink(data, eventName, elementSelector);
      } else {
        tag = await tealiumService.fireView(data, eventName);
      }

      return { success: tag.success, tag };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Tag firing failed',
      };
    }
  },

  START_MONITORING: async () => {
    const success = await tealiumService.startMonitoring();
    return { status: success ? 'monitoring' : 'failed' };
  },

  STOP_MONITORING: async () => {
    await tealiumService.stopMonitoring();
    return { status: 'stopped' };
  },

  GET_FIRED_TAGS: () => {
    return {
      firedTags: tealiumService.getFiredTags(),
      interceptedCalls: tealiumService.getInterceptedCalls(),
    };
  },

  CLEAR_TAG_HISTORY: () => {
    tealiumService.clearFiredTags();
    tealiumService.clearInterceptedCalls();
    return { status: 'cleared' };
  },

  SET_UTAG_DATA: async (payload) => {
    try {
      const { data } = payload as { data: Record<string, unknown> };
      await tealiumService.setUtagData(data);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to set utag_data',
      };
    }
  },

  ATTACH_LISTENER: (payload) => {
    try {
      const { selector, eventName, variableData } = payload as {
        selector: string;
        eventName: string;
        variableData: Record<string, unknown>;
      };

      const listenerId = tealiumService.attachListener(
        selector,
        eventName,
        () => variableData
      );

      return { success: !!listenerId, listenerId };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to attach listener',
      };
    }
  },

  DETACH_LISTENER: (payload) => {
    const { listenerId } = payload as { listenerId: string };
    tealiumService.detachListener(listenerId);
    return { status: 'detached' };
  },

  DETACH_ALL_LISTENERS: () => {
    tealiumService.detachAllListeners();
    return { status: 'all_detached' };
  },

  // ==========================================================================
  // Data Extraction
  // ==========================================================================

  EXTRACT_DATA: (payload) => {
    try {
      const { selector, variables } = payload as {
        selector?: string;
        variables: SolutionVariable[];
      };

      const element = selector ? document.querySelector(selector) : null;
      const data = dataExtractor.extractAll(variables, element);
      const pageData = dataExtractor.extractPageData();
      const elementData = element ? dataExtractor.extractElementData(element) : null;

      return {
        success: true,
        data,
        pageData,
        elementData,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Extraction failed',
      };
    }
  },

  GET_ELEMENT_DATA: (payload) => {
    try {
      const { selector } = payload as { selector: string };
      const element = document.querySelector(selector);

      if (!element) {
        return { success: false, error: 'Element not found' };
      }

      return {
        success: true,
        data: dataExtractor.extractElementData(element),
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get element data',
      };
    }
  },

  GET_PAGE_DATA: () => {
    return {
      success: true,
      data: dataExtractor.extractPageData(),
    };
  },

  // ==========================================================================
  // Auto-Enrich (SDR-based automatic data population)
  // ==========================================================================

  START_AUTO_ENRICH: (payload) => {
    try {
      const { solutionDesign } = payload as { solutionDesign: SolutionDesign };
      autoEnrichService.start(solutionDesign);
      return { success: true, status: 'started' };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to start auto-enrich',
      };
    }
  },

  STOP_AUTO_ENRICH: () => {
    autoEnrichService.stop();
    return { success: true, status: 'stopped' };
  },

  GET_AUTO_ENRICH_STATUS: () => {
    return {
      isEnabled: autoEnrichService.isEnabled(),
    };
  },

  // ==========================================================================
  // Reporting & Analytics
  // ==========================================================================

  GET_TAGGING_REPORT: () => {
    try {
      const report = autoEnrichService.getReport();
      return { success: true, report };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get report',
      };
    }
  },

  GET_UNTAGGED_ELEMENTS: () => {
    try {
      const untagged = autoEnrichService.getUntaggedElements();
      return { success: true, untagged };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get untagged elements',
      };
    }
  },

  GET_MATCH_RULES: () => {
    try {
      const rules = autoEnrichService.getMatchRules();
      return { success: true, rules };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get match rules',
      };
    }
  },

  CLEAR_TRACKING: () => {
    autoEnrichService.clearTracking();
    return { success: true };
  },
});

// Log initialization
console.log('TTags: Content script loaded');

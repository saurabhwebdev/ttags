/**
 * TTags - Background Service Worker
 * Handles extension lifecycle, cross-tab communication, and privileged script injection
 */

import { createMessageListener } from '@shared/messaging';

// The page script code that runs in MAIN world
const PAGE_SCRIPT_CODE = `
(function() {
  'use strict';

  // Prevent duplicate injection
  if (window.__ttags_page_script_loaded) return;
  window.__ttags_page_script_loaded = true;

  // Send message to content script
  function sendToContentScript(type, payload, requestId) {
    window.dispatchEvent(
      new CustomEvent('ttags-from-page', {
        detail: { type: type, payload: payload, requestId: requestId },
      })
    );
  }

  // Load utag.js script
  function loadUtag(url, requestId) {
    // Set up config to prevent auto view
    window.utag_cfg_ovrd = window.utag_cfg_ovrd || {};
    window.utag_cfg_ovrd.noview = true;

    var script = document.createElement('script');
    script.src = url;
    script.async = true;

    script.onload = function() {
      console.log('TTags: utag.js loaded in MAIN world');
      sendToContentScript('UTAG_LOADED', { success: true }, requestId);
    };

    script.onerror = function() {
      console.error('TTags: Failed to load utag.js');
      sendToContentScript('UTAG_LOADED', { success: false, error: 'Script load failed' }, requestId);
    };

    document.head.appendChild(script);
  }

  // Check if utag is loaded
  function checkUtagStatus(requestId) {
    var isLoaded = typeof window.utag !== 'undefined' && typeof window.utag.link === 'function';

    var info = null;
    if (isLoaded && window.utag && window.utag.cfg) {
      var cfg = window.utag.cfg;
      info = {
        account: cfg.account || '',
        profile: cfg.profile || '',
        environment: cfg.env || '',
      };
    }

    sendToContentScript('UTAG_STATUS', {
      isLoaded: isLoaded,
      info: info,
      isMonitoring: !!window.__ttags_monitoring,
    }, requestId);
  }

  // Fire utag.link
  function fireLink(data, eventName, requestId) {
    if (!window.utag || !window.utag.link) {
      sendToContentScript('TAG_RESULT', {
        success: false,
        error: 'utag.link not available',
        method: 'link',
        eventName: eventName,
      }, requestId);
      return;
    }

    try {
      var enrichedData = Object.assign({}, data, {
        ttags_timestamp: Date.now(),
        ttags_source: 'ttags_extension',
      });

      window.utag.link(enrichedData);
      console.log('TTags: Fired utag.link', enrichedData);

      sendToContentScript('TAG_RESULT', {
        success: true,
        method: 'link',
        eventName: eventName,
        data: enrichedData,
      }, requestId);
    } catch (error) {
      sendToContentScript('TAG_RESULT', {
        success: false,
        error: error.message || 'Unknown error',
        method: 'link',
        eventName: eventName,
      }, requestId);
    }
  }

  // Fire utag.view
  function fireView(data, eventName, requestId) {
    if (!window.utag || !window.utag.view) {
      sendToContentScript('TAG_RESULT', {
        success: false,
        error: 'utag.view not available',
        method: 'view',
        eventName: eventName,
      }, requestId);
      return;
    }

    try {
      var enrichedData = Object.assign({}, data, {
        ttags_timestamp: Date.now(),
        ttags_source: 'ttags_extension',
      });

      window.utag.view(enrichedData);
      console.log('TTags: Fired utag.view', enrichedData);

      sendToContentScript('TAG_RESULT', {
        success: true,
        method: 'view',
        eventName: eventName,
        data: enrichedData,
      }, requestId);
    } catch (error) {
      sendToContentScript('TAG_RESULT', {
        success: false,
        error: error.message || 'Unknown error',
        method: 'view',
        eventName: eventName,
      }, requestId);
    }
  }

  // Start monitoring utag calls
  function startMonitoring(requestId) {
    if (!window.utag) {
      sendToContentScript('MONITORING_RESULT', {
        success: false,
        error: 'utag not loaded',
      }, requestId);
      return;
    }

    if (window.__ttags_monitoring) {
      sendToContentScript('MONITORING_RESULT', {
        success: true,
        message: 'Already monitoring',
      }, requestId);
      return;
    }

    // Store original methods
    window.__ttags_originalLink = window.utag.link;
    window.__ttags_originalView = window.utag.view;

    // Intercept utag.link
    window.utag.link = function(data, callback) {
      console.log('TTags: Intercepted utag.link', data);
      sendToContentScript('INTERCEPTED_CALL', {
        type: 'utag.link',
        data: Object.assign({}, data),
        timestamp: Date.now(),
        stack: new Error().stack,
      });

      // Call original
      if (window.__ttags_originalLink) {
        window.__ttags_originalLink.call(window.utag, data, callback);
      }
    };

    // Intercept utag.view
    window.utag.view = function(data, callback) {
      console.log('TTags: Intercepted utag.view', data);
      sendToContentScript('INTERCEPTED_CALL', {
        type: 'utag.view',
        data: Object.assign({}, data),
        timestamp: Date.now(),
        stack: new Error().stack,
      });

      // Call original
      if (window.__ttags_originalView) {
        window.__ttags_originalView.call(window.utag, data, callback);
      }
    };

    window.__ttags_monitoring = true;
    console.log('TTags: Started monitoring utag calls');

    sendToContentScript('MONITORING_RESULT', {
      success: true,
      monitoring: true,
    }, requestId);
  }

  // Stop monitoring
  function stopMonitoring(requestId) {
    if (!window.__ttags_monitoring || !window.utag) {
      sendToContentScript('MONITORING_RESULT', {
        success: true,
        monitoring: false,
      }, requestId);
      return;
    }

    // Restore original methods
    if (window.__ttags_originalLink) {
      window.utag.link = window.__ttags_originalLink;
    }
    if (window.__ttags_originalView) {
      window.utag.view = window.__ttags_originalView;
    }

    window.__ttags_monitoring = false;
    console.log('TTags: Stopped monitoring utag calls');

    sendToContentScript('MONITORING_RESULT', {
      success: true,
      monitoring: false,
    }, requestId);
  }

  // Get utag_data
  function getUtagData(requestId) {
    sendToContentScript('UTAG_DATA', {
      data: window.utag_data ? Object.assign({}, window.utag_data) : null,
    }, requestId);
  }

  // Set utag_data
  function setUtagData(data, requestId) {
    window.utag_data = window.utag_data || {};
    Object.assign(window.utag_data, data);
    console.log('TTags: Updated utag_data', window.utag_data);

    sendToContentScript('UTAG_DATA_SET', {
      success: true,
      data: window.utag_data,
    }, requestId);
  }

  // Auto-enrich: Update utag_data with SDR data before tag fires
  function autoEnrich(data, eventType, requestId) {
    window.utag_data = window.utag_data || {};

    // Merge extracted data into utag_data
    Object.keys(data).forEach(function(key) {
      if (data[key] !== null && data[key] !== undefined && data[key] !== '') {
        window.utag_data[key] = data[key];
      }
    });

    console.log('TTags: Auto-enriched utag_data for event:', eventType, data);

    sendToContentScript('AUTO_ENRICH_DONE', {
      success: true,
      eventType: eventType,
      enrichedData: data,
    }, requestId);
  }

  // Fire utag.link with enriched data directly (for auto-enrich)
  function fireLinkWithData(data, eventType, requestId) {
    if (!window.utag || !window.utag.link) {
      console.warn('TTags: utag.link not available, updating utag_data only');
      autoEnrich(data, eventType, requestId);
      return;
    }

    // First update utag_data
    window.utag_data = window.utag_data || {};
    Object.keys(data).forEach(function(key) {
      if (data[key] !== null && data[key] !== undefined && data[key] !== '') {
        window.utag_data[key] = data[key];
      }
    });

    // Then fire utag.link with all the data
    try {
      var enrichedData = Object.assign({}, window.utag_data, data, {
        tealium_event: eventType,
        event_name: eventType,
        ttags_timestamp: Date.now(),
        ttags_source: 'ttags_auto_enrich',
      });

      console.log('TTags: Firing utag.link with enriched data:', enrichedData);
      window.utag.link(enrichedData);

      sendToContentScript('AUTO_ENRICH_FIRED', {
        success: true,
        eventType: eventType,
        method: 'link',
        data: enrichedData,
      }, requestId);
    } catch (error) {
      console.error('TTags: Error firing utag.link:', error);
      sendToContentScript('AUTO_ENRICH_FIRED', {
        success: false,
        error: error.message,
        eventType: eventType,
      }, requestId);
    }
  }

  // Fire utag.view with enriched data directly (for auto-enrich page loads)
  function fireViewWithData(data, eventType, requestId) {
    if (!window.utag || !window.utag.view) {
      console.warn('TTags: utag.view not available, updating utag_data only');
      autoEnrich(data, eventType, requestId);
      return;
    }

    // First update utag_data
    window.utag_data = window.utag_data || {};
    Object.keys(data).forEach(function(key) {
      if (data[key] !== null && data[key] !== undefined && data[key] !== '') {
        window.utag_data[key] = data[key];
      }
    });

    // Then fire utag.view with all the data
    try {
      var enrichedData = Object.assign({}, window.utag_data, data, {
        tealium_event: eventType,
        event_name: eventType,
        ttags_timestamp: Date.now(),
        ttags_source: 'ttags_auto_enrich',
      });

      console.log('TTags: Firing utag.view with enriched data:', enrichedData);
      window.utag.view(enrichedData);

      sendToContentScript('AUTO_ENRICH_FIRED', {
        success: true,
        eventType: eventType,
        method: 'view',
        data: enrichedData,
      }, requestId);
    } catch (error) {
      console.error('TTags: Error firing utag.view:', error);
      sendToContentScript('AUTO_ENRICH_FIRED', {
        success: false,
        error: error.message,
        eventType: eventType,
      }, requestId);
    }
  }

  // Listen for messages from content script
  window.addEventListener('ttags-to-page', function(event) {
    var detail = event.detail;
    var type = detail.type;
    var payload = detail.payload || {};
    var requestId = detail.requestId;

    switch (type) {
      case 'LOAD_UTAG':
        loadUtag(payload.url, requestId);
        break;
      case 'CHECK_STATUS':
        checkUtagStatus(requestId);
        break;
      case 'FIRE_LINK':
        fireLink(payload.data, payload.eventName, requestId);
        break;
      case 'FIRE_VIEW':
        fireView(payload.data, payload.eventName, requestId);
        break;
      case 'START_MONITORING':
        startMonitoring(requestId);
        break;
      case 'STOP_MONITORING':
        stopMonitoring(requestId);
        break;
      case 'GET_UTAG_DATA':
        getUtagData(requestId);
        break;
      case 'SET_UTAG_DATA':
        setUtagData(payload.data, requestId);
        break;
      case 'AUTO_ENRICH':
        autoEnrich(payload.data, payload.eventType, requestId);
        break;
      case 'FIRE_LINK_WITH_DATA':
        fireLinkWithData(payload.data, payload.eventType, requestId);
        break;
      case 'FIRE_VIEW_WITH_DATA':
        fireViewWithData(payload.data, payload.eventType, requestId);
        break;
      default:
        console.warn('TTags: Unknown message type:', type);
    }
  });

  // Signal that page script is ready
  sendToContentScript('PAGE_SCRIPT_READY', { timestamp: Date.now() });
  console.log('TTags: Page script initialized in MAIN world');
})();
`;

// Handle installation
chrome.runtime.onInstalled.addListener((details) => {
  console.log('TTags: Extension installed', details.reason);

  if (details.reason === 'install') {
    // First time installation
    console.log('TTags: Welcome! Extension installed successfully.');
  } else if (details.reason === 'update') {
    // Extension updated
    console.log('TTags: Extension updated to version', chrome.runtime.getManifest().version);
  }
});

// Handle messages
createMessageListener({
  // Forward element picked events to popup
  ELEMENT_PICKED: (payload, _sender) => {
    // Forward to popup if it's open
    chrome.runtime.sendMessage({
      type: 'ELEMENT_PICKED',
      payload,
      timestamp: Date.now(),
      source: 'background',
    }).catch(() => {
      // Popup might not be open, ignore error
    });
    return { received: true };
  },

  // Handle any background-specific tasks
  PING: () => {
    return { status: 'background_ok' };
  },

  // Inject page script into MAIN world (bypasses CSP)
  INJECT_PAGE_SCRIPT: async (_payload, sender) => {
    const tabId = sender.tab?.id;
    if (!tabId) {
      return { success: false, error: 'No tab ID' };
    }

    try {
      await chrome.scripting.executeScript({
        target: { tabId },
        world: 'MAIN',
        func: (code: string) => {
          const script = document.createElement('script');
          script.textContent = code;
          document.documentElement.appendChild(script);
          script.remove();
        },
        args: [PAGE_SCRIPT_CODE],
      });

      console.log('TTags: Page script injected via chrome.scripting API');
      return { success: true };
    } catch (error) {
      console.error('TTags: Failed to inject page script', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Injection failed',
      };
    }
  },
});

// Handle extension icon click (open popup)
chrome.action.onClicked.addListener((tab) => {
  // Popup is set in manifest, so this won't fire unless popup is disabled
  console.log('TTags: Icon clicked on tab', tab.id);
});

// Log service worker start
console.log('TTags: Background service worker started');

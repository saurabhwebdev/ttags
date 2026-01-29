/**
 * TTags - Message Bus
 * Communication layer between popup, content scripts, and background service
 */

import type { Message, MessageType } from '../types';
import { generateId } from '../utils';

// =============================================================================
// Message Factory
// =============================================================================

/**
 * Create a typed message object
 */
export function createMessage<T>(
  type: MessageType,
  payload: T,
  source: 'popup' | 'content' | 'background'
): Message<T> {
  return {
    type,
    payload,
    timestamp: Date.now(),
    source,
    id: generateId('msg'),
  };
}

// =============================================================================
// Message Sender
// =============================================================================

/**
 * Send message to content script in active tab
 */
export async function sendToContentScript<T, R = unknown>(
  type: MessageType,
  payload: T
): Promise<R> {
  return new Promise((resolve, reject) => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs[0];
      if (!tab?.id) {
        reject(new Error('No active tab found'));
        return;
      }

      const message = createMessage(type, payload, 'popup');

      chrome.tabs.sendMessage(tab.id, message, (response) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }
        resolve(response as R);
      });
    });
  });
}

/**
 * Send message to background service worker
 */
export async function sendToBackground<T, R = unknown>(
  type: MessageType,
  payload: T
): Promise<R> {
  return new Promise((resolve, reject) => {
    const message = createMessage(type, payload, 'popup');

    chrome.runtime.sendMessage(message, (response) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }
      resolve(response as R);
    });
  });
}

/**
 * Send message to popup (from content script)
 */
export function sendToPopup<T>(type: MessageType, payload: T): void {
  const message = createMessage(type, payload, 'content');
  chrome.runtime.sendMessage(message);
}

// =============================================================================
// Message Listener
// =============================================================================

type MessageHandler<T = unknown, R = unknown> = (
  payload: T,
  sender: chrome.runtime.MessageSender
) => R | Promise<R>;

interface MessageHandlers {
  [key: string]: MessageHandler;
}

/**
 * Create message listener with typed handlers
 */
export function createMessageListener(handlers: MessageHandlers): void {
  chrome.runtime.onMessage.addListener(
    (
      message: Message,
      sender: chrome.runtime.MessageSender,
      sendResponse: (response: unknown) => void
    ) => {
      const handler = handlers[message.type];

      if (handler) {
        const result = handler(message.payload, sender);

        // Handle async handlers
        if (result instanceof Promise) {
          result
            .then((response) => sendResponse(response))
            .catch((error) => sendResponse({ error: error.message }));
          return true; // Keep channel open for async response
        }

        sendResponse(result);
      }

      return false;
    }
  );
}

// =============================================================================
// Tab Communication
// =============================================================================

/**
 * Get current active tab
 */
export async function getActiveTab(): Promise<chrome.tabs.Tab | null> {
  return new Promise((resolve) => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      resolve(tabs[0] || null);
    });
  });
}

/**
 * Check if content script is injected in tab
 */
export async function isContentScriptReady(tabId: number): Promise<boolean> {
  return new Promise((resolve) => {
    const message = createMessage('PING', {}, 'popup');

    chrome.tabs.sendMessage(tabId, message, () => {
      if (chrome.runtime.lastError) {
        resolve(false);
      } else {
        resolve(true);
      }
    });
  });
}

/**
 * Inject content script into tab if not already present
 */
export async function ensureContentScript(tabId: number): Promise<boolean> {
  const isReady = await isContentScriptReady(tabId);

  if (isReady) {
    return true;
  }

  try {
    await chrome.scripting.executeScript({
      target: { tabId },
      files: ['content/content.js'],
    });
    return true;
  } catch (error) {
    console.error('Failed to inject content script:', error);
    return false;
  }
}

// =============================================================================
// Storage Communication
// =============================================================================

/**
 * Get data from Chrome sync storage
 */
export async function getSyncStorage<T>(key: string): Promise<T | null> {
  return new Promise((resolve) => {
    chrome.storage.sync.get(key, (result) => {
      resolve(result[key] ?? null);
    });
  });
}

/**
 * Set data to Chrome sync storage
 */
export async function setSyncStorage<T>(key: string, value: T): Promise<void> {
  return new Promise((resolve, reject) => {
    chrome.storage.sync.set({ [key]: value }, () => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
      } else {
        resolve();
      }
    });
  });
}

/**
 * Get data from Chrome local storage
 */
export async function getLocalStorage<T>(key: string): Promise<T | null> {
  return new Promise((resolve) => {
    chrome.storage.local.get(key, (result) => {
      resolve(result[key] ?? null);
    });
  });
}

/**
 * Set data to Chrome local storage
 */
export async function setLocalStorage<T>(key: string, value: T): Promise<void> {
  return new Promise((resolve, reject) => {
    chrome.storage.local.set({ [key]: value }, () => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
      } else {
        resolve();
      }
    });
  });
}

/**
 * Remove data from Chrome storage
 */
export async function removeStorage(
  key: string,
  area: 'sync' | 'local' = 'local'
): Promise<void> {
  return new Promise((resolve) => {
    chrome.storage[area].remove(key, resolve);
  });
}

/**
 * Clear all data from Chrome storage
 */
export async function clearStorage(area: 'sync' | 'local' = 'local'): Promise<void> {
  return new Promise((resolve) => {
    chrome.storage[area].clear(resolve);
  });
}

// =============================================================================
// Storage Change Listener
// =============================================================================

type StorageChangeHandler = (
  changes: { [key: string]: chrome.storage.StorageChange },
  areaName: 'sync' | 'local' | 'managed' | 'session'
) => void;

/**
 * Listen for storage changes
 */
export function onStorageChange(handler: StorageChangeHandler): () => void {
  chrome.storage.onChanged.addListener(handler);
  return () => chrome.storage.onChanged.removeListener(handler);
}

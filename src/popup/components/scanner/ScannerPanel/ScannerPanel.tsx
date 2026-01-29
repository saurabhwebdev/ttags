/**
 * TTags - ScannerPanel Component
 * Main scanner interface with scan button and results
 */

import React, { useState } from 'react';
import {
  Search,
  MousePointer2,
  FileText,
  MousePointerClick,
  Link2,
  FormInput,
  ChevronDown,
  ChevronRight,
  Eye,
} from 'lucide-react';
import { cn } from '@shared/utils';
import { useScannerStore, useUIStore, useConfigStore } from '@popup/stores';
import { Button, Badge, Checkbox } from '@popup/components/common';
import { sendToContentScript } from '@shared/messaging';
import type { ScanResults, ScannedElement } from '@shared/types';

export const ScannerPanel: React.FC = () => {
  const {
    isScanning,
    isPicking,
    results,
    options,
    error,
    startScan,
    completeScan,
    failScan,
    startPicking,
    stopPicking,
    toggleElementSelection,
    selectAllInCategory,
    getSelectedCount,
  } = useScannerStore();

  const { expandedSections, toggleSection, showSuccess, showError } = useUIStore();
  useConfigStore(); // Config store available for future validation

  const handleScan = async () => {
    startScan();

    try {
      // First, try to ensure content script is loaded
      const tab = await chrome.tabs.query({ active: true, currentWindow: true });
      const activeTab = tab[0];

      if (!activeTab?.id) {
        throw new Error('No active tab found');
      }

      // Check if it's a restricted page
      const url = activeTab.url || '';
      if (url.startsWith('chrome://') || url.startsWith('chrome-extension://') || url.startsWith('about:')) {
        throw new Error('Cannot scan Chrome internal pages. Please navigate to a website.');
      }

      // Try to inject content script if not already present
      try {
        await chrome.scripting.executeScript({
          target: { tabId: activeTab.id },
          files: ['content/content.js'],
        });
      } catch {
        // Script might already be injected, continue
      }

      // Small delay to ensure script is ready
      await new Promise(resolve => setTimeout(resolve, 100));

      const response = await sendToContentScript<typeof options, { results: ScanResults }>(
        'SCAN_PAGE',
        options
      );

      if (response?.results) {
        completeScan(response.results);
        showSuccess('Scan Complete', `Found ${response.results.summary.totalElements} elements`);
      } else {
        throw new Error('No results returned from scan');
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Scan failed';
      failScan(message);
      showError('Scan Failed', message);
    }
  };

  const handlePick = () => {
    if (isPicking) {
      stopPicking();
      sendToContentScript('STOP_PICKER', {});
    } else {
      startPicking();
      sendToContentScript('START_PICKER', {});
    }
  };

  const selectedCount = getSelectedCount();

  const categories: Array<{
    key: keyof ScanResults['elements'];
    label: string;
    icon: React.ReactNode;
    color: string;
  }> = [
    { key: 'buttons', label: 'Buttons', icon: <MousePointerClick className="w-4 h-4" />, color: 'text-primary-500' },
    { key: 'links', label: 'Links', icon: <Link2 className="w-4 h-4" />, color: 'text-secondary-500' },
    { key: 'forms', label: 'Forms', icon: <FormInput className="w-4 h-4" />, color: 'text-success-500' },
  ];

  return (
    <div className="flex flex-col h-full">
      {/* Actions */}
      <div className="p-4 space-y-3">
        <div className="flex gap-2">
          <Button
            variant="primary"
            onClick={handleScan}
            isLoading={isScanning}
            loadingText="Scanning..."
            leftIcon={<Search className="w-4 h-4" />}
            fullWidth
          >
            Scan This Page
          </Button>

          <Button
            variant={isPicking ? 'danger' : 'secondary'}
            onClick={handlePick}
            leftIcon={<MousePointer2 className="w-4 h-4" />}
          >
            {isPicking ? 'Stop' : 'Pick'}
          </Button>
        </div>

        {error && (
          <div className="p-3 bg-error-50 dark:bg-error-900/20 border border-error-200 dark:border-error-800 rounded-md">
            <p className="text-xs text-error-700 dark:text-error-300">{error}</p>
          </div>
        )}
      </div>

      {/* Results */}
      {results ? (
        <div className="flex-1 overflow-auto px-4 pb-4">
          {/* Summary */}
          <div className="mb-4 p-3 bg-neutral-100 dark:bg-dark-card rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-neutral-700 dark:text-dark-text">
                Scan Results
              </span>
              <Badge variant="primary" size="sm">
                {selectedCount} selected
              </Badge>
            </div>
            <div className="flex gap-4 text-xs text-neutral-500 dark:text-dark-muted">
              <span>{results.summary.buttonCount} buttons</span>
              <span>{results.summary.linkCount} links</span>
              <span>{results.summary.formCount} forms</span>
            </div>
          </div>

          {/* Page Metadata */}
          <div className="mb-3">
            <button
              onClick={() => toggleSection('metadata')}
              className="flex items-center justify-between w-full p-2 text-left hover:bg-neutral-100 dark:hover:bg-dark-card rounded-md"
            >
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-neutral-500" />
                <span className="text-sm font-medium text-neutral-700 dark:text-dark-text">
                  Page Metadata
                </span>
              </div>
              {expandedSections.has('metadata') ? (
                <ChevronDown className="w-4 h-4 text-neutral-400" />
              ) : (
                <ChevronRight className="w-4 h-4 text-neutral-400" />
              )}
            </button>

            {expandedSections.has('metadata') && (
              <div className="mt-2 p-3 bg-neutral-50 dark:bg-dark-bg rounded-md text-xs space-y-1.5">
                <div className="flex">
                  <span className="w-24 text-neutral-500 dark:text-dark-muted">Title:</span>
                  <span className="flex-1 font-medium text-neutral-700 dark:text-dark-text truncate">
                    {results.metadata.pageTitle}
                  </span>
                </div>
                <div className="flex">
                  <span className="w-24 text-neutral-500 dark:text-dark-muted">URL:</span>
                  <span className="flex-1 font-mono text-neutral-700 dark:text-dark-text truncate">
                    {results.metadata.pageUrl}
                  </span>
                </div>
                <div className="flex">
                  <span className="w-24 text-neutral-500 dark:text-dark-muted">Path:</span>
                  <span className="flex-1 font-mono text-neutral-700 dark:text-dark-text">
                    {results.metadata.pagePath}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Element Categories */}
          {categories.map(({ key, label, icon, color }) => {
            const elements = results.elements[key] as ScannedElement[];
            const isExpanded = expandedSections.has(key);
            const selectedInCategory = elements.filter((el) => el.isSelected).length;

            return (
              <div key={key} className="mb-3">
                <button
                  onClick={() => toggleSection(key)}
                  className="flex items-center justify-between w-full p-2 text-left hover:bg-neutral-100 dark:hover:bg-dark-card rounded-md"
                >
                  <div className="flex items-center gap-2">
                    <span className={color}>{icon}</span>
                    <span className="text-sm font-medium text-neutral-700 dark:text-dark-text">
                      {label}
                    </span>
                    <Badge variant="default" size="sm">
                      {elements.length}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    {selectedInCategory > 0 && (
                      <Badge variant="primary" size="sm">
                        {selectedInCategory} selected
                      </Badge>
                    )}
                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4 text-neutral-400" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-neutral-400" />
                    )}
                  </div>
                </button>

                {isExpanded && elements.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {/* Select all toggle */}
                    <div className="flex items-center justify-between px-2 py-1">
                      <Checkbox
                        label="Select all"
                        size="sm"
                        checked={selectedInCategory === elements.length}
                        indeterminate={selectedInCategory > 0 && selectedInCategory < elements.length}
                        onChange={(e) => selectAllInCategory(key, e.target.checked)}
                      />
                    </div>

                    {/* Elements list */}
                    {elements.map((element) => (
                      <ElementRow
                        key={element.id}
                        element={element}
                        onToggle={() => toggleElementSelection(element.id, key)}
                      />
                    ))}
                  </div>
                )}

                {isExpanded && elements.length === 0 && (
                  <p className="mt-2 px-2 text-xs text-neutral-500 dark:text-dark-muted">
                    No {label.toLowerCase()} found on this page.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        /* Empty state */
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-neutral-100 dark:bg-dark-card flex items-center justify-center">
              <Search className="w-8 h-8 text-neutral-400 dark:text-dark-muted" />
            </div>
            <h3 className="text-sm font-medium text-neutral-700 dark:text-dark-text mb-1">
              No scan results
            </h3>
            <p className="text-xs text-neutral-500 dark:text-dark-muted max-w-[200px]">
              Click "Scan This Page" to detect trackable elements on the current page.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

// Element Row Component
interface ElementRowProps {
  element: ScannedElement;
  onToggle: () => void;
}

const ElementRow: React.FC<ElementRowProps> = ({ element, onToggle }) => {
  const [isHovered, setIsHovered] = useState(false);

  const handleHighlight = () => {
    sendToContentScript('HIGHLIGHT_ELEMENT', { selector: element.selector });
  };

  return (
    <div
      className={cn(
        'flex items-center gap-2 px-2 py-2 rounded-md',
        'hover:bg-neutral-100 dark:hover:bg-dark-card',
        'transition-colors duration-150'
      )}
      onMouseEnter={() => {
        setIsHovered(true);
        handleHighlight();
      }}
      onMouseLeave={() => {
        setIsHovered(false);
        sendToContentScript('CLEAR_HIGHLIGHTS', {});
      }}
    >
      <Checkbox
        checked={element.isSelected}
        onChange={onToggle}
        size="sm"
      />

      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-neutral-700 dark:text-dark-text truncate">
          {element.text || element.selector}
        </p>
        <p className="text-2xs font-mono text-neutral-400 dark:text-dark-muted truncate">
          {element.selector}
        </p>
      </div>

      {isHovered && (
        <button
          type="button"
          onClick={handleHighlight}
          className="p-1 rounded text-neutral-400 hover:text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20"
          title="Highlight element"
        >
          <Eye className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};

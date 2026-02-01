/**
 * TTags - TaggingPanel Component
 * Main panel for solution design import, variable mapping, and live tagging
 */

import React, { useRef, useState } from 'react';
import {
  Upload,
  FileSpreadsheet,
  Zap,
  Play,
  Square,
  Trash2,
  ChevronDown,
  ChevronRight,
  Radio,
  CheckCircle2,
  XCircle,
  Clock,
  Activity,
  Sparkles,
  BarChart3,
} from 'lucide-react';
import { cn } from '@shared/utils';
import { useTaggingStore, useConfigStore, useUIStore } from '@popup/stores';
import { Button, Badge } from '@popup/components/common';
import { sendToContentScript } from '@shared/messaging';
import { SolutionDesignParser } from '@core/parsers/SolutionDesignParser';
import { SDRMatrixParser } from '@core/parsers/SDRMatrixParser';
import { ReportPanel } from '../ReportPanel';
import type { FiredTag, SolutionEvent, SolutionVariable } from '@shared/types';

const legacyParser = new SolutionDesignParser();
const sdrParser = new SDRMatrixParser();

export const TaggingPanel: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const {
    solutionDesign,
    isImporting,
    importError,
    tealiumStatus,
    isInjecting,
    firedTags,
    isMonitoring,
    isAutoEnrichEnabled,
    setSolutionDesign,
    clearSolutionDesign,
    setImporting,
    setImportError,
    setTealiumStatus,
    setInjecting,
    addFiredTag,
    clearFiredTags,
    setMonitoring,
    setAutoEnrichEnabled,
  } = useTaggingStore();

  const { config } = useConfigStore();
  const { showSuccess, showError, expandedSections, toggleSection } = useUIStore();

  // Quick fire state
  const [quickFireMethod, setQuickFireMethod] = useState<'link' | 'view'>('link');
  const [quickFireEventName, setQuickFireEventName] = useState('test_event');
  const [quickFireData, setQuickFireData] = useState('{\n  "page_name": "test page"\n}');
  const [isQuickFiring, setIsQuickFiring] = useState(false);

  // Auto-enrich toggle loading state
  const [isTogglingAutoEnrich, setIsTogglingAutoEnrich] = useState(false);

  // Handle file import
  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setImporting(true);
    setImportError(null);

    try {
      const extension = file.name.split('.').pop()?.toLowerCase();
      let design;

      if (extension === 'xlsx' || extension === 'xls') {
        // Try SDR Matrix parser first for Excel files
        const buffer = await file.arrayBuffer();
        try {
          design = sdrParser.parseFile(buffer, file.name);
          console.log('TTags: Parsed using SDR Matrix parser');
        } catch (sdrError) {
          console.log('TTags: SDR Matrix parser failed, trying legacy parser');
          design = await legacyParser.parseFile(file);
        }
      } else {
        // Use legacy parser for CSV
        design = await legacyParser.parseFile(file);
      }

      setSolutionDesign(design);
      showSuccess('Import Successful', `Loaded ${design.variables.length} variables and ${design.events.length} events`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Import failed';
      setImportError(message);
      showError('Import Failed', message);
    } finally {
      setImporting(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // Inject Tealium
  const handleInjectTealium = async () => {
    if (!config.accountName || !config.profileName) {
      showError('Configuration Required', 'Please set Tealium account and profile in settings');
      return;
    }

    setInjecting(true);

    try {
      // First, ensure content script is loaded
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      const activeTab = tabs[0];

      if (!activeTab?.id) {
        throw new Error('No active tab found');
      }

      // Check if it's a restricted page
      const url = activeTab.url || '';
      if (url.startsWith('chrome://') || url.startsWith('chrome-extension://') || url.startsWith('about:')) {
        throw new Error('Cannot inject on Chrome internal pages. Navigate to a website first.');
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
      await new Promise(resolve => setTimeout(resolve, 150));

      const response = await sendToContentScript('INJECT_TEALIUM', {
        account: config.accountName,
        profile: config.profileName,
        environment: config.environment,
      }) as { success: boolean; status?: typeof tealiumStatus; error?: string };

      if (response.success) {
        setTealiumStatus(response.status || null);
        showSuccess('Tealium Injected', `Loaded ${config.accountName}/${config.profileName}`);
      } else {
        throw new Error(response.error || 'Injection failed');
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Injection failed';
      showError('Injection Failed', message);
    } finally {
      setInjecting(false);
    }
  };

  // Check Tealium status
  const checkTealiumStatus = async () => {
    try {
      const response = await sendToContentScript('GET_TEALIUM_STATUS', {}) as {
        status: typeof tealiumStatus;
      };
      setTealiumStatus(response.status);
    } catch {
      // Ignore errors
    }
  };

  // Toggle monitoring
  const handleToggleMonitoring = async () => {
    try {
      if (isMonitoring) {
        await sendToContentScript('STOP_MONITORING', {});
        setMonitoring(false);
      } else {
        await sendToContentScript('START_MONITORING', {});
        setMonitoring(true);
      }
    } catch (error) {
      showError('Monitoring Error', 'Failed to toggle monitoring');
    }
  };

  // Fire a test tag
  const handleFireTag = async (event: SolutionEvent, customData?: Record<string, unknown>) => {
    if (!solutionDesign) return;

    // Build data object from all variables with sample values
    const data: Record<string, unknown> = {
      tealium_event: event.name,
      event_name: event.name,
      ...customData,
    };

    // Add ALL variable sample values (not just event-specific ones)
    // This ensures eVars/props are populated correctly
    solutionDesign.variables.forEach(v => {
      if (v.sampleValue && !data[v.name]) {
        data[v.name] = v.sampleValue;
      }
    });

    // Add Adobe events if defined (e.g., "event1,event3")
    if (event.adobeEvents && event.adobeEvents.length > 0) {
      data.adobe_events = event.adobeEvents.join(',');
    }

    // Log what we're sending
    console.log('TTags: Firing tag with data:', data);

    try {
      const response = await sendToContentScript('FIRE_TAG', {
        method: event.tealiumMethod,
        data,
        eventName: event.name,
      }) as { success: boolean; tag: FiredTag; error?: string };

      if (response.success) {
        addFiredTag(response.tag);
        showSuccess('Tag Fired', `${event.tealiumMethod === 'link' ? 'utag.link' : 'utag.view'}: ${event.name}`);
      } else {
        throw new Error(response.error || 'Tag firing failed');
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Tag firing failed';
      showError('Tag Fire Failed', message);
    }
  };

  // Clear tag history
  const handleClearHistory = async () => {
    try {
      await sendToContentScript('CLEAR_TAG_HISTORY', {});
      clearFiredTags();
    } catch {
      // Ignore
    }
  };

  // Quick fire a tag
  const handleQuickFire = async () => {
    setIsQuickFiring(true);

    try {
      // Parse the JSON data
      let data: Record<string, unknown>;
      try {
        data = JSON.parse(quickFireData);
      } catch {
        throw new Error('Invalid JSON data');
      }

      // Add event name to data
      data.tealium_event = quickFireEventName;
      data.event_name = quickFireEventName;

      const response = await sendToContentScript('FIRE_TAG', {
        method: quickFireMethod,
        data,
        eventName: quickFireEventName,
      }) as { success: boolean; tag: FiredTag; error?: string };

      if (response.success) {
        addFiredTag(response.tag);
        showSuccess('Tag Fired', `${quickFireMethod === 'link' ? 'utag.link' : 'utag.view'}: ${quickFireEventName}`);
      } else {
        throw new Error(response.error || 'Tag firing failed');
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Tag firing failed';
      showError('Tag Fire Failed', message);
    } finally {
      setIsQuickFiring(false);
    }
  };

  // Toggle auto-enrich
  const handleToggleAutoEnrich = async () => {
    if (!solutionDesign || !tealiumStatus?.isLoaded) {
      showError('Requirements Not Met', 'Load SDR and inject Tealium first');
      return;
    }

    setIsTogglingAutoEnrich(true);

    try {
      if (isAutoEnrichEnabled) {
        // Stop auto-enrich
        await sendToContentScript('STOP_AUTO_ENRICH', {});
        setAutoEnrichEnabled(false);
        showSuccess('Auto-Enrich Disabled', 'Clicks will no longer be auto-tagged');
      } else {
        // Start auto-enrich with SDR
        const response = await sendToContentScript('START_AUTO_ENRICH', {
          solutionDesign,
        }) as { success: boolean; error?: string };

        if (response.success) {
          setAutoEnrichEnabled(true);
          showSuccess('Auto-Enrich Enabled', 'Clicks will now be tagged per SDR');
        } else {
          throw new Error(response.error || 'Failed to start auto-enrich');
        }
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to toggle auto-enrich';
      showError('Auto-Enrich Error', message);
    } finally {
      setIsTogglingAutoEnrich(false);
    }
  };

  // Check auto-enrich status on mount and restore if needed
  const checkAutoEnrichStatus = async () => {
    try {
      const response = await sendToContentScript('GET_AUTO_ENRICH_STATUS', {}) as {
        isEnabled: boolean;
      };
      // Sync store with actual content script state
      if (response.isEnabled !== isAutoEnrichEnabled) {
        setAutoEnrichEnabled(response.isEnabled);
      }
      // If store says enabled but content script is not, restart it
      if (isAutoEnrichEnabled && !response.isEnabled && solutionDesign) {
        const startResponse = await sendToContentScript('START_AUTO_ENRICH', {
          solutionDesign,
        }) as { success: boolean };
        if (!startResponse.success) {
          setAutoEnrichEnabled(false);
        }
      }
    } catch {
      // Tab might not be ready, ignore
    }
  };

  // Check status on mount
  React.useEffect(() => {
    checkTealiumStatus();
    checkAutoEnrichStatus();
  }, []);

  return (
    <div className="flex flex-col h-full">
      {/* Header Actions */}
      <div className="p-4 space-y-3 border-b border-neutral-200 dark:border-dark-border">
        {/* Tealium Status & Inject */}
        <div className="flex items-center gap-2">
          <Button
            variant={tealiumStatus?.isLoaded ? 'success' : 'primary'}
            onClick={handleInjectTealium}
            isLoading={isInjecting}
            loadingText="Injecting..."
            leftIcon={<Zap className="w-4 h-4" />}
            fullWidth
            disabled={tealiumStatus?.isLoaded}
          >
            {tealiumStatus?.isLoaded ? 'Tealium Loaded' : 'Inject Tealium'}
          </Button>

          <Button
            variant={isMonitoring ? 'danger' : 'secondary'}
            onClick={handleToggleMonitoring}
            leftIcon={isMonitoring ? <Square className="w-4 h-4" /> : <Activity className="w-4 h-4" />}
            disabled={!tealiumStatus?.isLoaded}
            title={isMonitoring ? 'Stop Monitoring' : 'Start Monitoring'}
          >
            {isMonitoring ? 'Stop' : 'Monitor'}
          </Button>
        </div>

        {/* Status Badge */}
        {tealiumStatus?.isLoaded && (
          <div className="flex items-center gap-2 text-xs text-neutral-600 dark:text-dark-muted">
            <Badge variant="success" size="sm">
              <Radio className="w-3 h-3 mr-1" />
              Connected
            </Badge>
            <span>{tealiumStatus.account}/{tealiumStatus.profile}</span>
          </div>
        )}

        {/* Auto-Enrich Toggle */}
        {tealiumStatus?.isLoaded && solutionDesign && (
          <div className="pt-3 border-t border-neutral-200 dark:border-dark-border">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className={cn(
                  'w-4 h-4',
                  isAutoEnrichEnabled ? 'text-success-500' : 'text-neutral-400'
                )} />
                <div>
                  <span className="text-sm font-medium text-neutral-700 dark:text-dark-text">
                    Auto-Enrich
                  </span>
                  <p className="text-2xs text-neutral-500 dark:text-dark-muted">
                    Auto-tag clicks per SDR
                  </p>
                </div>
              </div>
              <Button
                variant={isAutoEnrichEnabled ? 'success' : 'secondary'}
                size="sm"
                onClick={handleToggleAutoEnrich}
                isLoading={isTogglingAutoEnrich}
                disabled={isTogglingAutoEnrich}
              >
                {isAutoEnrichEnabled ? 'On' : 'Off'}
              </Button>
            </div>
            {isAutoEnrichEnabled && (
              <div className="mt-2 p-2 bg-success-50 dark:bg-success-900/20 rounded-md">
                <p className="text-2xs text-success-700 dark:text-success-400">
                  Clicks are being auto-enriched with {solutionDesign.variables.length} variables
                </p>
              </div>
            )}
          </div>
        )}

        {/* Quick Fire Section */}
        {tealiumStatus?.isLoaded && (
          <div className="pt-3 border-t border-neutral-200 dark:border-dark-border">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-4 h-4 text-warning-500" />
              <span className="text-sm font-medium text-neutral-700 dark:text-dark-text">
                Quick Fire Tag
              </span>
            </div>

            {/* Method & Event Name */}
            <div className="flex gap-2 mb-2">
              <select
                value={quickFireMethod}
                onChange={(e) => setQuickFireMethod(e.target.value as 'link' | 'view')}
                className="px-2 py-1.5 text-xs rounded-md border border-neutral-300 dark:border-dark-border bg-white dark:bg-dark-card text-neutral-700 dark:text-dark-text"
              >
                <option value="link">utag.link</option>
                <option value="view">utag.view</option>
              </select>
              <input
                type="text"
                value={quickFireEventName}
                onChange={(e) => setQuickFireEventName(e.target.value)}
                placeholder="Event name"
                className="flex-1 px-2 py-1.5 text-xs rounded-md border border-neutral-300 dark:border-dark-border bg-white dark:bg-dark-card text-neutral-700 dark:text-dark-text"
              />
            </div>

            {/* Data JSON */}
            <textarea
              value={quickFireData}
              onChange={(e) => setQuickFireData(e.target.value)}
              placeholder='{"key": "value"}'
              rows={3}
              className="w-full px-2 py-1.5 text-xs font-mono rounded-md border border-neutral-300 dark:border-dark-border bg-white dark:bg-dark-card text-neutral-700 dark:text-dark-text resize-none mb-2"
            />

            {/* Fire Button */}
            <Button
              variant="primary"
              onClick={handleQuickFire}
              isLoading={isQuickFiring}
              loadingText="Firing..."
              leftIcon={<Play className="w-4 h-4" />}
              fullWidth
            >
              Fire Tag
            </Button>
          </div>
        )}
      </div>

      {/* Solution Design Section */}
      <div className="flex-1 overflow-auto px-4 py-3">
        {/* Import Section */}
        <div className="mb-4">
          <div
            onClick={() => toggleSection('import')}
            className="flex items-center justify-between cursor-pointer p-2 hover:bg-neutral-100 dark:hover:bg-dark-card rounded-md"
          >
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-primary-500" />
              <span className="text-sm font-medium text-neutral-700 dark:text-dark-text">
                Solution Design
              </span>
              {solutionDesign && (
                <Badge variant="primary" size="sm">
                  {solutionDesign.variables.length} vars
                </Badge>
              )}
            </div>
            {expandedSections.has('import') ? (
              <ChevronDown className="w-4 h-4 text-neutral-400" />
            ) : (
              <ChevronRight className="w-4 h-4 text-neutral-400" />
            )}
          </div>

          {expandedSections.has('import') && (
            <div className="mt-2 p-3 bg-neutral-50 dark:bg-dark-bg rounded-md">
              {!solutionDesign ? (
                <>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv,.xlsx,.xls"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                  <Button
                    variant="secondary"
                    onClick={() => fileInputRef.current?.click()}
                    isLoading={isImporting}
                    loadingText="Importing..."
                    leftIcon={<Upload className="w-4 h-4" />}
                    fullWidth
                  >
                    Import CSV/Excel
                  </Button>
                  <p className="mt-2 text-xs text-neutral-500 dark:text-dark-muted text-center">
                    Upload your solution design document
                  </p>
                  {importError && (
                    <p className="mt-2 text-xs text-error-500 text-center">{importError}</p>
                  )}
                </>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-neutral-700 dark:text-dark-text">
                      {solutionDesign.name}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={clearSolutionDesign}
                      leftIcon={<Trash2 className="w-3 h-3" />}
                    >
                      Clear
                    </Button>
                  </div>
                  <div className="text-xs text-neutral-500 dark:text-dark-muted">
                    {solutionDesign.variables.length} variables, {solutionDesign.events.length} events
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Variables Section */}
        {solutionDesign && (
          <div className="mb-4">
            <div
              onClick={() => toggleSection('variables')}
              className="flex items-center justify-between cursor-pointer p-2 hover:bg-neutral-100 dark:hover:bg-dark-card rounded-md"
            >
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-neutral-700 dark:text-dark-text">
                  Variables
                </span>
                <Badge variant="default" size="sm">
                  {solutionDesign.variables.length}
                </Badge>
              </div>
              {expandedSections.has('variables') ? (
                <ChevronDown className="w-4 h-4 text-neutral-400" />
              ) : (
                <ChevronRight className="w-4 h-4 text-neutral-400" />
              )}
            </div>

            {expandedSections.has('variables') && (
              <div className="mt-2 space-y-1 max-h-48 overflow-auto">
                {solutionDesign.variables.map((variable) => (
                  <VariableRow key={variable.id} variable={variable} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Events Section */}
        {solutionDesign && (
          <div className="mb-4">
            <div
              onClick={() => toggleSection('events')}
              className="flex items-center justify-between cursor-pointer p-2 hover:bg-neutral-100 dark:hover:bg-dark-card rounded-md"
            >
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-neutral-700 dark:text-dark-text">
                  Events
                </span>
                <Badge variant="default" size="sm">
                  {solutionDesign.events.length}
                </Badge>
              </div>
              {expandedSections.has('events') ? (
                <ChevronDown className="w-4 h-4 text-neutral-400" />
              ) : (
                <ChevronRight className="w-4 h-4 text-neutral-400" />
              )}
            </div>

            {expandedSections.has('events') && (
              <div className="mt-2 space-y-1">
                {solutionDesign.events.map((event) => (
                  <EventRow
                    key={event.id}
                    event={event}
                    onFire={() => handleFireTag(event)}
                    canFire={tealiumStatus?.isLoaded || false}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tag History Section */}
        <div className="mb-4">
          <div
            onClick={() => toggleSection('tagHistory')}
            className="flex items-center justify-between cursor-pointer p-2 hover:bg-neutral-100 dark:hover:bg-dark-card rounded-md"
          >
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-secondary-500" />
              <span className="text-sm font-medium text-neutral-700 dark:text-dark-text">
                Tag History
              </span>
              {firedTags.length > 0 && (
                <Badge variant="info" size="sm">
                  {firedTags.length}
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-2">
              {firedTags.length > 0 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleClearHistory();
                  }}
                  className="p-1 text-neutral-400 hover:text-error-500"
                  title="Clear history"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
              {expandedSections.has('tagHistory') ? (
                <ChevronDown className="w-4 h-4 text-neutral-400" />
              ) : (
                <ChevronRight className="w-4 h-4 text-neutral-400" />
              )}
            </div>
          </div>

          {expandedSections.has('tagHistory') && (
            <div className="mt-2 space-y-1 max-h-48 overflow-auto">
              {firedTags.length === 0 ? (
                <p className="text-xs text-neutral-500 dark:text-dark-muted text-center py-4">
                  No tags fired yet
                </p>
              ) : (
                firedTags.slice().reverse().map((tag) => (
                  <FiredTagRow key={tag.id} tag={tag} />
                ))
              )}
            </div>
          )}
        </div>

        {/* Tagging Report Section */}
        {isAutoEnrichEnabled && (
          <div className="mb-4">
            <div
              onClick={() => toggleSection('report')}
              className="flex items-center justify-between cursor-pointer p-2 hover:bg-neutral-100 dark:hover:bg-dark-card rounded-md"
            >
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-primary-500" />
                <span className="text-sm font-medium text-neutral-700 dark:text-dark-text">
                  Tagging Report
                </span>
              </div>
              {expandedSections.has('report') ? (
                <ChevronDown className="w-4 h-4 text-neutral-400" />
              ) : (
                <ChevronRight className="w-4 h-4 text-neutral-400" />
              )}
            </div>

            {expandedSections.has('report') && (
              <div className="mt-2 border border-neutral-200 dark:border-dark-border rounded-md overflow-hidden">
                <ReportPanel />
              </div>
            )}
          </div>
        )}

        {/* Empty State */}
        {!solutionDesign && !tealiumStatus?.isLoaded && (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="w-16 h-16 mb-4 rounded-full bg-neutral-100 dark:bg-dark-card flex items-center justify-center">
              <Zap className="w-8 h-8 text-neutral-400 dark:text-dark-muted" />
            </div>
            <h3 className="text-sm font-medium text-neutral-700 dark:text-dark-text mb-1">
              Ready to Tag
            </h3>
            <p className="text-xs text-neutral-500 dark:text-dark-muted max-w-[200px]">
              Import a solution design or inject Tealium to start tagging.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

// Variable Row Component
interface VariableRowProps {
  variable: SolutionVariable;
}

const VariableRow: React.FC<VariableRowProps> = ({ variable }) => {
  return (
    <div className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-neutral-100 dark:hover:bg-dark-card">
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-neutral-700 dark:text-dark-text truncate">
          {variable.name}
        </p>
        {variable.description && (
          <p className="text-2xs text-neutral-400 dark:text-dark-muted truncate">
            {variable.description}
          </p>
        )}
      </div>
      <Badge variant="default" size="sm">
        {variable.dataType}
      </Badge>
      {variable.isRequired && (
        <Badge variant="warning" size="sm">req</Badge>
      )}
      {variable.adobeMapping?.eVar && (
        <Badge variant="info" size="sm">{variable.adobeMapping.eVar}</Badge>
      )}
    </div>
  );
};

// Event Row Component
interface EventRowProps {
  event: SolutionEvent;
  onFire: () => void;
  canFire: boolean;
}

const EventRow: React.FC<EventRowProps> = ({ event, onFire, canFire }) => {
  return (
    <div className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-neutral-100 dark:hover:bg-dark-card">
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-neutral-700 dark:text-dark-text truncate">
          {event.displayName}
        </p>
        <p className="text-2xs text-neutral-400 dark:text-dark-muted">
          {event.tealiumMethod === 'link' ? 'utag.link' : 'utag.view'}
          {event.adobeEvents && event.adobeEvents.length > 0 && (
            <span className="ml-1 text-secondary-500">
              · {event.adobeEvents.join(', ')}
            </span>
          )}
        </p>
      </div>
      <Badge
        variant={event.tealiumMethod === 'link' ? 'primary' : 'info'}
        size="sm"
      >
        {event.triggerType}
      </Badge>
      <Button
        variant="ghost"
        size="sm"
        onClick={onFire}
        disabled={!canFire}
        leftIcon={<Play className="w-3 h-3" />}
        title="Fire test tag"
      >
        Fire
      </Button>
    </div>
  );
};

// Fired Tag Row Component
interface FiredTagRowProps {
  tag: FiredTag;
}

const FiredTagRow: React.FC<FiredTagRowProps> = ({ tag }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="rounded-md border border-neutral-200 dark:border-dark-border overflow-hidden">
      <div
        onClick={() => setExpanded(!expanded)}
        className={cn(
          'flex items-center gap-2 px-2 py-1.5 cursor-pointer',
          'hover:bg-neutral-50 dark:hover:bg-dark-card'
        )}
      >
        {tag.success ? (
          <CheckCircle2 className="w-3.5 h-3.5 text-success-500" />
        ) : (
          <XCircle className="w-3.5 h-3.5 text-error-500" />
        )}
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-neutral-700 dark:text-dark-text truncate">
            {tag.eventName}
          </p>
        </div>
        <Badge variant={tag.method === 'link' ? 'primary' : 'info'} size="sm">
          {tag.method}
        </Badge>
        <span className="text-2xs text-neutral-400">
          {new Date(tag.timestamp).toLocaleTimeString()}
        </span>
        {expanded ? (
          <ChevronDown className="w-3 h-3 text-neutral-400" />
        ) : (
          <ChevronRight className="w-3 h-3 text-neutral-400" />
        )}
      </div>

      {expanded && (
        <div className="px-2 py-2 bg-neutral-50 dark:bg-dark-bg border-t border-neutral-200 dark:border-dark-border">
          <pre className="text-2xs font-mono text-neutral-600 dark:text-dark-muted overflow-auto max-h-32">
            {JSON.stringify(tag.data, null, 2)}
          </pre>
          {tag.error && (
            <p className="mt-1 text-2xs text-error-500">{tag.error}</p>
          )}
        </div>
      )}
    </div>
  );
};

export default TaggingPanel;

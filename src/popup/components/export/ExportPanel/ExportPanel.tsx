/**
 * TTags - ExportPanel Component
 * Code preview and export functionality
 */

import React, { useMemo } from 'react';
import { Package, FileCode, FileJson, AlertCircle } from 'lucide-react';
import { downloadFile } from '@shared/utils';
import { useScannerStore, useConfigStore, useUIStore } from '@popup/stores';
import { Button, Tabs, TabPanel, CodeBlock } from '@popup/components/common';
import { DataLayerGenerator } from '@core/generators/DataLayerGenerator';
import { EventTrackingGenerator } from '@core/generators/EventTrackingGenerator';
import { VariableGenerator } from '@core/generators/VariableGenerator';
import { LoadRuleGenerator } from '@core/generators/LoadRuleGenerator';

export const ExportPanel: React.FC = () => {
  const { results, getSelectedElements } = useScannerStore();
  const { config, settings } = useConfigStore();
  const { previewTab, setPreviewTab, showSuccess } = useUIStore();

  const selectedElements = getSelectedElements();

  // Generate code outputs
  const generatedCode = useMemo(() => {
    if (!results) return null;

    const dataLayerGen = new DataLayerGenerator(config, settings);
    const eventTrackingGen = new EventTrackingGenerator(config, settings);
    const variableGen = new VariableGenerator(config, settings);
    const loadRuleGen = new LoadRuleGenerator(config, settings);

    return {
      dataLayer: dataLayerGen.generate(results.metadata),
      eventTracking: eventTrackingGen.generate(selectedElements),
      variables: variableGen.generate(results.metadata, selectedElements),
      loadRules: loadRuleGen.generate(),
    };
  }, [results, selectedElements, config, settings]);

  const tabs = [
    { id: 'utag_data', label: 'utag_data', icon: <FileCode className="w-3.5 h-3.5" /> },
    { id: 'events', label: 'Events', icon: <FileCode className="w-3.5 h-3.5" /> },
    { id: 'variables', label: 'Variables', icon: <FileJson className="w-3.5 h-3.5" /> },
    { id: 'rules', label: 'Rules', icon: <FileJson className="w-3.5 h-3.5" /> },
  ];

  const handleDownloadAll = () => {
    if (!generatedCode) return;

    // Create a simple combined download (in production, this would be a ZIP)
    const files = [
      { name: 'utag_data.js', content: generatedCode.dataLayer },
      { name: 'event-tracking.js', content: generatedCode.eventTracking },
      { name: 'variables.json', content: generatedCode.variables },
      { name: 'load-rules.json', content: generatedCode.loadRules },
    ];

    files.forEach(({ name, content }) => {
      const mimeType = name.endsWith('.json') ? 'application/json' : 'application/javascript';
      downloadFile(content, name, mimeType);
    });

    showSuccess('Download Complete', 'All files have been downloaded');
  };

  if (!results) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-neutral-100 dark:bg-dark-card flex items-center justify-center">
            <AlertCircle className="w-8 h-8 text-neutral-400 dark:text-dark-muted" />
          </div>
          <h3 className="text-sm font-medium text-neutral-700 dark:text-dark-text mb-1">
            No scan results
          </h3>
          <p className="text-xs text-neutral-500 dark:text-dark-muted max-w-[200px]">
            Scan a page first to generate exportable code.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Summary */}
      <div className="px-4 pt-4 pb-2">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm font-medium text-neutral-700 dark:text-dark-text">
              Generated Code
            </h3>
            <p className="text-xs text-neutral-500 dark:text-dark-muted">
              {selectedElements.length} elements configured for tracking
            </p>
          </div>
          <Button
            variant="primary"
            size="sm"
            onClick={handleDownloadAll}
            leftIcon={<Package className="w-4 h-4" />}
          >
            Download All
          </Button>
        </div>

        {/* Tabs */}
        <Tabs
          tabs={tabs}
          activeTab={previewTab}
          onChange={setPreviewTab}
          variant="default"
          size="sm"
          fullWidth
        />
      </div>

      {/* Code Preview */}
      <div className="flex-1 overflow-auto px-4 pb-4">
        <TabPanel id="utag_data" activeTab={previewTab}>
          <CodeBlock
            code={generatedCode?.dataLayer || ''}
            language="javascript"
            filename="utag_data.js"
            maxHeight={350}
            downloadable
          />
        </TabPanel>

        <TabPanel id="events" activeTab={previewTab}>
          <CodeBlock
            code={generatedCode?.eventTracking || ''}
            language="javascript"
            filename="event-tracking.js"
            maxHeight={350}
            downloadable
          />
        </TabPanel>

        <TabPanel id="variables" activeTab={previewTab}>
          <CodeBlock
            code={generatedCode?.variables || ''}
            language="json"
            filename="variables.json"
            maxHeight={350}
            downloadable
          />
        </TabPanel>

        <TabPanel id="rules" activeTab={previewTab}>
          <CodeBlock
            code={generatedCode?.loadRules || ''}
            language="json"
            filename="load-rules.json"
            maxHeight={350}
            downloadable
          />
        </TabPanel>
      </div>
    </div>
  );
};

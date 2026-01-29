/**
 * TTags - SDR Matrix Parser
 * Parses matrix-style Solution Design Reference documents
 * where rows are variables and columns are events
 */

import * as XLSX from 'xlsx';
import { generateId } from '@shared/utils';
import type {
  SolutionDesign,
  SolutionVariable,
  SolutionEvent,
  DataType,
  AdobeMapping,
} from '@shared/types';

// =============================================================================
// Types
// =============================================================================

interface ParsedVariable {
  adobeVar: string;
  name: string;
  tealiumVar: string;
  source: string;
  eventUsage: Map<string, boolean>; // event name -> is used
  adobeMapping: AdobeMapping;
}

interface ParsedEvent {
  columnIndex: number;
  name: string;
  description: string;
  adobeEvents: string[]; // e.g., ['event1', 'event3']
}

// =============================================================================
// SDR Matrix Parser
// =============================================================================

export class SDRMatrixParser {
  /**
   * Parse an SDR Excel file in matrix format
   */
  parseFile(buffer: ArrayBuffer, filename: string = 'SDR.xlsx'): SolutionDesign {
    const workbook = XLSX.read(buffer, { type: 'array' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json<(string | null)[]>(worksheet, { header: 1 });

    if (data.length < 5) {
      throw new Error('SDR file appears to be empty or invalid');
    }

    // Parse the structure
    const events = this.parseEventColumns(data);
    const { variables, adobeEvents } = this.parseVariables(data, events);

    // Build SolutionDesign
    const solutionEvents = this.buildEvents(events, variables, adobeEvents);
    const solutionVariables = this.buildVariables(variables);

    return {
      id: generateId('sd'),
      name: filename.replace(/\.(xlsx|xls|csv)$/i, ''),
      version: '1.0.0',
      variables: solutionVariables,
      events: solutionEvents,
      importedAt: Date.now(),
      source: 'excel',
    };
  }

  /**
   * Parse event columns from header row
   */
  private parseEventColumns(data: (string | null)[][]): ParsedEvent[] {
    const headerRow = data[0] || [];
    const descriptionRow = data[2] || []; // Row 3 typically has descriptions
    const events: ParsedEvent[] = [];

    // Event columns start at index 5 (column F)
    for (let i = 5; i < headerRow.length; i++) {
      const eventName = headerRow[i];
      if (eventName && typeof eventName === 'string' && eventName.trim()) {
        events.push({
          columnIndex: i,
          name: this.normalizeEventName(eventName.trim()),
          description: (descriptionRow[i] as string) || '',
          adobeEvents: [],
        });
      }
    }

    return events;
  }

  /**
   * Parse all variables from the data rows
   */
  private parseVariables(
    data: (string | null)[][],
    events: ParsedEvent[]
  ): { variables: ParsedVariable[]; adobeEvents: Map<string, string> } {
    const variables: ParsedVariable[] = [];
    const adobeEvents = new Map<string, string>(); // event1 -> "Download"

    for (let rowIdx = 4; rowIdx < data.length; rowIdx++) {
      const row = data[rowIdx];
      if (!row || !row[0]) continue;

      const adobeVar = (row[0] as string).toString().trim().toLowerCase();
      const name = (row[1] as string) || '';
      const tealiumVar = (row[2] as string) || '';
      const source = (row[3] as string) || 'dataLayer';

      // Skip section headers
      if (!adobeVar || adobeVar.includes('data point') || adobeVar.includes('note')) {
        continue;
      }

      // Check if this is an Adobe event definition (event1, event2, etc.)
      if (adobeVar.match(/^event\d+$/)) {
        adobeEvents.set(adobeVar, name);
        continue;
      }

      // Parse Adobe mapping
      const adobeMapping = this.parseAdobeMapping(adobeVar);
      if (!adobeMapping.eVar && !adobeMapping.prop && !adobeVar.startsWith('s.')) {
        continue; // Skip non-variable rows
      }

      // Check which events use this variable
      const eventUsage = new Map<string, boolean>();
      for (const event of events) {
        const cellValue = row[event.columnIndex];
        const isUsed = cellValue &&
          typeof cellValue === 'string' &&
          (cellValue.toLowerCase() === 'yes' ||
           cellValue.toLowerCase().includes('applicable') ||
           cellValue.toLowerCase() === 'y');
        eventUsage.set(event.name, !!isUsed);
      }

      // Only add if there's a Tealium variable name
      if (tealiumVar) {
        variables.push({
          adobeVar,
          name: name || tealiumVar,
          tealiumVar,
          source,
          eventUsage,
          adobeMapping,
        });
      }
    }

    return { variables, adobeEvents };
  }

  /**
   * Parse Adobe variable string into AdobeMapping
   */
  private parseAdobeMapping(adobeVar: string): AdobeMapping {
    const mapping: AdobeMapping = {};
    const lower = adobeVar.toLowerCase();

    if (lower.match(/^evar\d+$/)) {
      mapping.eVar = adobeVar;
    } else if (lower.match(/^prop\d+$/)) {
      mapping.prop = adobeVar;
    } else if (lower.match(/^event\d+$/)) {
      mapping.event = adobeVar;
    } else if (lower.startsWith('s.')) {
      // Standard variables like s.pageName, s.channel
      const varName = lower.replace('s.', '');
      if (varName === 'pagename') mapping.eVar = 's.pageName';
      else if (varName === 'channel') mapping.prop = 's.channel';
      else if (varName === 'campaign') mapping.eVar = 's.campaign';
    }

    return mapping;
  }

  /**
   * Build SolutionEvent array
   */
  private buildEvents(
    parsedEvents: ParsedEvent[],
    variables: ParsedVariable[],
    _adobeEvents: Map<string, string>
  ): SolutionEvent[] {
    const events: SolutionEvent[] = [];

    // Map event names to Adobe events based on naming
    // Note: handles typos in SDR like "Inernal" instead of "Internal"
    const eventMapping: Record<string, string[]> = {
      'generic_page_load': [],
      'generic_link_click': ['event3'],
      'pdf_download': ['event1'],
      'internal_search_result': ['event2'],
      'inernal_search_result': ['event2'], // Handle typo
      'internal_search_result_clicked': ['event22'],
      'inertnal_search_result_clicked': ['event22'], // Handle typo
      'form_page_load': ['event17'],
      'form_interaction': ['event18'],
      'form_submit_attempt': ['event4'],
      'form_submit_success_event': ['event5'],
      'form_submit_success': ['event5'],
      'video_tracking': ['event6', 'event7', 'event8', 'event9', 'event10'],
      'social_interaction': ['event20'],
      'social_share': ['event19'],
      'exit_link': ['event15'],
      'accordion_click': ['event21'],
    };

    for (const parsedEvent of parsedEvents) {
      // Find variables used in this event
      const eventVariableIds: string[] = [];
      const requiredVariableIds: string[] = [];

      for (const variable of variables) {
        if (variable.eventUsage.get(parsedEvent.name)) {
          const varId = generateId('var');
          eventVariableIds.push(varId);
        }
      }

      // Determine if this is a page view or link event
      const isPageView = parsedEvent.name.includes('page_load') ||
                         parsedEvent.name.includes('page_view');

      // Get Adobe events for this event type
      const adobeEventList = eventMapping[parsedEvent.name] || [];

      events.push({
        id: generateId('evt'),
        name: parsedEvent.name,
        displayName: this.formatDisplayName(parsedEvent.name),
        description: parsedEvent.description,
        tealiumMethod: isPageView ? 'view' : 'link',
        triggerType: isPageView ? 'pageview' : 'click',
        variables: eventVariableIds,
        requiredVariables: requiredVariableIds,
        adobeEvents: adobeEventList,
      });
    }

    return events;
  }

  /**
   * Build SolutionVariable array
   */
  private buildVariables(parsedVariables: ParsedVariable[]): SolutionVariable[] {
    // Deduplicate by tealiumVar (same variable can appear in eVar and prop)
    const varMap = new Map<string, SolutionVariable>();

    for (const pv of parsedVariables) {
      const existing = varMap.get(pv.tealiumVar);

      if (existing) {
        // Merge Adobe mappings
        if (pv.adobeMapping.eVar) existing.adobeMapping!.eVar = pv.adobeMapping.eVar;
        if (pv.adobeMapping.prop) existing.adobeMapping!.prop = pv.adobeMapping.prop;
        if (pv.adobeMapping.event) existing.adobeMapping!.event = pv.adobeMapping.event;
      } else {
        varMap.set(pv.tealiumVar, {
          id: generateId('var'),
          name: pv.tealiumVar,
          description: pv.name,
          dataType: this.inferDataType(pv.tealiumVar),
          sampleValue: this.getSampleValue(pv.tealiumVar),
          isRequired: false,
          source: 'dataLayer',
          sourceConfig: {},
          adobeMapping: pv.adobeMapping,
        });
      }
    }

    return Array.from(varMap.values());
  }

  /**
   * Normalize event name to snake_case
   */
  private normalizeEventName(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');
  }

  /**
   * Format display name from snake_case
   */
  private formatDisplayName(name: string): string {
    return name
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  /**
   * Infer data type from variable name
   */
  private inferDataType(varName: string): DataType {
    const lower = varName.toLowerCase();
    if (lower.includes('time') || lower.includes('timestamp')) return 'number';
    if (lower.includes('count') || lower.includes('num')) return 'number';
    if (lower.includes('flag') || lower.includes('is_')) return 'boolean';
    return 'string';
  }

  /**
   * Get sample value for common variables
   */
  private getSampleValue(varName: string): string {
    const samples: Record<string, string> = {
      'page_name': 'Home Page',
      'page_type': 'homepage',
      'channel': 'web',
      'site_section1': 'Products',
      'site_section2': 'Category',
      'page_url_qs': 'https://example.com/page?param=value',
      'page_url_wqs': 'https://example.com/page',
      'hostname': 'www.example.com',
      'campaign': 'summer_2024',
      'link_name': 'Click Here',
      'link_url': 'https://example.com/target',
      'search_term': 'search query',
      'form_name': 'Contact Form',
      'video_name': 'Product Video',
    };

    return samples[varName] || '';
  }
}

// Export singleton
export const sdrMatrixParser = new SDRMatrixParser();

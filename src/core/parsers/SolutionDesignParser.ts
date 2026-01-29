/**
 * TTags - Solution Design Parser
 * Parses CSV and Excel files containing solution design specifications
 */

import * as XLSX from 'xlsx';
import { generateId } from '@shared/utils';
import type {
  SolutionDesign,
  SolutionVariable,
  SolutionEvent,
  CSVImportConfig,
  CSVColumnMapping,
  DataType,
  VariableSource,
  AdobeMapping,
} from '@shared/types';

// =============================================================================
// Default Column Mappings
// =============================================================================

const DEFAULT_CSV_CONFIG: CSVImportConfig = {
  delimiter: ',',
  hasHeader: true,
  columnMapping: {
    variableName: 0,
    description: 1,
    dataType: 2,
    sampleValue: 3,
    isRequired: 4,
    adobeEvar: 5,
    adobeProp: 6,
    adobeEvent: 7,
  },
};

// Common column header patterns to auto-detect
const COLUMN_PATTERNS = {
  variableName: [
    'variable', 'variable_name', 'variablename', 'name', 'data_layer',
    'datalayer', 'udo', 'udo_variable', 'field', 'key',
  ],
  description: [
    'description', 'desc', 'definition', 'notes', 'comment', 'details',
  ],
  dataType: [
    'type', 'data_type', 'datatype', 'format', 'value_type',
  ],
  sampleValue: [
    'sample', 'sample_value', 'example', 'default', 'default_value', 'value',
  ],
  isRequired: [
    'required', 'is_required', 'mandatory', 'optional',
  ],
  adobeEvar: [
    'evar', 'e_var', 'evars', 'adobe_evar',
  ],
  adobeProp: [
    'prop', 'sprop', 'props', 'adobe_prop',
  ],
  adobeEvent: [
    'event', 'events', 'adobe_event', 'sc_event',
  ],
};

// =============================================================================
// Parser Class
// =============================================================================

export class SolutionDesignParser {
  /**
   * Parse a file (CSV or Excel) into a SolutionDesign object
   */
  async parseFile(file: File): Promise<SolutionDesign> {
    const extension = file.name.split('.').pop()?.toLowerCase();

    if (extension === 'csv') {
      const content = await this.readFileAsText(file);
      return this.parseCSV(content, file.name);
    } else if (extension === 'xlsx' || extension === 'xls') {
      const buffer = await this.readFileAsArrayBuffer(file);
      return this.parseExcel(buffer, file.name);
    } else {
      throw new Error(`Unsupported file format: ${extension}`);
    }
  }

  /**
   * Parse CSV content
   */
  parseCSV(
    content: string,
    filename: string = 'import.csv',
    config: Partial<CSVImportConfig> = {}
  ): SolutionDesign {
    const mergedConfig = { ...DEFAULT_CSV_CONFIG, ...config };
    const lines = this.splitCSVLines(content, mergedConfig.delimiter);

    if (lines.length === 0) {
      throw new Error('CSV file is empty');
    }

    // Auto-detect column mapping from header if present
    let columnMapping = mergedConfig.columnMapping;
    let dataStartRow = 0;

    if (mergedConfig.hasHeader && lines.length > 0) {
      columnMapping = this.autoDetectColumns(lines[0]);
      dataStartRow = 1;
    }

    const variables: SolutionVariable[] = [];

    for (let i = dataStartRow; i < lines.length; i++) {
      const row = lines[i];
      if (row.length === 0 || row.every(cell => !cell.trim())) {
        continue; // Skip empty rows
      }

      const variable = this.parseVariableRow(row, columnMapping);
      if (variable) {
        variables.push(variable);
      }
    }

    // Auto-generate common events based on variable patterns
    const events = this.generateEventsFromVariables(variables);

    return {
      id: generateId('sd'),
      name: filename.replace(/\.(csv|xlsx|xls)$/i, ''),
      version: '1.0.0',
      variables,
      events,
      importedAt: Date.now(),
      source: 'csv',
    };
  }

  /**
   * Parse Excel file
   */
  parseExcel(buffer: ArrayBuffer, filename: string = 'import.xlsx'): SolutionDesign {
    const workbook = XLSX.read(buffer, { type: 'array' });
    const firstSheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[firstSheetName];

    // Convert to array of arrays
    const data = XLSX.utils.sheet_to_json<string[]>(worksheet, { header: 1 });

    if (data.length === 0) {
      throw new Error('Excel file is empty');
    }

    // Auto-detect column mapping from header
    const columnMapping = this.autoDetectColumns(data[0] as string[]);

    const variables: SolutionVariable[] = [];

    for (let i = 1; i < data.length; i++) {
      const row = data[i] as string[];
      if (!row || row.length === 0 || row.every(cell => !cell)) {
        continue;
      }

      const variable = this.parseVariableRow(row, columnMapping);
      if (variable) {
        variables.push(variable);
      }
    }

    const events = this.generateEventsFromVariables(variables);

    return {
      id: generateId('sd'),
      name: filename.replace(/\.(csv|xlsx|xls)$/i, ''),
      version: '1.0.0',
      variables,
      events,
      importedAt: Date.now(),
      source: 'excel',
    };
  }

  /**
   * Parse a single row into a SolutionVariable
   */
  private parseVariableRow(
    row: string[],
    columnMapping: CSVColumnMapping
  ): SolutionVariable | null {
    const getValue = (index: number | undefined): string => {
      if (index === undefined || index < 0 || index >= row.length) {
        return '';
      }
      return (row[index] || '').toString().trim();
    };

    const variableName = getValue(columnMapping.variableName);
    if (!variableName) {
      return null;
    }

    const description = getValue(columnMapping.description);
    const rawDataType = getValue(columnMapping.dataType);
    const sampleValue = getValue(columnMapping.sampleValue);
    const rawRequired = getValue(columnMapping.isRequired);
    const adobeEvar = getValue(columnMapping.adobeEvar);
    const adobeProp = getValue(columnMapping.adobeProp);
    const adobeEvent = getValue(columnMapping.adobeEvent);

    // Parse data type
    const dataType = this.parseDataType(rawDataType);

    // Parse required flag
    const isRequired = this.parseBoolean(rawRequired);

    // Build Adobe mapping if any Adobe fields present
    let adobeMapping: AdobeMapping | undefined;
    if (adobeEvar || adobeProp || adobeEvent) {
      adobeMapping = {};
      if (adobeEvar) adobeMapping.eVar = adobeEvar;
      if (adobeProp) adobeMapping.prop = adobeProp;
      if (adobeEvent) adobeMapping.event = adobeEvent;
    }

    // Determine default source based on variable name patterns
    const source = this.inferVariableSource(variableName);

    return {
      id: generateId('var'),
      name: variableName,
      description,
      dataType,
      sampleValue,
      isRequired,
      source,
      sourceConfig: {},
      adobeMapping,
    };
  }

  /**
   * Auto-detect column mapping from header row
   */
  private autoDetectColumns(headerRow: string[]): CSVColumnMapping {
    const mapping: CSVColumnMapping = {
      variableName: 0, // Default to first column
    };

    const normalizeHeader = (header: string): string => {
      return header.toLowerCase().trim().replace(/[^a-z0-9]/g, '_');
    };

    headerRow.forEach((header, index) => {
      const normalized = normalizeHeader(header || '');

      for (const [field, patterns] of Object.entries(COLUMN_PATTERNS)) {
        if (patterns.some(pattern => normalized.includes(pattern))) {
          (mapping as unknown as Record<string, number>)[field] = index;
          break;
        }
      }
    });

    return mapping;
  }

  /**
   * Parse data type string into DataType enum
   */
  private parseDataType(value: string): DataType {
    const normalized = value.toLowerCase().trim();

    if (normalized.includes('number') || normalized.includes('int') ||
        normalized.includes('float') || normalized.includes('decimal')) {
      return 'number';
    }
    if (normalized.includes('bool') || normalized.includes('flag') ||
        normalized.includes('yes/no')) {
      return 'boolean';
    }
    if (normalized.includes('array') || normalized.includes('list')) {
      return 'array';
    }
    if (normalized.includes('object') || normalized.includes('json')) {
      return 'object';
    }
    return 'string';
  }

  /**
   * Parse boolean from various string formats
   */
  private parseBoolean(value: string): boolean {
    const normalized = value.toLowerCase().trim();
    return ['true', 'yes', '1', 'required', 'mandatory', 'y'].includes(normalized);
  }

  /**
   * Infer variable source from naming patterns
   */
  private inferVariableSource(variableName: string): VariableSource {
    const normalized = variableName.toLowerCase();

    if (normalized.startsWith('page_') || normalized.includes('page_name') ||
        normalized.includes('page_type')) {
      return 'dataLayer';
    }
    if (normalized.includes('url') || normalized.includes('path') ||
        normalized.includes('query') || normalized.includes('param')) {
      return 'url';
    }
    if (normalized.includes('cookie')) {
      return 'cookie';
    }
    if (normalized.includes('meta') || normalized.includes('og_')) {
      return 'meta';
    }
    if (normalized.includes('product_') || normalized.includes('item_') ||
        normalized.includes('sku')) {
      return 'attribute';
    }
    if (normalized.includes('button_') || normalized.includes('link_') ||
        normalized.includes('click_')) {
      return 'text';
    }

    return 'dataLayer';
  }

  /**
   * Generate common events based on variable patterns
   */
  private generateEventsFromVariables(variables: SolutionVariable[]): SolutionEvent[] {
    const events: SolutionEvent[] = [];
    const variableIds = variables.map(v => v.id);

    // Check for page-level variables -> page_view event
    const hasPageVars = variables.some(v =>
      v.name.toLowerCase().includes('page_') ||
      v.name.toLowerCase().includes('site_')
    );

    if (hasPageVars) {
      const pageVars = variables
        .filter(v => v.name.toLowerCase().includes('page_') ||
                    v.name.toLowerCase().includes('site_'))
        .map(v => v.id);

      events.push({
        id: generateId('evt'),
        name: 'page_view',
        displayName: 'Page View',
        description: 'Fires on page load with page-level variables',
        tealiumMethod: 'view',
        triggerType: 'pageview',
        variables: pageVars,
        requiredVariables: pageVars.filter(id => {
          const v = variables.find(vr => vr.id === id);
          return v?.isRequired;
        }),
      });
    }

    // Check for product variables -> product_click, cart_add events
    const hasProductVars = variables.some(v =>
      v.name.toLowerCase().includes('product_') ||
      v.name.toLowerCase().includes('item_')
    );

    if (hasProductVars) {
      const productVars = variables
        .filter(v => v.name.toLowerCase().includes('product_') ||
                    v.name.toLowerCase().includes('item_'))
        .map(v => v.id);

      events.push({
        id: generateId('evt'),
        name: 'product_click',
        displayName: 'Product Click',
        description: 'Fires when user clicks on a product',
        tealiumMethod: 'link',
        triggerType: 'click',
        variables: productVars,
        requiredVariables: [],
      });

      events.push({
        id: generateId('evt'),
        name: 'add_to_cart',
        displayName: 'Add to Cart',
        description: 'Fires when user adds item to cart',
        tealiumMethod: 'link',
        triggerType: 'click',
        variables: productVars,
        requiredVariables: [],
      });
    }

    // Check for form variables -> form_submit event
    const hasFormVars = variables.some(v =>
      v.name.toLowerCase().includes('form_') ||
      v.name.toLowerCase().includes('field_')
    );

    if (hasFormVars) {
      const formVars = variables
        .filter(v => v.name.toLowerCase().includes('form_') ||
                    v.name.toLowerCase().includes('field_'))
        .map(v => v.id);

      events.push({
        id: generateId('evt'),
        name: 'form_submit',
        displayName: 'Form Submit',
        description: 'Fires when user submits a form',
        tealiumMethod: 'link',
        triggerType: 'submit',
        variables: formVars,
        requiredVariables: [],
      });
    }

    // Default click event with all variables
    events.push({
      id: generateId('evt'),
      name: 'generic_click',
      displayName: 'Generic Click',
      description: 'Generic click tracking for any element',
      tealiumMethod: 'link',
      triggerType: 'click',
      variables: variableIds,
      requiredVariables: [],
    });

    return events;
  }

  /**
   * Split CSV content into lines and cells
   */
  private splitCSVLines(content: string, delimiter: string): string[][] {
    const lines: string[][] = [];
    const rows = content.split(/\r?\n/);

    for (const row of rows) {
      if (!row.trim()) continue;

      const cells: string[] = [];
      let current = '';
      let inQuotes = false;

      for (let i = 0; i < row.length; i++) {
        const char = row[i];

        if (char === '"') {
          if (inQuotes && row[i + 1] === '"') {
            current += '"';
            i++;
          } else {
            inQuotes = !inQuotes;
          }
        } else if (char === delimiter && !inQuotes) {
          cells.push(current.trim());
          current = '';
        } else {
          current += char;
        }
      }
      cells.push(current.trim());
      lines.push(cells);
    }

    return lines;
  }

  /**
   * Read file as text
   */
  private readFileAsText(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(reader.error);
      reader.readAsText(file);
    });
  }

  /**
   * Read file as ArrayBuffer
   */
  private readFileAsArrayBuffer(file: File): Promise<ArrayBuffer> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as ArrayBuffer);
      reader.onerror = () => reject(reader.error);
      reader.readAsArrayBuffer(file);
    });
  }
}

// Export singleton instance
export const solutionDesignParser = new SolutionDesignParser();

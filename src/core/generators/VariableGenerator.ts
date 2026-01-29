/**
 * TTags - Variable Generator
 * Generates Tealium iQ variable definitions in JSON format
 */

import type {
  TealiumConfig,
  AppSettings,
  PageMetadata,
  ScannedElement,
  TealiumVariable,
} from '@shared/types';
import { STANDARD_DATA_LAYER_VARS } from '@shared/constants';
import { generateId } from '@shared/utils';

export class VariableGenerator {
  constructor(_config: TealiumConfig, _settings: AppSettings) {
    // Config and settings reserved for future use
  }

  /**
   * Generate Tealium variable definitions as JSON
   */
  generate(metadata: PageMetadata, elements: ScannedElement[]): string {
    const variables = this.buildVariables(metadata, elements);
    return JSON.stringify(variables, null, 2);
  }

  /**
   * Build the list of variables
   */
  private buildVariables(
    _metadata: PageMetadata,
    elements: ScannedElement[]
  ): TealiumVariable[] {
    const variables: TealiumVariable[] = [];

    // Add standard page variables
    variables.push(...this.getPageVariables());

    // Add event variables
    variables.push(...this.getEventVariables());

    // Add element-specific variables
    variables.push(...this.getElementVariables(elements));

    return variables;
  }

  private getPageVariables(): TealiumVariable[] {
    return STANDARD_DATA_LAYER_VARS.page.map((varDef) => ({
      id: generateId('var'),
      name: varDef.name,
      type: 'UDO',
      description: varDef.description,
      defaultValue: '',
      mappedTo: `utag_data.${varDef.name}`,
      dataType: 'string',
      isRequired: true,
      isArray: false,
    }));
  }

  private getEventVariables(): TealiumVariable[] {
    return [
      {
        id: generateId('var'),
        name: 'event_name',
        type: 'UDO',
        description: 'Name of the event being tracked',
        defaultValue: 'page_view',
        mappedTo: 'utag_data.event_name',
        dataType: 'string',
        isRequired: true,
        isArray: false,
      },
      {
        id: generateId('var'),
        name: 'event_category',
        type: 'UDO',
        description: 'Category of the event',
        defaultValue: '',
        mappedTo: 'utag_data.event_category',
        dataType: 'string',
        isRequired: false,
        isArray: false,
      },
      {
        id: generateId('var'),
        name: 'event_action',
        type: 'UDO',
        description: 'Action of the event',
        defaultValue: '',
        mappedTo: 'utag_data.event_action',
        dataType: 'string',
        isRequired: false,
        isArray: false,
      },
      {
        id: generateId('var'),
        name: 'event_label',
        type: 'UDO',
        description: 'Label for the event',
        defaultValue: '',
        mappedTo: 'utag_data.event_label',
        dataType: 'string',
        isRequired: false,
        isArray: false,
      },
    ];
  }

  private getElementVariables(elements: ScannedElement[]): TealiumVariable[] {
    const variables: TealiumVariable[] = [];

    // Add click tracking variables if there are button/link elements
    const hasClickElements = elements.some(
      (el) => el.type === 'button' || el.type === 'link'
    );

    if (hasClickElements) {
      variables.push(
        {
          id: generateId('var'),
          name: 'click_text',
          type: 'UDO',
          description: 'Text content of clicked element',
          defaultValue: '',
          mappedTo: 'utag_data.click_text',
          dataType: 'string',
          isRequired: false,
          isArray: false,
        },
        {
          id: generateId('var'),
          name: 'click_id',
          type: 'UDO',
          description: 'ID attribute of clicked element',
          defaultValue: '',
          mappedTo: 'utag_data.click_id',
          dataType: 'string',
          isRequired: false,
          isArray: false,
        },
        {
          id: generateId('var'),
          name: 'click_classes',
          type: 'UDO',
          description: 'CSS classes of clicked element',
          defaultValue: '',
          mappedTo: 'utag_data.click_classes',
          dataType: 'string',
          isRequired: false,
          isArray: false,
        },
        {
          id: generateId('var'),
          name: 'click_href',
          type: 'UDO',
          description: 'Href attribute of clicked link',
          defaultValue: '',
          mappedTo: 'utag_data.click_href',
          dataType: 'string',
          isRequired: false,
          isArray: false,
        },
        {
          id: generateId('var'),
          name: 'click_element',
          type: 'UDO',
          description: 'Tracking name of clicked element',
          defaultValue: '',
          mappedTo: 'utag_data.click_element',
          dataType: 'string',
          isRequired: false,
          isArray: false,
        }
      );
    }

    // Add form tracking variables if there are form elements
    const hasFormElements = elements.some((el) => el.type === 'form');

    if (hasFormElements) {
      variables.push(
        {
          id: generateId('var'),
          name: 'form_id',
          type: 'UDO',
          description: 'ID of submitted form',
          defaultValue: '',
          mappedTo: 'utag_data.form_id',
          dataType: 'string',
          isRequired: false,
          isArray: false,
        },
        {
          id: generateId('var'),
          name: 'form_name',
          type: 'UDO',
          description: 'Name/identifier of submitted form',
          defaultValue: '',
          mappedTo: 'utag_data.form_name',
          dataType: 'string',
          isRequired: false,
          isArray: false,
        },
        {
          id: generateId('var'),
          name: 'form_action',
          type: 'UDO',
          description: 'Action URL of submitted form',
          defaultValue: '',
          mappedTo: 'utag_data.form_action',
          dataType: 'string',
          isRequired: false,
          isArray: false,
        },
        {
          id: generateId('var'),
          name: 'form_method',
          type: 'UDO',
          description: 'HTTP method of submitted form',
          defaultValue: '',
          mappedTo: 'utag_data.form_method',
          dataType: 'string',
          isRequired: false,
          isArray: false,
        },
        {
          id: generateId('var'),
          name: 'form_fields',
          type: 'UDO',
          description: 'Comma-separated list of form field names',
          defaultValue: '',
          mappedTo: 'utag_data.form_fields',
          dataType: 'string',
          isRequired: false,
          isArray: false,
        }
      );
    }

    return variables;
  }
}

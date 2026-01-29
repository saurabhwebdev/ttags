/**
 * TTags - Scanner Store
 * Manages page scanning state and results
 */

import { create } from 'zustand';
import type { ScanResults, ScanOptions, ScannedElement } from '@shared/types';
import { DEFAULT_SCAN_OPTIONS } from '@shared/constants';
import { generateId } from '@shared/utils';

interface ScannerState {
  // Scan state
  isScanning: boolean;
  isPicking: boolean;
  scanProgress: number;
  lastScanUrl: string | null;

  // Scan options
  options: ScanOptions;
  setOptions: (options: Partial<ScanOptions>) => void;
  resetOptions: () => void;

  // Scan results
  results: ScanResults | null;
  setResults: (results: ScanResults) => void;
  clearResults: () => void;

  // Scanning actions
  startScan: () => void;
  completeScan: (results: ScanResults) => void;
  failScan: (error: string) => void;

  // Element picker
  startPicking: () => void;
  stopPicking: () => void;
  addPickedElement: (element: ScannedElement) => void;

  // Element selection
  toggleElementSelection: (elementId: string, category: keyof ScanResults['elements']) => void;
  selectAllInCategory: (category: keyof ScanResults['elements'], selected: boolean) => void;
  getSelectedElements: () => ScannedElement[];
  getSelectedCount: () => number;

  // Element management
  updateElementTracking: (
    elementId: string,
    category: keyof ScanResults['elements'],
    trackingName: string,
    eventName: string
  ) => void;
  removeElement: (elementId: string, category: keyof ScanResults['elements']) => void;

  // Error state
  error: string | null;
  clearError: () => void;
}

export const useScannerStore = create<ScannerState>((set, get) => ({
  // Initial state
  isScanning: false,
  isPicking: false,
  scanProgress: 0,
  lastScanUrl: null,
  options: DEFAULT_SCAN_OPTIONS,
  results: null,
  error: null,

  // Options
  setOptions: (options) =>
    set((state) => ({
      options: { ...state.options, ...options },
    })),

  resetOptions: () =>
    set({ options: DEFAULT_SCAN_OPTIONS }),

  // Results
  setResults: (results) =>
    set({ results, lastScanUrl: results.url }),

  clearResults: () =>
    set({ results: null, lastScanUrl: null }),

  // Scanning
  startScan: () =>
    set({ isScanning: true, scanProgress: 0, error: null }),

  completeScan: (results) =>
    set({
      isScanning: false,
      scanProgress: 100,
      results,
      lastScanUrl: results.url,
      error: null,
    }),

  failScan: (error) =>
    set({
      isScanning: false,
      scanProgress: 0,
      error,
    }),

  // Element picker
  startPicking: () =>
    set({ isPicking: true }),

  stopPicking: () =>
    set({ isPicking: false }),

  addPickedElement: (element) =>
    set((state) => {
      if (!state.results) return state;

      const newElement: ScannedElement = {
        ...element,
        id: generateId('el'),
        isSelected: true,
      };

      return {
        results: {
          ...state.results,
          elements: {
            ...state.results.elements,
            custom: [...state.results.elements.custom, newElement],
          },
          summary: {
            ...state.results.summary,
            customCount: state.results.summary.customCount + 1,
            totalElements: state.results.summary.totalElements + 1,
          },
        },
      };
    }),

  // Element selection
  toggleElementSelection: (elementId, category) =>
    set((state) => {
      if (!state.results) return state;

      const elements = state.results.elements[category] as ScannedElement[];
      const updatedElements = elements.map((el) =>
        el.id === elementId ? { ...el, isSelected: !el.isSelected } : el
      );

      return {
        results: {
          ...state.results,
          elements: {
            ...state.results.elements,
            [category]: updatedElements,
          },
        },
      };
    }),

  selectAllInCategory: (category, selected) =>
    set((state) => {
      if (!state.results) return state;

      const elements = state.results.elements[category] as ScannedElement[];
      const updatedElements = elements.map((el) => ({
        ...el,
        isSelected: selected,
      }));

      return {
        results: {
          ...state.results,
          elements: {
            ...state.results.elements,
            [category]: updatedElements,
          },
        },
      };
    }),

  getSelectedElements: () => {
    const { results } = get();
    if (!results) return [];

    const selected: ScannedElement[] = [];

    Object.values(results.elements).forEach((categoryElements) => {
      (categoryElements as ScannedElement[]).forEach((el) => {
        if (el.isSelected) {
          selected.push(el);
        }
      });
    });

    return selected;
  },

  getSelectedCount: () => {
    const { results } = get();
    if (!results) return 0;

    let count = 0;
    Object.values(results.elements).forEach((categoryElements) => {
      (categoryElements as ScannedElement[]).forEach((el) => {
        if (el.isSelected) count++;
      });
    });

    return count;
  },

  // Element management
  updateElementTracking: (elementId, category, trackingName, eventName) =>
    set((state) => {
      if (!state.results) return state;

      const elements = state.results.elements[category] as ScannedElement[];
      const updatedElements = elements.map((el) =>
        el.id === elementId
          ? { ...el, trackingName, eventName }
          : el
      );

      return {
        results: {
          ...state.results,
          elements: {
            ...state.results.elements,
            [category]: updatedElements,
          },
        },
      };
    }),

  removeElement: (elementId, category) =>
    set((state) => {
      if (!state.results) return state;

      const elements = state.results.elements[category] as ScannedElement[];
      const updatedElements = elements.filter((el) => el.id !== elementId);

      const countKey = `${category}Count` as keyof typeof state.results.summary;

      return {
        results: {
          ...state.results,
          elements: {
            ...state.results.elements,
            [category]: updatedElements,
          },
          summary: {
            ...state.results.summary,
            [countKey]: updatedElements.length,
            totalElements: state.results.summary.totalElements - 1,
          },
        },
      };
    }),

  // Error
  clearError: () =>
    set({ error: null }),
}));

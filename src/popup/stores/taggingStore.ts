/**
 * TTags - Tagging Store
 * Manages solution design, variable mappings, and live tagging state
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  SolutionDesign,
  SolutionVariable,
  SolutionEvent,
  ElementMapping,
  FiredTag,
  InterceptedCall,
} from '@shared/types';
import { generateId } from '@shared/utils';

// =============================================================================
// Store Types
// =============================================================================

interface TealiumStatus {
  isLoaded: boolean;
  isMonitoring: boolean;
  account: string;
  profile: string;
  environment: string;
  firedTagsCount: number;
  interceptedCallsCount: number;
  activeListeners: number;
}

interface TaggingState {
  // Solution Design
  solutionDesign: SolutionDesign | null;
  isImporting: boolean;
  importError: string | null;

  // Element Mappings
  elementMappings: ElementMapping[];

  // Live Tagging State
  tealiumStatus: TealiumStatus | null;
  isInjecting: boolean;
  firedTags: FiredTag[];
  interceptedCalls: InterceptedCall[];
  isMonitoring: boolean;
  isAutoEnrichEnabled: boolean;

  // Selected items for mapping
  selectedElementId: string | null;
  selectedEventId: string | null;

  // Actions - Solution Design
  setSolutionDesign: (design: SolutionDesign) => void;
  clearSolutionDesign: () => void;
  setImporting: (importing: boolean) => void;
  setImportError: (error: string | null) => void;
  addVariable: (variable: Omit<SolutionVariable, 'id'>) => void;
  updateVariable: (id: string, updates: Partial<SolutionVariable>) => void;
  deleteVariable: (id: string) => void;
  addEvent: (event: Omit<SolutionEvent, 'id'>) => void;
  updateEvent: (id: string, updates: Partial<SolutionEvent>) => void;
  deleteEvent: (id: string) => void;

  // Actions - Element Mappings
  addElementMapping: (mapping: Omit<ElementMapping, 'id'>) => void;
  updateElementMapping: (id: string, updates: Partial<ElementMapping>) => void;
  deleteElementMapping: (id: string) => void;
  clearElementMappings: () => void;
  getMappingForElement: (elementId: string) => ElementMapping | undefined;

  // Actions - Live Tagging
  setTealiumStatus: (status: TealiumStatus | null) => void;
  setInjecting: (injecting: boolean) => void;
  addFiredTag: (tag: FiredTag) => void;
  addInterceptedCall: (call: InterceptedCall) => void;
  clearFiredTags: () => void;
  clearInterceptedCalls: () => void;
  setMonitoring: (monitoring: boolean) => void;
  setAutoEnrichEnabled: (enabled: boolean) => void;

  // Actions - Selection
  setSelectedElementId: (id: string | null) => void;
  setSelectedEventId: (id: string | null) => void;

  // Helper getters
  getVariable: (id: string) => SolutionVariable | undefined;
  getEvent: (id: string) => SolutionEvent | undefined;
  getVariablesByIds: (ids: string[]) => SolutionVariable[];
}

// =============================================================================
// Store Implementation
// =============================================================================

export const useTaggingStore = create<TaggingState>()(
  persist(
    (set, get) => ({
      // Initial State
      solutionDesign: null,
      isImporting: false,
      importError: null,
      elementMappings: [],
      tealiumStatus: null,
      isInjecting: false,
      firedTags: [],
      interceptedCalls: [],
      isMonitoring: false,
      isAutoEnrichEnabled: false,
      selectedElementId: null,
      selectedEventId: null,

      // Solution Design Actions
      setSolutionDesign: (design) =>
        set({ solutionDesign: design, importError: null }),

      clearSolutionDesign: () =>
        set({
          solutionDesign: null,
          elementMappings: [],
          selectedElementId: null,
          selectedEventId: null,
        }),

      setImporting: (importing) => set({ isImporting: importing }),

      setImportError: (error) => set({ importError: error }),

      addVariable: (variable) =>
        set((state) => {
          if (!state.solutionDesign) return state;
          const newVariable: SolutionVariable = {
            ...variable,
            id: generateId('var'),
          };
          return {
            solutionDesign: {
              ...state.solutionDesign,
              variables: [...state.solutionDesign.variables, newVariable],
            },
          };
        }),

      updateVariable: (id, updates) =>
        set((state) => {
          if (!state.solutionDesign) return state;
          return {
            solutionDesign: {
              ...state.solutionDesign,
              variables: state.solutionDesign.variables.map((v) =>
                v.id === id ? { ...v, ...updates } : v
              ),
            },
          };
        }),

      deleteVariable: (id) =>
        set((state) => {
          if (!state.solutionDesign) return state;
          return {
            solutionDesign: {
              ...state.solutionDesign,
              variables: state.solutionDesign.variables.filter((v) => v.id !== id),
              // Also remove from event variable lists
              events: state.solutionDesign.events.map((e) => ({
                ...e,
                variables: e.variables.filter((vId) => vId !== id),
                requiredVariables: e.requiredVariables.filter((vId) => vId !== id),
              })),
            },
          };
        }),

      addEvent: (event) =>
        set((state) => {
          if (!state.solutionDesign) return state;
          const newEvent: SolutionEvent = {
            ...event,
            id: generateId('evt'),
          };
          return {
            solutionDesign: {
              ...state.solutionDesign,
              events: [...state.solutionDesign.events, newEvent],
            },
          };
        }),

      updateEvent: (id, updates) =>
        set((state) => {
          if (!state.solutionDesign) return state;
          return {
            solutionDesign: {
              ...state.solutionDesign,
              events: state.solutionDesign.events.map((e) =>
                e.id === id ? { ...e, ...updates } : e
              ),
            },
          };
        }),

      deleteEvent: (id) =>
        set((state) => {
          if (!state.solutionDesign) return state;
          return {
            solutionDesign: {
              ...state.solutionDesign,
              events: state.solutionDesign.events.filter((e) => e.id !== id),
            },
            // Also remove element mappings using this event
            elementMappings: state.elementMappings.filter((m) => m.eventId !== id),
          };
        }),

      // Element Mapping Actions
      addElementMapping: (mapping) =>
        set((state) => ({
          elementMappings: [
            ...state.elementMappings,
            { ...mapping, id: generateId('map') },
          ],
        })),

      updateElementMapping: (id, updates) =>
        set((state) => ({
          elementMappings: state.elementMappings.map((m) =>
            m.id === id ? { ...m, ...updates } : m
          ),
        })),

      deleteElementMapping: (id) =>
        set((state) => ({
          elementMappings: state.elementMappings.filter((m) => m.id !== id),
        })),

      clearElementMappings: () => set({ elementMappings: [] }),

      getMappingForElement: (elementId) =>
        get().elementMappings.find((m) => m.elementId === elementId),

      // Live Tagging Actions
      setTealiumStatus: (status) => set({ tealiumStatus: status }),

      setInjecting: (injecting) => set({ isInjecting: injecting }),

      addFiredTag: (tag) =>
        set((state) => ({
          firedTags: [...state.firedTags, tag],
        })),

      addInterceptedCall: (call) =>
        set((state) => ({
          interceptedCalls: [...state.interceptedCalls, call],
        })),

      clearFiredTags: () => set({ firedTags: [] }),

      clearInterceptedCalls: () => set({ interceptedCalls: [] }),

      setMonitoring: (monitoring) => set({ isMonitoring: monitoring }),

      setAutoEnrichEnabled: (enabled) => set({ isAutoEnrichEnabled: enabled }),

      // Selection Actions
      setSelectedElementId: (id) => set({ selectedElementId: id }),

      setSelectedEventId: (id) => set({ selectedEventId: id }),

      // Helper Getters
      getVariable: (id) =>
        get().solutionDesign?.variables.find((v) => v.id === id),

      getEvent: (id) => get().solutionDesign?.events.find((e) => e.id === id),

      getVariablesByIds: (ids) => {
        const variables = get().solutionDesign?.variables || [];
        return ids.map((id) => variables.find((v) => v.id === id)).filter(Boolean) as SolutionVariable[];
      },
    }),
    {
      name: 'ttags-tagging-store',
      partialize: (state) => ({
        solutionDesign: state.solutionDesign,
        elementMappings: state.elementMappings,
        isAutoEnrichEnabled: state.isAutoEnrichEnabled,
      }),
    }
  )
);

// =============================================================================
// Selectors
// =============================================================================

export const selectSolutionDesign = (state: TaggingState) => state.solutionDesign;
export const selectVariables = (state: TaggingState) =>
  state.solutionDesign?.variables || [];
export const selectEvents = (state: TaggingState) =>
  state.solutionDesign?.events || [];
export const selectElementMappings = (state: TaggingState) => state.elementMappings;
export const selectFiredTags = (state: TaggingState) => state.firedTags;
export const selectInterceptedCalls = (state: TaggingState) => state.interceptedCalls;
export const selectIsMonitoring = (state: TaggingState) => state.isMonitoring;
export const selectTealiumStatus = (state: TaggingState) => state.tealiumStatus;

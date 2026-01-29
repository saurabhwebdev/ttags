/**
 * TTags - UI Store
 * Manages UI state, navigation, and notifications
 */

import { create } from 'zustand';
import type { TabId, Notification, NotificationType } from '@shared/types';
import { generateId } from '@shared/utils';
import { TOAST_DURATION } from '@shared/constants';

interface UIState {
  // Navigation
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
  previousTab: TabId | null;
  goBack: () => void;

  // Loading states
  isLoading: boolean;
  loadingMessage: string;
  setLoading: (loading: boolean, message?: string) => void;

  // Modals
  activeModal: string | null;
  modalData: unknown;
  openModal: (modalId: string, data?: unknown) => void;
  closeModal: () => void;

  // Notifications/Toasts
  notifications: Notification[];
  addNotification: (
    type: NotificationType,
    title: string,
    message: string,
    duration?: number
  ) => void;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;

  // Shortcuts
  showSuccess: (title: string, message?: string) => void;
  showError: (title: string, message?: string) => void;
  showWarning: (title: string, message?: string) => void;
  showInfo: (title: string, message?: string) => void;

  // Sidebar/panels
  isSidebarOpen: boolean;
  toggleSidebar: () => void;

  // Code preview
  previewTab: string;
  setPreviewTab: (tab: string) => void;

  // Expanded sections
  expandedSections: Set<string>;
  toggleSection: (sectionId: string) => void;
  expandSection: (sectionId: string) => void;
  collapseSection: (sectionId: string) => void;
  expandAllSections: () => void;
  collapseAllSections: () => void;
}

export const useUIStore = create<UIState>((set, get) => ({
  // Initial state
  activeTab: 'scan',
  previousTab: null,
  isLoading: false,
  loadingMessage: '',
  activeModal: null,
  modalData: null,
  notifications: [],
  isSidebarOpen: false,
  previewTab: 'utag_data',
  expandedSections: new Set(['buttons', 'links', 'forms']),

  // Navigation
  setActiveTab: (tab) =>
    set((state) => ({
      activeTab: tab,
      previousTab: state.activeTab,
    })),

  goBack: () =>
    set((state) => ({
      activeTab: state.previousTab || 'scan',
      previousTab: null,
    })),

  // Loading
  setLoading: (loading, message = '') =>
    set({ isLoading: loading, loadingMessage: message }),

  // Modals
  openModal: (modalId, data = null) =>
    set({ activeModal: modalId, modalData: data }),

  closeModal: () =>
    set({ activeModal: null, modalData: null }),

  // Notifications
  addNotification: (type, title, message, duration = TOAST_DURATION.medium) => {
    const id = generateId('notif');
    const notification: Notification = { id, type, title, message, duration };

    set((state) => ({
      notifications: [...state.notifications, notification],
    }));

    // Auto-remove after duration
    if (duration > 0) {
      setTimeout(() => {
        get().removeNotification(id);
      }, duration);
    }
  },

  removeNotification: (id) =>
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    })),

  clearNotifications: () =>
    set({ notifications: [] }),

  // Notification shortcuts
  showSuccess: (title, message = '') =>
    get().addNotification('success', title, message),

  showError: (title, message = '') =>
    get().addNotification('error', title, message, TOAST_DURATION.long),

  showWarning: (title, message = '') =>
    get().addNotification('warning', title, message),

  showInfo: (title, message = '') =>
    get().addNotification('info', title, message),

  // Sidebar
  toggleSidebar: () =>
    set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),

  // Preview tab
  setPreviewTab: (tab) =>
    set({ previewTab: tab }),

  // Expanded sections
  toggleSection: (sectionId) =>
    set((state) => {
      const newSet = new Set(state.expandedSections);
      if (newSet.has(sectionId)) {
        newSet.delete(sectionId);
      } else {
        newSet.add(sectionId);
      }
      return { expandedSections: newSet };
    }),

  expandSection: (sectionId) =>
    set((state) => {
      const newSet = new Set(state.expandedSections);
      newSet.add(sectionId);
      return { expandedSections: newSet };
    }),

  collapseSection: (sectionId) =>
    set((state) => {
      const newSet = new Set(state.expandedSections);
      newSet.delete(sectionId);
      return { expandedSections: newSet };
    }),

  expandAllSections: () =>
    set({
      expandedSections: new Set([
        'metadata',
        'buttons',
        'links',
        'forms',
        'images',
        'videos',
        'custom',
      ]),
    }),

  collapseAllSections: () =>
    set({ expandedSections: new Set() }),
}));

/**
 * TTags - Toast Component
 * Notification toasts with auto-dismiss
 */

import React from 'react';
import { CheckCircle, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';
import { cn } from '@shared/utils';
import type { Notification, NotificationType } from '@shared/types';

export interface ToastProps extends Notification {
  onDismiss: (id: string) => void;
}

const iconMap: Record<NotificationType, React.ReactNode> = {
  success: <CheckCircle className="w-5 h-5" />,
  error: <AlertCircle className="w-5 h-5" />,
  warning: <AlertTriangle className="w-5 h-5" />,
  info: <Info className="w-5 h-5" />,
};

const variantStyles: Record<NotificationType, string> = {
  success: `
    bg-success-50 border-success-200 text-success-800
    dark:bg-success-900/20 dark:border-success-800 dark:text-success-300
  `,
  error: `
    bg-error-50 border-error-200 text-error-800
    dark:bg-error-900/20 dark:border-error-800 dark:text-error-300
  `,
  warning: `
    bg-warning-50 border-warning-200 text-warning-800
    dark:bg-warning-900/20 dark:border-warning-800 dark:text-warning-300
  `,
  info: `
    bg-primary-50 border-primary-200 text-primary-800
    dark:bg-primary-900/20 dark:border-primary-800 dark:text-primary-300
  `,
};

const iconColors: Record<NotificationType, string> = {
  success: 'text-success-500',
  error: 'text-error-500',
  warning: 'text-warning-500',
  info: 'text-primary-500',
};

export const Toast: React.FC<ToastProps> = ({
  id,
  type,
  title,
  message,
  onDismiss,
}) => {
  return (
    <div
      className={cn(
        'flex items-start gap-3 p-3 rounded-lg border shadow-md',
        'animate-slide-up',
        variantStyles[type]
      )}
      role="alert"
    >
      <span className={cn('flex-shrink-0 mt-0.5', iconColors[type])}>
        {iconMap[type]}
      </span>

      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm">{title}</p>
        {message && (
          <p className="mt-0.5 text-xs opacity-80">{message}</p>
        )}
      </div>

      <button
        type="button"
        onClick={() => onDismiss(id)}
        className={cn(
          'flex-shrink-0 p-1 rounded-md',
          'hover:bg-black/10 dark:hover:bg-white/10',
          'transition-colors duration-150'
        )}
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

// Toast Container
export interface ToastContainerProps {
  notifications: Notification[];
  onDismiss: (id: string) => void;
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
}

const positionStyles = {
  'top-right': 'top-4 right-4',
  'top-left': 'top-4 left-4',
  'bottom-right': 'bottom-4 right-4',
  'bottom-left': 'bottom-4 left-4',
};

export const ToastContainer: React.FC<ToastContainerProps> = ({
  notifications,
  onDismiss,
  position = 'top-right',
}) => {
  if (notifications.length === 0) return null;

  return (
    <div
      className={cn(
        'fixed z-50 flex flex-col gap-2 max-w-xs w-full',
        positionStyles[position]
      )}
    >
      {notifications.map((notification) => (
        <Toast
          key={notification.id}
          {...notification}
          onDismiss={onDismiss}
        />
      ))}
    </div>
  );
};

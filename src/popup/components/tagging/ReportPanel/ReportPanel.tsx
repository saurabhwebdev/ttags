/**
 * TTags - ReportPanel Component
 * Shows tagging session report with stats, untagged elements, and SDR coverage
 */

import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  RefreshCw,
  ChevronDown,
  ChevronRight,
  Target,
  Zap,
  FileWarning,
  TrendingUp,
} from 'lucide-react';
import { cn } from '@shared/utils';
import { Button, Badge } from '@popup/components/common';
import { sendToContentScript } from '@shared/messaging';
import type { TaggingReport, UntaggedElement } from '@shared/types';

export const ReportPanel: React.FC = () => {
  const [report, setReport] = useState<TaggingReport | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['summary']));

  const toggleSection = (section: string) => {
    setExpandedSections(prev => {
      const next = new Set(prev);
      if (next.has(section)) {
        next.delete(section);
      } else {
        next.add(section);
      }
      return next;
    });
  };

  const fetchReport = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await sendToContentScript('GET_TAGGING_REPORT', {}) as {
        success: boolean;
        report?: TaggingReport;
        error?: string;
      };

      if (response.success && response.report) {
        setReport(response.report);
      } else {
        setError(response.error || 'Failed to fetch report');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch report');
    } finally {
      setIsLoading(false);
    }
  };

  const clearTracking = async () => {
    try {
      await sendToContentScript('CLEAR_TRACKING', {});
      await fetchReport();
    } catch (err) {
      console.error('Failed to clear tracking:', err);
    }
  };

  useEffect(() => {
    fetchReport();
    // Refresh every 5 seconds while panel is open
    const interval = setInterval(fetchReport, 5000);
    return () => clearInterval(interval);
  }, []);

  if (isLoading && !report) {
    return (
      <div className="flex items-center justify-center h-32">
        <RefreshCw className="w-5 h-5 animate-spin text-primary-500" />
      </div>
    );
  }

  if (error && !report) {
    return (
      <div className="p-4 text-center">
        <AlertTriangle className="w-8 h-8 mx-auto mb-2 text-warning-500" />
        <p className="text-sm text-neutral-600 dark:text-dark-muted">{error}</p>
        <Button variant="secondary" size="sm" onClick={fetchReport} className="mt-2">
          Retry
        </Button>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="p-4 text-center">
        <BarChart3 className="w-8 h-8 mx-auto mb-2 text-neutral-400" />
        <p className="text-sm text-neutral-600 dark:text-dark-muted">
          Enable Auto-Enrich to start tracking
        </p>
      </div>
    );
  }

  const matchRate = report.totalElementsScanned > 0
    ? ((report.totalElementsTagged / report.totalElementsScanned) * 100).toFixed(1)
    : '0';

  return (
    <div className="flex flex-col h-full overflow-auto">
      {/* Header */}
      <div className="p-4 border-b border-neutral-200 dark:border-dark-border">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-neutral-800 dark:text-dark-text flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-primary-500" />
            Tagging Report
          </h3>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={fetchReport}
              leftIcon={<RefreshCw className={cn('w-3 h-3', isLoading && 'animate-spin')} />}
            >
              Refresh
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={clearTracking}
            >
              Clear
            </Button>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-4 gap-2 mt-3">
          <div className="p-2 bg-success-50 dark:bg-success-900/20 rounded-md text-center">
            <p className="text-lg font-bold text-success-600 dark:text-success-400">
              {report.totalElementsTagged}
            </p>
            <p className="text-2xs text-success-700 dark:text-success-500">Tagged</p>
          </div>
          <div className="p-2 bg-warning-50 dark:bg-warning-900/20 rounded-md text-center">
            <p className="text-lg font-bold text-warning-600 dark:text-warning-400">
              {report.totalFallbackTags}
            </p>
            <p className="text-2xs text-warning-700 dark:text-warning-500">Fallback</p>
          </div>
          <div className="p-2 bg-error-50 dark:bg-error-900/20 rounded-md text-center">
            <p className="text-lg font-bold text-error-600 dark:text-error-400">
              {report.totalElementsUntagged}
            </p>
            <p className="text-2xs text-error-700 dark:text-error-500">Untagged</p>
          </div>
          <div className="p-2 bg-primary-50 dark:bg-primary-900/20 rounded-md text-center">
            <p className="text-lg font-bold text-primary-600 dark:text-primary-400">
              {matchRate}%
            </p>
            <p className="text-2xs text-primary-700 dark:text-primary-500">Match Rate</p>
          </div>
        </div>
      </div>

      {/* Sections */}
      <div className="flex-1 overflow-auto px-4 py-3 space-y-3">
        {/* SDR Coverage */}
        <Section
          title="SDR Coverage"
          icon={<Target className="w-4 h-4 text-secondary-500" />}
          isExpanded={expandedSections.has('coverage')}
          onToggle={() => toggleSection('coverage')}
          badge={`${report.sdrCoverage.eventCoverage.toFixed(0)}%`}
          badgeVariant="info"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-neutral-600 dark:text-dark-muted">Events Used</span>
              <span className="font-medium text-neutral-800 dark:text-dark-text">
                {report.sdrCoverage.eventsUsed} / {report.sdrCoverage.totalEvents}
              </span>
            </div>
            <div className="w-full h-2 bg-neutral-200 dark:bg-dark-border rounded-full overflow-hidden">
              <div
                className="h-full bg-secondary-500 rounded-full transition-all"
                style={{ width: `${report.sdrCoverage.eventCoverage}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-xs mt-3">
              <span className="text-neutral-600 dark:text-dark-muted">Variables Used</span>
              <span className="font-medium text-neutral-800 dark:text-dark-text">
                {report.sdrCoverage.variablesUsed} / {report.sdrCoverage.totalVariables}
              </span>
            </div>
            <div className="w-full h-2 bg-neutral-200 dark:bg-dark-border rounded-full overflow-hidden">
              <div
                className="h-full bg-primary-500 rounded-full transition-all"
                style={{ width: `${report.sdrCoverage.variableCoverage}%` }}
              />
            </div>
          </div>
        </Section>

        {/* Tags by Event */}
        <Section
          title="Tags by Event"
          icon={<Zap className="w-4 h-4 text-warning-500" />}
          isExpanded={expandedSections.has('events')}
          onToggle={() => toggleSection('events')}
          badge={Object.keys(report.tagsByEvent).length.toString()}
        >
          {Object.keys(report.tagsByEvent).length === 0 ? (
            <p className="text-xs text-neutral-500 dark:text-dark-muted text-center py-2">
              No events fired yet
            </p>
          ) : (
            <div className="space-y-1 max-h-32 overflow-auto">
              {Object.entries(report.tagsByEvent)
                .sort(([, a], [, b]) => b - a)
                .map(([eventName, count]) => (
                  <div
                    key={eventName}
                    className="flex items-center justify-between px-2 py-1 rounded bg-neutral-50 dark:bg-dark-bg"
                  >
                    <span className="text-xs text-neutral-700 dark:text-dark-text truncate">
                      {eventName}
                    </span>
                    <Badge variant="primary" size="sm">{count}</Badge>
                  </div>
                ))}
            </div>
          )}
        </Section>

        {/* Adobe Events */}
        {Object.keys(report.adobeEventsFired).length > 0 && (
          <Section
            title="Adobe Events"
            icon={<TrendingUp className="w-4 h-4 text-info-500" />}
            isExpanded={expandedSections.has('adobeEvents')}
            onToggle={() => toggleSection('adobeEvents')}
            badge={Object.keys(report.adobeEventsFired).length.toString()}
          >
            <div className="flex flex-wrap gap-1">
              {Object.entries(report.adobeEventsFired)
                .sort(([, a], [, b]) => b - a)
                .map(([event, count]) => (
                  <Badge key={event} variant="info" size="sm">
                    {event}: {count}
                  </Badge>
                ))}
            </div>
          </Section>
        )}

        {/* Untagged Elements */}
        <Section
          title="Untagged Elements"
          icon={<FileWarning className="w-4 h-4 text-error-500" />}
          isExpanded={expandedSections.has('untagged')}
          onToggle={() => toggleSection('untagged')}
          badge={report.untaggedElements.length.toString()}
          badgeVariant={report.untaggedElements.length > 0 ? 'error' : 'default'}
        >
          {report.untaggedElements.length === 0 ? (
            <div className="flex items-center gap-2 text-xs text-success-600 dark:text-success-400">
              <CheckCircle2 className="w-4 h-4" />
              All elements matched SDR rules
            </div>
          ) : (
            <div className="space-y-2 max-h-48 overflow-auto">
              {report.untaggedElements.map((untagged) => (
                <UntaggedElementRow key={untagged.id} untagged={untagged} />
              ))}
            </div>
          )}
        </Section>

        {/* Errors */}
        {report.errors.length > 0 && (
          <Section
            title="Errors"
            icon={<XCircle className="w-4 h-4 text-error-500" />}
            isExpanded={expandedSections.has('errors')}
            onToggle={() => toggleSection('errors')}
            badge={report.errors.length.toString()}
            badgeVariant="error"
          >
            <div className="space-y-1 max-h-32 overflow-auto">
              {report.errors.map((err) => (
                <div
                  key={err.id}
                  className="px-2 py-1 bg-error-50 dark:bg-error-900/20 rounded text-xs"
                >
                  <p className="text-error-700 dark:text-error-400">{err.message}</p>
                  <p className="text-error-500 dark:text-error-500 text-2xs">
                    {new Date(err.timestamp).toLocaleTimeString()}
                  </p>
                </div>
              ))}
            </div>
          </Section>
        )}
      </div>
    </div>
  );
};

// Section Component
interface SectionProps {
  title: string;
  icon: React.ReactNode;
  isExpanded: boolean;
  onToggle: () => void;
  badge?: string;
  badgeVariant?: 'default' | 'primary' | 'success' | 'error' | 'warning' | 'info';
  children: React.ReactNode;
}

const Section: React.FC<SectionProps> = ({
  title,
  icon,
  isExpanded,
  onToggle,
  badge,
  badgeVariant = 'default',
  children,
}) => {
  return (
    <div className="rounded-md border border-neutral-200 dark:border-dark-border overflow-hidden">
      <div
        onClick={onToggle}
        className="flex items-center justify-between px-3 py-2 cursor-pointer hover:bg-neutral-50 dark:hover:bg-dark-card"
      >
        <div className="flex items-center gap-2">
          {icon}
          <span className="text-sm font-medium text-neutral-700 dark:text-dark-text">
            {title}
          </span>
          {badge && (
            <Badge variant={badgeVariant} size="sm">{badge}</Badge>
          )}
        </div>
        {isExpanded ? (
          <ChevronDown className="w-4 h-4 text-neutral-400" />
        ) : (
          <ChevronRight className="w-4 h-4 text-neutral-400" />
        )}
      </div>
      {isExpanded && (
        <div className="px-3 py-2 border-t border-neutral-200 dark:border-dark-border bg-neutral-50 dark:bg-dark-bg">
          {children}
        </div>
      )}
    </div>
  );
};

// Untagged Element Row
interface UntaggedElementRowProps {
  untagged: UntaggedElement;
}

const UntaggedElementRow: React.FC<UntaggedElementRowProps> = ({ untagged }) => {
  const [expanded, setExpanded] = useState(false);

  const reasonLabels: Record<string, string> = {
    no_sdr_match: 'No SDR Match',
    ambiguous_match: 'Ambiguous',
    low_confidence: 'Low Confidence',
    missing_variables: 'Missing Variables',
    fallback_used: 'Fallback',
  };

  return (
    <div className="rounded border border-neutral-200 dark:border-dark-border overflow-hidden">
      <div
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-2 px-2 py-1.5 cursor-pointer hover:bg-neutral-100 dark:hover:bg-dark-card"
      >
        <AlertTriangle className="w-3 h-3 text-warning-500 flex-shrink-0" />
        <span className="text-xs text-neutral-700 dark:text-dark-text truncate flex-1">
          {untagged.element.text.substring(0, 40) || untagged.element.tagName}
        </span>
        <Badge variant="warning" size="sm">
          {reasonLabels[untagged.reason] || untagged.reason}
        </Badge>
        {expanded ? (
          <ChevronDown className="w-3 h-3 text-neutral-400" />
        ) : (
          <ChevronRight className="w-3 h-3 text-neutral-400" />
        )}
      </div>
      {expanded && (
        <div className="px-2 py-2 bg-neutral-50 dark:bg-dark-bg border-t border-neutral-200 dark:border-dark-border">
          <div className="space-y-1 text-2xs">
            <div className="flex gap-2">
              <span className="text-neutral-500 w-16">Selector:</span>
              <code className="text-neutral-700 dark:text-dark-text truncate">
                {untagged.element.selector}
              </code>
            </div>
            <div className="flex gap-2">
              <span className="text-neutral-500 w-16">Type:</span>
              <span className="text-neutral-700 dark:text-dark-text">
                {untagged.element.type}
              </span>
            </div>
            {untagged.suggestedEvent && (
              <div className="flex gap-2">
                <span className="text-neutral-500 w-16">Suggested:</span>
                <Badge variant="info" size="sm">{untagged.suggestedEvent}</Badge>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportPanel;

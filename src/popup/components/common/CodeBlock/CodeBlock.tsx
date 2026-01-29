/**
 * TTags - CodeBlock Component
 * Syntax-highlighted code display with copy functionality
 */

import React, { useState } from 'react';
import { Copy, Check, Download } from 'lucide-react';
import { cn, copyToClipboard, downloadFile } from '@shared/utils';
import { EXPORT_FORMATS } from '@shared/constants';

export interface CodeBlockProps {
  code: string;
  language?: 'javascript' | 'json' | 'markdown' | 'text';
  filename?: string;
  showLineNumbers?: boolean;
  maxHeight?: number;
  copyable?: boolean;
  downloadable?: boolean;
  className?: string;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({
  code,
  language = 'javascript',
  filename,
  showLineNumbers = true,
  maxHeight = 300,
  copyable = true,
  downloadable = false,
  className,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const success = await copyToClipboard(code);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    if (!filename) return;
    const format = EXPORT_FORMATS[language] || EXPORT_FORMATS.text;
    downloadFile(code, filename, format.mimeType);
  };

  const lines = code.split('\n');

  return (
    <div
      className={cn(
        'relative rounded-lg overflow-hidden',
        'bg-neutral-900 dark:bg-neutral-950',
        className
      )}
    >
      {/* Header */}
      {(filename || copyable || downloadable) && (
        <div
          className={cn(
            'flex items-center justify-between px-4 py-2',
            'bg-neutral-800 dark:bg-neutral-900',
            'border-b border-neutral-700'
          )}
        >
          <div className="flex items-center gap-2">
            {filename && (
              <span className="text-xs font-mono text-neutral-400">
                {filename}
              </span>
            )}
            {language && (
              <span
                className={cn(
                  'px-1.5 py-0.5 text-2xs font-medium rounded',
                  'bg-neutral-700 text-neutral-300'
                )}
              >
                {language.toUpperCase()}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1">
            {downloadable && filename && (
              <button
                type="button"
                onClick={handleDownload}
                className={cn(
                  'p-1.5 rounded-md text-neutral-400',
                  'hover:bg-neutral-700 hover:text-neutral-200',
                  'transition-colors duration-150'
                )}
                title="Download file"
              >
                <Download className="w-4 h-4" />
              </button>
            )}
            {copyable && (
              <button
                type="button"
                onClick={handleCopy}
                className={cn(
                  'p-1.5 rounded-md',
                  'transition-colors duration-150',
                  copied
                    ? 'text-success-400 bg-success-900/30'
                    : 'text-neutral-400 hover:bg-neutral-700 hover:text-neutral-200'
                )}
                title={copied ? 'Copied!' : 'Copy to clipboard'}
              >
                {copied ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Code content */}
      <div
        className="overflow-auto"
        style={{ maxHeight: `${maxHeight}px` }}
      >
        <pre className="p-4 text-xs leading-relaxed">
          <code className="font-mono text-neutral-100">
            {showLineNumbers ? (
              <table className="w-full border-collapse">
                <tbody>
                  {lines.map((line, index) => (
                    <tr key={index} className="hover:bg-neutral-800/50">
                      <td
                        className={cn(
                          'pr-4 text-right select-none',
                          'text-neutral-500 border-r border-neutral-700'
                        )}
                        style={{ width: '1%', whiteSpace: 'nowrap' }}
                      >
                        {index + 1}
                      </td>
                      <td className="pl-4 whitespace-pre">
                        {line || ' '}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              code
            )}
          </code>
        </pre>
      </div>
    </div>
  );
};

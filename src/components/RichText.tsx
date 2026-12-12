'use client';

import React from 'react';

/**
 * Lightweight, zero-dependency inline & block markdown formatter for static Next.js export.
 * Supports:
 * - Paragraphs & line breaks (`\n\n` and `\n`)
 * - Bullet lists (`• `, `- `, `* `) & numbered lists (`1) `, `1. `)
 * - Bold (`**text**`), italic (`*text*`), and inline code chips (`` `code` ``)
 * - Simple math/arrow symbols cleaned (`$K/N$` -> inline code/formula pill)
 */
function renderInline(text: string): React.ReactNode[] {
  // Clean simple LaTeX wrappers like $\mathbf{...}$ or $K/N$ into readable Unicode/code
  const normalized = text
    .replace(/\$\\mathbf\{([^}]+)\}\$/g, '**$1**')
    .replace(/\\approx/g, '≈')
    .replace(/\\times/g, '×')
    .replace(/\\rightarrow/g, '→')
    .replace(/\\leftrightarrow/g, '↔')
    .replace(/\\lfloor/g, '⌊')
    .replace(/\\rfloor/g, '⌋')
    .replace(/\\ge/g, '≥')
    .replace(/\\le/g, '≤')
    .replace(/\\text\{([^}]+)\}/g, '$1')
    .replace(/\$([^$\n]{1,40})\$/g, '`$1`');

  const tokens = normalized.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*\n]+\*)/g);
  return tokens.map((tok, i) => {
    if (tok.startsWith('**') && tok.endsWith('**') && tok.length > 4) {
      return (
        <strong key={i} className="font-semibold text-slate-900 dark:text-white">
          {tok.slice(2, -2)}
        </strong>
      );
    }
    if (tok.startsWith('`') && tok.endsWith('`') && tok.length > 2) {
      return (
        <code
          key={i}
          className="rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 font-mono text-[0.88em] font-medium text-cyan-800 dark:border-slate-700 dark:bg-slate-900 dark:text-cyan-300"
        >
          {tok.slice(1, -1)}
        </code>
      );
    }
    if (tok.startsWith('*') && tok.endsWith('*') && tok.length > 2) {
      return (
        <em key={i} className="italic text-slate-800 dark:text-slate-200">
          {tok.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={i}>{tok}</React.Fragment>;
  });
}

export function RichText({
  text,
  className = '',
}: {
  text: string;
  className?: string;
}) {
  const lines = text.split('\n').map((l) => l.trim()).filter((l, idx, arr) => {
    // collapse multiple consecutive blank lines
    if (l === '' && idx > 0 && arr[idx - 1] === '') return false;
    return true;
  });

  const elements: React.ReactNode[] = [];
  let listBuffer: { type: 'ul' | 'ol'; items: { badge?: string; content: string }[] } | null = null;

  const flushList = (keyPrefix: number) => {
    if (!listBuffer) return;
    if (listBuffer.type === 'ul') {
      elements.push(
        <ul key={`list-${keyPrefix}`} className="my-2.5 space-y-1.5 pl-1">
          {listBuffer.items.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-500 dark:bg-cyan-400" />
              <span className="flex-1">{renderInline(item.content)}</span>
            </li>
          ))}
        </ul>
      );
    } else {
      elements.push(
        <ol key={`list-${keyPrefix}`} className="my-2.5 space-y-2 pl-1">
          {listBuffer.items.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-cyan-500/15 font-mono text-[11px] font-bold text-cyan-800 dark:text-cyan-300">
                {item.badge || idx + 1}
              </span>
              <span className="flex-1">{renderInline(item.content)}</span>
            </li>
          ))}
        </ol>
      );
    }
    listBuffer = null;
  };

  lines.forEach((line, idx) => {
    if (!line) {
      flushList(idx);
      return;
    }

    const bulletMatch = line.match(/^(?:•|-|\*)\s+(.*)$/);
    const numMatch = line.match(/^(\d+)[).]\s+(.*)$/);

    if (bulletMatch) {
      if (listBuffer && listBuffer.type !== 'ul') flushList(idx);
      if (!listBuffer) listBuffer = { type: 'ul', items: [] };
      listBuffer.items.push({ content: bulletMatch[1] });
    } else if (numMatch) {
      if (listBuffer && listBuffer.type !== 'ol') flushList(idx);
      if (!listBuffer) listBuffer = { type: 'ol', items: [] };
      listBuffer.items.push({ badge: numMatch[1], content: numMatch[2] });
    } else {
      flushList(idx);
      elements.push(
        <p key={`p-${idx}`} className="my-2 first:mt-0 last:mb-0">
          {renderInline(line)}
        </p>
      );
    }
  });

  flushList(lines.length + 1);

  return <div className={className}>{elements}</div>;
}

import hljs from 'highlight.js/lib/core';
import javascript from 'highlight.js/lib/languages/javascript';
import json from 'highlight.js/lib/languages/json';
import python from 'highlight.js/lib/languages/python';
import typescript from 'highlight.js/lib/languages/typescript';
import { Check, Copy, Terminal } from 'lucide-react';
import { useId, useMemo } from 'react';
import type { CodeExample } from '../../shared/types.ts';

hljs.registerLanguage('python', python);
hljs.registerLanguage('typescript', typescript);
hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('json', json);

interface CodeBlockProps {
  example: CodeExample;
}

export function CodeBlock({ example }: CodeBlockProps) {
  const codeId = useId();

  const highlightedLines = useMemo(() => {
    const lang = example.language === 'python' ? 'python' : 'typescript';
    const rawHtml = hljs.highlight(example.code.trimEnd(), { language: lang }).value;
    return rawHtml.split('\n');
  }, [example.code, example.language]);

  const langLabel = example.language === 'python' ? 'Python 3.12 · Stdlib' : 'TypeScript · Node 22';
  const copyAriaLabel = `${langLabel}-Beispiel ${example.filename} kopieren`;

  return (
    <article className="rounded-3xl border border-[var(--code-border)] bg-[var(--code-bg)] overflow-hidden shadow-[var(--md-sys-elevation-1)]">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--code-border)] bg-[var(--code-header-bg)] px-4 py-3 sm:px-5">
        <div className="min-w-0 space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-[var(--md-sys-color-primary-container)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--md-sys-color-on-primary-container)]">
              {langLabel}
            </span>
            <span className="font-mono text-xs font-medium text-[var(--code-text)] truncate">
              {example.filename}
            </span>
          </div>
          <h3 className="text-sm font-semibold text-[var(--code-text)]">{example.title}</h3>
        </div>

        <span className="copy-wrap">
          <button
            type="button"
            className="copy-button"
            aria-label={copyAriaLabel}
            {...({ command: '--copy', commandfor: codeId } as Record<string, string>)}
          >
            <span className="copy-icon-idle inline-flex items-center gap-1.5" aria-hidden="true">
              <Copy className="h-3.5 w-3.5" />
              <span>Kopieren</span>
            </span>
            <span className="copy-icon-done inline-flex items-center gap-1.5" aria-hidden="true">
              <Check className="h-3.5 w-3.5" />
              <span>Kopiert</span>
            </span>
          </button>
          <span className="copy-tip" role="status" />
        </span>
      </header>

      {/* Summary & concepts */}
      <div className="border-b border-[var(--code-border)] bg-[var(--md-sys-color-surface-container-low)] px-4 py-3 sm:px-5 space-y-2">
        <p className="text-xs sm:text-sm leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
          {example.summary}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {example.concepts.map((concept) => (
            <span
              key={concept}
              className="rounded-full border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-lowest)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--md-sys-color-on-surface)]"
            >
              {concept}
            </span>
          ))}
        </div>
      </div>

      {/* Syntax-highlighted Code */}
      <div className="code-surface overflow-x-auto">
        <pre
          tabIndex={0}
          aria-label={`Code-Beispiel ${example.filename}`}
          className="m-0 py-4 text-xs sm:text-[13px] leading-relaxed focus-visible:outline-offset-[-2px]"
        >
          <code id={codeId} className="hljs block min-w-max">
            {highlightedLines.map((lineHtml, idx) => (
              <span key={idx} className="flex px-4 hover:bg-[var(--code-header-bg)]/50">
                <span
                  aria-hidden="true"
                  className="mr-4 inline-block w-7 shrink-0 select-none text-right font-mono text-[11px] text-[var(--code-muted)]"
                >
                  {idx + 1}
                </span>
                <span
                  className="flex-1 whitespace-pre"
                  dangerouslySetInnerHTML={{ __html: lineHtml || ' ' }}
                />
              </span>
            ))}
          </code>
        </pre>
      </div>

      {/* Expected Output Accordion */}
      <div className="border-t border-[var(--code-border)] bg-[var(--code-header-bg)]/70">
        <details className="group">
          <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[var(--code-text)] hover:bg-[var(--code-header-bg)] sm:px-5 [&::-webkit-details-marker]:hidden">
            <Terminal className="h-3.5 w-3.5 text-[var(--md-sys-color-primary)]" aria-hidden="true" />
            <span>Erwartete Konsolenausgabe (verifiziert) anzeigen</span>
          </summary>
          <pre className="m-0 overflow-x-auto border-t border-[var(--code-border)] bg-[var(--code-bg)] px-4 py-3 font-mono text-xs leading-relaxed text-[var(--code-text)] sm:px-5">
            {example.expectedOutput.trim()}
          </pre>
        </details>
      </div>
    </article>
  );
}

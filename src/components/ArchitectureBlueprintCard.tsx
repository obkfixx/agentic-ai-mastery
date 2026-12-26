import hljs from 'highlight.js/lib/core';
import json from 'highlight.js/lib/languages/json';
import yaml from 'highlight.js/lib/languages/yaml';
import { Check, Copy, Eye } from 'lucide-react';
import { useId, useMemo } from 'react';
import type { ArchitectureBlueprint } from '../../shared/types.ts';

hljs.registerLanguage('json', json);
hljs.registerLanguage('yaml', yaml);

interface ArchitectureBlueprintCardProps {
  blueprint: ArchitectureBlueprint;
}

export function ArchitectureBlueprintCard({ blueprint }: ArchitectureBlueprintCardProps) {
  const codeId = useId();

  const highlightedLines = useMemo(() => {
    const trimmed = blueprint.code.trimEnd();
    if (blueprint.format === 'text') {
      return trimmed.split('\n').map((line) =>
        line
          .replaceAll('&', '&amp;')
          .replaceAll('<', '&lt;')
          .replaceAll('>', '&gt;')
      );
    }
    const rawHtml = hljs.highlight(trimmed, { language: blueprint.format }).value;
    return rawHtml.split('\n');
  }, [blueprint.code, blueprint.format]);

  const formatLabel = blueprint.format === 'json' ? 'JSON-Konfiguration' : blueprint.format === 'yaml' ? 'YAML-Policy' : 'Struktur';

  return (
    <article
      aria-label={`Architektur-Steckbrief ${blueprint.filename}`}
      className="rounded-2xl border border-[var(--code-border)] bg-[var(--code-bg)] overflow-hidden"
    >
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--code-border)] bg-[var(--code-header-bg)] px-4 py-3.5 sm:px-5">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--md-sys-color-primary-container)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--md-sys-color-on-primary-container)]">
              <Eye className="h-3 w-3" aria-hidden="true" />
              Blick auf den Entwickler-Bildschirm · Nur lesen (kein Coden)
            </span>
            <span className="rounded-full bg-[var(--md-sys-color-surface-container-lowest)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--code-text)] border border-[var(--code-border)]">
              {formatLabel} · {blueprint.filename}
            </span>
          </div>
          <h3 className="text-sm sm:text-base font-semibold text-[var(--code-text)]">
            {blueprint.title}
          </h3>
        </div>

        <span className="copy-wrap">
          <button
            type="button"
            className="copy-button"
            aria-label={`Vorlage ${blueprint.filename} kopieren`}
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

      {/* Subtitle */}
      <div className="border-b border-[var(--code-border)] bg-[var(--md-sys-color-surface-container-low)] px-4 py-3 sm:px-5">
        <p className="text-xs sm:text-sm leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
          {blueprint.subtitle}
        </p>
      </div>

      {/* Compact Syntax-Highlighted Blueprint */}
      <div className="code-surface overflow-x-auto">
        <pre
          tabIndex={0}
          aria-label={`Leseansicht ${blueprint.filename}`}
          className="m-0 py-4 text-xs sm:text-[13px] leading-relaxed focus-visible:outline-offset-[-2px]"
        >
          <code id={codeId} data-copy-text={blueprint.code.trimEnd()} className="hljs block min-w-max">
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

      {/* Plain-German Annotations */}
      <div className="border-t border-[var(--code-border)] bg-[var(--md-sys-color-surface-container-low)] p-4 sm:p-5 space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--md-sys-color-primary)]">
          Zeile für Zeile im Klartext
        </p>
        <div className="grid gap-3 md:grid-cols-2">
          {blueprint.annotations.map((ann) => (
            <div
              key={ann.label}
              className="rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-lowest)] p-3.5 space-y-1.5"
            >
              <span className="inline-block rounded-lg bg-[var(--md-sys-color-secondary-container)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--md-sys-color-on-secondary-container)]">
                {ann.label}
              </span>
              <p className="text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
                {ann.explanation}
              </p>
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}

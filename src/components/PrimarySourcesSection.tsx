import {
  BookOpen,
  Compass,
  ExternalLink,
  FileText,
  GitBranch,
  Scale,
} from 'lucide-react';
import type { PrimarySource, PrimarySourceKind } from '../../shared/types.ts';

interface PrimarySourcesSectionProps {
  sources: PrimarySource[];
}

const KIND_META: Record<
  PrimarySourceKind,
  { label: string; Icon: typeof FileText; cls: string }
> = {
  paper: {
    label: 'Forschung / ArXiv',
    Icon: FileText,
    cls: 'bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]',
  },
  docs: {
    label: 'Offizielle Doku',
    Icon: BookOpen,
    cls: 'bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]',
  },
  repo: {
    label: 'Open-Source Repo',
    Icon: GitBranch,
    cls: 'bg-[var(--md-sys-color-tertiary-container)] text-[var(--md-sys-color-on-tertiary-container)]',
  },
  standard: {
    label: 'Standard / Gesetz',
    Icon: Scale,
    cls: 'bg-[var(--md-sys-color-warning-container)] text-[var(--md-sys-color-on-warning-container)]',
  },
  guide: {
    label: 'Best-Practice Guide',
    Icon: Compass,
    cls: 'bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]',
  },
};

export function PrimarySourcesSection({ sources }: PrimarySourcesSectionProps) {
  return (
    <section
      aria-label="Verifizierte Primärquellen"
      className="m3-card-elevated p-5 sm:p-6 space-y-4"
    >
      <div className="space-y-1">
        <span className="text-xs font-semibold uppercase tracking-wide text-[var(--md-sys-color-primary)]">
          Primärquellen &amp; Stand der Forschung
        </span>
        <h2 className="text-lg font-semibold text-[var(--md-sys-color-on-surface)]">
          Offizielle Dokumentationen, ArXiv-Papers &amp; Standards
        </h2>
        <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">
          Alle URLs wurden gezielt auf offizielle Quellen, begutachtete Forschung oder kanonische Open-Source-Repositories geprüft.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {sources.map((src) => {
          const meta = KIND_META[src.kind];
          const Icon = meta.Icon;
          return (
            <article
              key={src.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 transition-colors hover:border-[var(--md-sys-color-primary)]"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${meta.cls}`}
                  >
                    <Icon className="h-3 w-3" aria-hidden="true" />
                    {meta.label}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                    {src.year}
                  </span>
                </div>

                <h3 className="text-sm font-semibold leading-snug text-[var(--md-sys-color-on-surface)]">
                  {src.title}
                </h3>
                <p className="text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">
                  {src.authorsOrOrg}
                </p>
                <p className="text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
                  {src.relevance}
                </p>
                <div className="rounded-xl bg-[var(--md-sys-color-surface-container-lowest)] border border-[var(--md-sys-color-outline-variant)]/70 p-2.5 text-xs text-[var(--md-sys-color-on-surface)]">
                  <span className="font-semibold text-[var(--md-sys-color-primary)]">Kernpunkt: </span>
                  {src.keyTakeaway}
                </div>
              </div>

              <footer className="pt-1">
                <a
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface-container-lowest)] px-3 py-2 text-xs font-semibold text-[var(--md-sys-color-primary)] hover:bg-[var(--md-sys-color-primary-container)]"
                >
                  <span>Primärquelle öffnen</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </footer>
            </article>
          );
        })}
      </div>
    </section>
  );
}

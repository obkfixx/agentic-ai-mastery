import {
  ArrowRight,
  FastForward,
  MessageSquareText,
  Play,
  X,
} from 'lucide-react';
import type { ModuleId } from '../../shared/types.ts';
import { ProgressRing } from './ProgressRing.tsx';

interface TierProgressItem {
  tier: 0 | 1 | 2 | 3 | 4 | 5;
  label: string;
  mastered: number;
  total: number;
}

interface StarterBannerProps {
  masteredCount: number;
  totalCount: number;
  percentComplete: number;
  codeChallengesPassed: number;
  tierProgress: TierProgressItem[];
  nextZpdModuleId: ModuleId | null;
  dismissed: boolean;
  onStartNext: () => void;
  onMarkTier0Known: () => void;
  onLoadDemo?: () => void;
  onExportJson?: () => void;
  onImportJson?: (raw: string) => void;
  onDismiss: () => void;
  onShowError?: (msg: string) => void;
}

export function StarterBanner({
  masteredCount,
  totalCount,
  percentComplete,
  codeChallengesPassed,
  tierProgress,
  nextZpdModuleId,
  dismissed,
  onStartNext,
  onMarkTier0Known,
  onDismiss,
}: StarterBannerProps) {
  if (dismissed) {
    return (
      <section
        aria-label="Fortschritts-Kurzübersicht"
        className="lms-card px-4 py-3 sm:px-5 flex flex-wrap items-center justify-between gap-4"
      >
        <div className="flex items-center gap-3.5">
          <ProgressRing
            value={percentComplete}
            size={52}
            thickness={5}
            label="Gesamtfortschritt"
            valueText={`${masteredCount} von ${totalCount} Modulen gemeistert (${percentComplete}%)`}
            centerPrimary={`${percentComplete}%`}
          />
          <div className="space-y-0.5">
            <p className="text-sm font-semibold tabular-nums text-[var(--md-sys-color-on-surface)]">
              {masteredCount}/{totalCount} Module gemeistert · {codeChallengesPassed}/19 Tech-Dialoge
            </p>
            <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
              {nextZpdModuleId
                ? `Optimaler nächster Schritt (ZPD): Modul ${nextZpdModuleId}`
                : 'Alle 19 Module gemeistert — halte dein Wissen mit 5-Min-Review frisch.'}
            </p>
          </div>
        </div>

        <button type="button" onClick={onStartNext} className="m3-btn-filled text-xs sm:text-sm">
          <Play className="h-3.5 w-3.5" aria-hidden="true" />
          {nextZpdModuleId ? `Weiter mit ${nextZpdModuleId}` : 'Lernstudio öffnen'}
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </section>
    );
  }

  return (
    <section
      aria-label="Lern-Cockpit und Schnellstart"
      className="lms-card lms-bento-enter overflow-hidden p-5 sm:p-7 space-y-6"
      style={{
        background:
          'linear-gradient(155deg, var(--md-sys-color-surface-container-lowest) 0%, var(--track-ai-tint) 100%)',
      }}
    >
      <div className="flex items-start justify-between gap-3 sm:gap-6">
        <div className="flex flex-1 min-w-0 flex-col sm:flex-row sm:items-center gap-5">
          <ProgressRing
            value={percentComplete}
            size={96}
            thickness={8}
            label="Gesamtfortschritt des Curriculums"
            valueText={`${masteredCount} von ${totalCount} Modulen gemeistert (${percentComplete}%)`}
            centerPrimary={`${percentComplete}%`}
            centerSecondary={`${masteredCount}/${totalCount}`}
          />

          <div className="space-y-2 max-w-2xl min-w-0 w-full">
            <span className="inline-flex items-center rounded-2xl sm:rounded-full border border-[var(--md-sys-color-primary)]/25 bg-[var(--md-sys-color-surface-container-lowest)]/85 px-3 py-1 font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.06em] sm:tracking-[0.08em] text-[var(--md-sys-color-primary)]">
              Transformation Manager · Ohne Programmieren · Primärquellen
            </span>
            <h1 lang="de" className="lms-fluid-h1 font-display text-[var(--md-sys-color-on-surface)] break-words hyphens-auto">
              {masteredCount === 0
                ? 'Dein strukturierter Pfad zu Agentic AI & Transformationsführung'
                : `Willkommen zurück — ${masteredCount} von ${totalCount} Modulen gemeistert`}
            </h1>
            <p className="text-sm leading-relaxed text-[var(--md-sys-color-on-surface-variant)] max-w-[65ch]">
              19 hierarchische Module von den Grundlagen bis zu Agents, Multi-Agents, Governance &amp; 90-Tage-Rollout: mit Grafiken, 19 interaktiven Labs, Entwickler-Übersetzer, Tech-Meeting-Fragen &amp; verifizierten Primärquellen.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)]">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--md-sys-color-surface-container-lowest)]/85 border border-[var(--md-sys-color-outline-variant)]/70 px-3 py-1 tabular-nums text-[var(--md-sys-color-on-surface)]">
                <MessageSquareText className="h-3.5 w-3.5 text-[var(--md-sys-color-primary)]" aria-hidden="true" />
                {codeChallengesPassed}/19 Tech-Dialoge bestanden
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Willkommens-Details kompakt einklappen"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-lowest)] text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-surface-container)] hover:text-[var(--md-sys-color-on-surface)]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Tier 0–5 Mini-Card Strip */}
      <div className="grid gap-2.5 grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
        {tierProgress.map((t) => {
          const pct = t.total > 0 ? Math.round((t.mastered / t.total) * 100) : 0;
          return (
            <div
              key={t.tier}
              className="rounded-2xl border border-[var(--md-sys-color-outline-variant)]/70 bg-[var(--md-sys-color-surface-container-lowest)]/85 p-3 space-y-1.5 shadow-xs"
            >
              <div className="flex items-center justify-between gap-1 text-[11px] font-bold">
                <span className="truncate text-[var(--md-sys-color-on-surface)]">
                  Tier {t.tier}
                </span>
                <span className="font-mono tabular-nums text-[var(--md-sys-color-on-surface-variant)]">
                  {t.mastered}/{t.total}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--md-sys-color-surface-container-high)]">
                <div
                  className="h-full w-full origin-left rounded-full motion-safe:transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]"
                  style={{
                    transform: `scaleX(${pct / 100})`,
                    background:
                      pct === 100
                        ? 'var(--md-sys-color-tertiary)'
                        : 'linear-gradient(90deg, var(--md-sys-color-primary), #0891b2)',
                  }}
                />
              </div>
              <p className="truncate text-[10px] font-medium text-[var(--md-sys-color-on-surface-variant)]">
                {t.label.replace(/^Tier \d · /, '')}
              </p>
            </div>
          );
        })}
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button type="button" onClick={onStartNext} className="m3-btn-filled text-xs sm:text-sm">
          <Play className="h-4 w-4" aria-hidden="true" />
          {masteredCount === 0
            ? 'Bei 0 starten: B1 öffnen'
            : nextZpdModuleId
              ? `Nächster ZPD-Knoten: ${nextZpdModuleId}`
              : 'Lernstudio öffnen'}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onMarkTier0Known}
          className="m3-btn-tonal text-xs"
        >
          <FastForward className="h-3.5 w-3.5" aria-hidden="true" />
          Fortgeschritten: Tier 0 überspringen
        </button>
      </div>
    </section>
  );
}

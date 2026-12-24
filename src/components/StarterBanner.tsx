import {
  ArrowRight,
  Download,
  FastForward,
  MessageSquareText,
  Play,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { useRef } from 'react';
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
  onLoadDemo: () => void;
  onExportJson: () => void;
  onImportJson: (raw: string) => void;
  onDismiss: () => void;
  onShowError: (msg: string) => void;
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
  onLoadDemo,
  onExportJson,
  onImportJson,
  onDismiss,
  onShowError,
}: StarterBannerProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      onImportJson(text);
    } catch (err) {
      onShowError(
        err instanceof Error ? err.message : 'JSON-Datei konnte nicht eingelesen werden.'
      );
    }
  };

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
            thickness={6}
            label="Gesamtfortschritt"
            valueText={`${masteredCount} von ${totalCount} Modulen gemeistert (${percentComplete}%)`}
            centerPrimary={`${percentComplete}%`}
          />
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-[var(--md-sys-color-on-surface)] tabular-nums">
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
      className="lms-card lms-cq-card p-5 sm:p-6 space-y-5"
    >
      <div className="flex items-start justify-between gap-3 sm:gap-5">
        <div className="flex flex-1 min-w-0 flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
          <ProgressRing
            value={percentComplete}
            size={104}
            thickness={8}
            label="Gesamtfortschritt des Curriculums"
            valueText={`${masteredCount} von ${totalCount} Modulen gemeistert (${percentComplete}%)`}
            centerPrimary={`${percentComplete}%`}
            centerSecondary={`${masteredCount}/${totalCount}`}
          />

          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--md-sys-color-primary-container)] px-3 py-1 text-xs font-semibold text-[var(--md-sys-color-on-primary-container)]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Für Transformation Manager · Ohne Programmieren · Mit Primärquellen
            </div>
            <h1 className="lms-fluid-h1 font-bold text-[var(--md-sys-color-on-surface)]">
              {masteredCount === 0
                ? 'Dein strukturierter Pfad zu Agentic AI & Transformationsführung'
                : `Willkommen zurück — ${masteredCount} von ${totalCount} Modulen gemeistert`}
            </h1>
            <p className="text-sm leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
              19 hierarchische Module von den Grundlagen bis zu Agents, Multi-Agents, Governance &amp; 90-Tage-Rollout: mit Grafiken, 19 interaktiven Labs, Entwickler-Übersetzer, Tech-Meeting-Fragen &amp; verifizierten Primärquellen.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--md-sys-color-surface-container)] px-2.5 py-1 text-[var(--md-sys-color-on-surface)] tabular-nums">
                <MessageSquareText className="h-3.5 w-3.5 text-[var(--md-sys-color-primary)]" aria-hidden="true" />
                {codeChallengesPassed}/19 Tech-Dialoge bestanden
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                <kbd className="lms-kbd">⌘K</kbd> Suche
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                <kbd className="lms-kbd">1–4</kbd> Schritte im Studio
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Willkommens-Details kompakt einklappen"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--md-sys-color-outline-variant)] text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-surface-container)] hover:text-[var(--md-sys-color-on-surface)]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Tier 0–5 Compact Progress Strip */}
      <div className="grid gap-2.5 grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
        {tierProgress.map((t) => {
          const pct = t.total > 0 ? Math.round((t.mastered / t.total) * 100) : 0;
          return (
            <div
              key={t.tier}
              className="rounded-xl border border-[var(--md-sys-color-outline-variant)]/75 bg-[var(--md-sys-color-surface-container-low)] px-3 py-2.5 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-1 text-[11px] font-semibold">
                <span className="truncate text-[var(--md-sys-color-on-surface)]">
                  Tier {t.tier}
                </span>
                <span className="font-mono text-[var(--md-sys-color-on-surface-variant)] tabular-nums">
                  {t.mastered}/{t.total}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--md-sys-color-surface-container-highest)]">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${pct}%`,
                    backgroundColor:
                      pct === 100
                        ? 'var(--md-sys-color-tertiary)'
                        : 'var(--md-sys-color-primary)',
                  }}
                />
              </div>
              <p className="truncate text-[10px] text-[var(--md-sys-color-on-surface-variant)]">
                {t.label.replace(/^Tier \d · /, '')}
              </p>
            </div>
          );
        })}
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-2.5 pt-1 border-t border-[var(--md-sys-color-outline-variant)]/60">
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

        <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
          <button type="button" onClick={onLoadDemo} className="m3-btn-outlined text-xs">
            Demo-Stand
          </button>
          <button type="button" onClick={onExportJson} className="m3-btn-outlined text-xs">
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="m3-btn-outlined text-xs"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            Import
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      </div>
    </section>
  );
}

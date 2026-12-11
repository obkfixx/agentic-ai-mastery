import {
  ArrowRight,
  Download,
  FastForward,
  Play,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { useRef } from 'react';

interface StarterBannerProps {
  masteredCount: number;
  onStartB1: () => void;
  onMarkTier0Known: () => void;
  onLoadDemo: () => void;
  onExportJson: () => void;
  onImportJson: (raw: string) => void;
  onDismiss: () => void;
  onShowError: (msg: string) => void;
}

export function StarterBanner({
  masteredCount,
  onStartB1,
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

  return (
    <section
      aria-label="Einstieg und Schnellaktionen"
      className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-sm)]"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent)]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            The Math Academy Way · Ohne Vorwissen oder Code
          </div>
          <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-[var(--text-primary)]">
            {masteredCount === 0
              ? 'Dein strukturierter Pfad zu Agentic AI & Transformationsführung'
              : `Willkommen zurück — ${masteredCount} von 19 Modulen gemeistert`}
          </h1>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Lerne Schritt für Schritt im strikten Top-Down-Wissensgraph: Von deterministischer Software über Fehlerketten (<span className="font-mono">pⁿ</span>), RAG &amp; MCP bis zu Governance, CFO-ROI und 90-Tage-Transformation.
          </p>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Einstiegs-Banner ausblenden"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={onStartB1}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs sm:text-sm font-semibold text-[var(--accent-fg)] shadow-[var(--shadow-sm)] hover:bg-[var(--accent-hover)]"
        >
          <Play className="h-4 w-4" aria-hidden="true" />
          Bei 0 starten: B1 öffnen
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onMarkTier0Known}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent)]"
        >
          <FastForward className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
          Fortgeschritten: Tier 0 (B1–B4) als bekannt markieren
        </button>

        <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
          <button
            type="button"
            onClick={onLoadDemo}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            Demo-Stand laden
          </button>
          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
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

import { ArrowRight, BookOpen, FileText, FlaskConical, MessageSquareText, Network, Search, X } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { MODULES } from '../../shared/curriculum/index.ts';
import { ALL_PRIMARY_SOURCES, MODULE_DEEP_DIVES } from '../../shared/curriculum/deepdives/index.ts';
import { GLOSSARY_TERMS } from '../../shared/glossary.ts';
import type { ModuleId } from '../../shared/types.ts';
import { attachDialogHelpers, closeDialogWithMotion } from '../lib/dialog.ts';

interface SearchEntry {
  key: string;
  kind: 'module' | 'lab' | 'term' | 'source' | 'tech';
  badge: string;
  title: string;
  subtitle: string;
  moduleId?: ModuleId;
  openTechTab?: boolean;
  termId?: string;
}

interface CommandSearchDialogProps {
  open: boolean;
  onClose: () => void;
  onSelectModule: (id: ModuleId, initialStep?: 1 | 2 | 3 | 4) => void;
  onSelectGlossaryTerm: (termId: string) => void;
}

export function CommandSearchDialog({
  open,
  onClose,
  onSelectModule,
  onSelectGlossaryTerm,
}: CommandSearchDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null);
  const titleId = useId();
  const inputId = useId();
  const listboxId = useId();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    return attachDialogHelpers(dialog, onClose);
  }, [onClose]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setQuery('');
      setActiveIndex(0);
      lastPointerRef.current = null;
      dialog.showModal();
      requestAnimationFrame(() => inputRef.current?.focus());
    } else if (!open && dialog.open) {
      void closeDialogWithMotion(dialog);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    optionRefs.current[activeIndex]?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, open]);

  const allEntries: SearchEntry[] = useMemo(() => {
    const modEntries: SearchEntry[] = MODULES.map((m) => ({
      key: `mod-${m.id}`,
      kind: 'module',
      badge: `${m.id} · Tier ${m.tier}`,
      title: m.title,
      subtitle: m.subtitle,
      moduleId: m.id,
    }));

    const techEntries: SearchEntry[] = MODULES.map((m) => {
      const dd = MODULE_DEEP_DIVES[m.id];
      const devTerms = dd?.devTranslations.map((t) => t.devSays).join(' · ') ?? m.shortTitle;
      return {
        key: `tech-${m.id}`,
        kind: 'tech',
        badge: `Tech-Klartext · ${m.id}`,
        title: `${m.id}: Tech-Klartext, Dev-Übersetzer & Meeting-Fragen`,
        subtitle: devTerms,
        moduleId: m.id,
        openTechTab: true,
      };
    });

    const labEntries: SearchEntry[] = MODULES.filter((m) => Boolean(m.labId)).map((m) => ({
      key: `lab-${m.id}`,
      kind: 'lab',
      badge: `Mini-Lab · ${m.id}`,
      title: m.labTitle!,
      subtitle: `Interaktives Labor in Modul ${m.id}: ${m.shortTitle}`,
      moduleId: m.id,
    }));

    const sourceEntries: SearchEntry[] = ALL_PRIMARY_SOURCES.map((s) => ({
      key: `src-${s.url}`,
      kind: 'source',
      badge: `Primärquelle · ${s.moduleIds.join(', ')}`,
      title: s.title,
      subtitle: `${s.authorsOrOrg} (${s.year}) — ${s.keyTakeaway}`,
      moduleId: s.moduleIds[0],
      openTechTab: true,
    }));

    const termEntries: SearchEntry[] = GLOSSARY_TERMS.map((t) => ({
      key: `term-${t.id}`,
      kind: 'term',
      badge: `Glossar · ${t.category}`,
      title: t.term,
      subtitle: t.shortDefinition,
      termId: t.id,
    }));

    return [...modEntries, ...techEntries, ...sourceEntries, ...labEntries, ...termEntries];
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allEntries.slice(0, 12);
    return allEntries
      .filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.subtitle.toLowerCase().includes(q) ||
          e.badge.toLowerCase().includes(q)
      )
      .slice(0, 16);
  }, [allEntries, query]);

  const activateEntry = (entry: SearchEntry) => {
    const dialog = dialogRef.current;
    void closeDialogWithMotion(dialog);
    if (entry.moduleId) {
      onSelectModule(entry.moduleId, entry.openTechTab ? 2 : 1);
    } else if (entry.termId) {
      onSelectGlossaryTerm(entry.termId);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (results.length > 0 ? (i + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) =>
        results.length > 0 ? (i - 1 + results.length) % results.length : 0
      );
    } else if (
      e.key === 'Enter' &&
      !e.nativeEvent.isComposing &&
      e.keyCode !== 229 &&
      results[activeIndex]
    ) {
      e.preventDefault();
      activateEntry(results[activeIndex]);
    }
  };

  const activeOptionId = results[activeIndex] ? `${listboxId}-opt-${activeIndex}` : undefined;

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby={titleId}
      className="studio-dialog w-[min(42rem,calc(100vw-2rem))] rounded-2xl p-0 overflow-hidden"
    >
      <div className="border-b border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] px-5 py-4">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h2 id={titleId} className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]">
            Schnellsuche · Module, Tech-Klartext, Quellen &amp; Glossar
          </h2>
          <button
            type="button"
            onClick={() => void closeDialogWithMotion(dialogRef.current)}
            aria-label="Suche schließen"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-surface-container)] hover:text-[var(--md-sys-color-on-surface)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="relative">
          <label htmlFor={inputId} className="visually-hidden">
            Sucheingabe
          </label>
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--md-sys-color-on-surface-variant)]"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            id={inputId}
            type="search"
            role="combobox"
            aria-expanded={open}
            aria-controls={listboxId}
            aria-activedescendant={activeOptionId}
            aria-autocomplete="list"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Suche z. B. Multi-Agent, MCP, A2A, pass^k, NHI, OWASP, EU AI Act…"
            className="w-full rounded-full border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-lowest)] py-2.5 pl-11 pr-4 text-sm text-[var(--md-sys-color-on-surface)] placeholder:text-[var(--md-sys-color-on-surface-variant)]"
          />
        </div>
      </div>

      <div
        id={listboxId}
        role="listbox"
        aria-label="Suchergebnisse"
        className="max-h-[24rem] overflow-y-auto p-3 space-y-1"
      >
        {results.length === 0 ? (
          <p className="p-6 text-center text-sm text-[var(--md-sys-color-on-surface-variant)]">
            Keine Treffer für „{query}“.
          </p>
        ) : (
          results.map((entry, idx) => {
            const active = idx === activeIndex;
            const Icon =
              entry.kind === 'module'
                ? Network
                : entry.kind === 'lab'
                  ? FlaskConical
                  : entry.kind === 'tech'
                    ? MessageSquareText
                    : entry.kind === 'source'
                      ? FileText
                      : BookOpen;
            return (
              <button
                key={entry.key}
                ref={(el) => {
                  optionRefs.current[idx] = el;
                }}
                id={`${listboxId}-opt-${idx}`}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => activateEntry(entry)}
                onMouseMove={(e) => {
                  const prev = lastPointerRef.current;
                  if (!prev || prev.x !== e.clientX || prev.y !== e.clientY) {
                    lastPointerRef.current = { x: e.clientX, y: e.clientY };
                    if (activeIndex !== idx) setActiveIndex(idx);
                  }
                }}
                className={`w-full rounded-2xl px-3.5 py-2.5 text-left transition-colors flex items-start justify-between gap-3 ${
                  active
                    ? 'bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]'
                    : 'text-[var(--md-sys-color-on-surface)] hover:bg-[var(--md-sys-color-surface-container-low)]'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <Icon
                    className={`h-4 w-4 shrink-0 mt-0.5 ${
                      active
                        ? 'text-[var(--md-sys-color-primary)]'
                        : 'text-[var(--md-sys-color-on-surface-variant)]'
                    }`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-[10px] font-semibold uppercase text-[var(--md-sys-color-primary)]">
                        {entry.badge}
                      </span>
                    </div>
                    <p className="text-sm font-semibold truncate">{entry.title}</p>
                    <p className="text-xs text-[var(--md-sys-color-on-surface-variant)] line-clamp-1">
                      {entry.subtitle}
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 mt-1 opacity-70" aria-hidden="true" />
              </button>
            );
          })
        )}
      </div>

      <div className="border-t border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] px-5 py-2.5 text-[11px] text-[var(--md-sys-color-on-surface-variant)] flex items-center justify-between">
        <span>↑/↓ navigieren · Enter öffnen · Esc schließen</span>
        <span className="font-mono tabular-nums">{allEntries.length} Einträge</span>
      </div>
    </dialog>
  );
}

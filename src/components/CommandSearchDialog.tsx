import { ArrowRight, BookOpen, FlaskConical, Network, Search, X } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { MODULES } from '../../shared/curriculum/index.ts';
import { GLOSSARY_TERMS } from '../../shared/glossary.ts';
import type { ModuleId } from '../../shared/types.ts';
import { attachDialogHelpers, closeDialogWithMotion } from '../lib/dialog.ts';

interface SearchEntry {
  key: string;
  kind: 'module' | 'lab' | 'term';
  badge: string;
  title: string;
  subtitle: string;
  moduleId?: ModuleId;
  termId?: string;
}

interface CommandSearchDialogProps {
  open: boolean;
  onClose: () => void;
  onSelectModule: (id: ModuleId) => void;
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
  const titleId = useId();
  const inputId = useId();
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
      dialog.showModal();
      requestAnimationFrame(() => inputRef.current?.focus());
    } else if (!open && dialog.open) {
      void closeDialogWithMotion(dialog);
    }
  }, [open]);

  const allEntries: SearchEntry[] = useMemo(() => {
    const modEntries: SearchEntry[] = MODULES.map((m) => ({
      key: `mod-${m.id}`,
      kind: 'module',
      badge: `${m.id} · Tier ${m.tier}`,
      title: m.title,
      subtitle: m.subtitle,
      moduleId: m.id,
    }));

    const labEntries: SearchEntry[] = MODULES.filter((m) => Boolean(m.labId)).map((m) => ({
      key: `lab-${m.id}`,
      kind: 'lab',
      badge: `Mini-Lab · ${m.id}`,
      title: m.labTitle!,
      subtitle: `Interaktives Labor in Modul ${m.id}: ${m.shortTitle}`,
      moduleId: m.id,
    }));

    const termEntries: SearchEntry[] = GLOSSARY_TERMS.map((t) => ({
      key: `term-${t.id}`,
      kind: 'term',
      badge: `Glossar · ${t.category}`,
      title: t.term,
      subtitle: t.shortDefinition,
      termId: t.id,
    }));

    return [...modEntries, ...labEntries, ...termEntries];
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
      .slice(0, 14);
  }, [allEntries, query]);

  const activateEntry = (entry: SearchEntry) => {
    const dialog = dialogRef.current;
    void closeDialogWithMotion(dialog);
    if (entry.moduleId) {
      onSelectModule(entry.moduleId);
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
    } else if (e.key === 'Enter' && results[activeIndex]) {
      e.preventDefault();
      activateEntry(results[activeIndex]);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby={titleId}
      className="studio-dialog w-[min(42rem,calc(100vw-2rem))] rounded-2xl p-0 overflow-hidden"
    >
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3">
        <h1 id={titleId} className="text-sm font-semibold text-[var(--text-primary)]">
          Schnellsuche · Module, Mini-Labs &amp; Glossar
        </h1>
        <button
          type="button"
          onClick={() => void closeDialogWithMotion(dialogRef.current)}
          aria-label="Suche schließen"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="p-3 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
        <div className="relative">
          <label htmlFor={inputId} className="visually-hidden">
            Suchbegriff eingeben
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            id={inputId}
            type="search"
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Suche z. B. B1, Fehlerkette, ROI, MCP, Halluzination, CoE…"
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2 pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
          />
        </div>
      </div>

      <div className="max-h-[56vh] overflow-y-auto p-2 space-y-1">
        {results.length === 0 ? (
          <p className="px-3 py-6 text-center text-sm text-[var(--text-muted)]">
            Keine passenden Treffer gefunden.
          </p>
        ) : (
          results.map((entry, idx) => {
            const Icon =
              entry.kind === 'lab'
                ? FlaskConical
                : entry.kind === 'term'
                  ? BookOpen
                  : Network;
            const active = idx === activeIndex;
            return (
              <button
                key={entry.key}
                type="button"
                onClick={() => activateEntry(entry)}
                onMouseEnter={() => setActiveIndex(idx)}
                className={`w-full text-left rounded-xl px-3 py-2.5 flex items-center justify-between gap-3 transition-colors ${
                  active
                    ? 'bg-[var(--accent-soft)] text-[var(--text-primary)]'
                    : 'hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <Icon
                    className={`h-4 w-4 shrink-0 mt-0.5 ${
                      active ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
                    }`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="text-[11px] font-mono font-semibold text-[var(--accent)]">
                      {entry.badge}
                    </div>
                    <div className="text-sm font-semibold text-[var(--text-primary)] truncate">
                      {entry.title}
                    </div>
                    <div className="text-xs text-[var(--text-secondary)] truncate">
                      {entry.subtitle}
                    </div>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
              </button>
            );
          })
        )}
      </div>
    </dialog>
  );
}

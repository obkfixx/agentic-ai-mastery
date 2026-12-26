import { ArrowRight, BookOpen, Search, X } from 'lucide-react';
import { useEffect, useId, useMemo, useState } from 'react';
import { MODULE_MAP } from '../../shared/curriculum/index.ts';
import { GLOSSARY_TERMS } from '../../shared/glossary.ts';
import type { GlossaryTerm, ModuleId } from '../../shared/types.ts';
import { scrollIntoViewSafe } from '../lib/viewTransition.ts';

interface GlossaryViewProps {
  highlightedTermId?: string | null;
  onOpenModule: (moduleId: ModuleId) => void;
}

const CATEGORIES: Array<'Alle' | GlossaryTerm['category']> = [
  'Alle',
  'Grundlagen',
  'Daten & Architektur',
  'Orchestrierung & Agenten',
  'Governance & Sicherheit',
  'Value & Transformation',
];

export function GlossaryView({ highlightedTermId, onOpenModule }: GlossaryViewProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'Alle' | GlossaryTerm['category']>('Alle');
  const [activeLetter, setActiveLetter] = useState<string>('Alle');
  const searchInputId = useId();

  useEffect(() => {
    if (!highlightedTermId) return;
    setQuery('');
    setCategory('Alle');
    setActiveLetter('Alle');
    const raf = window.requestAnimationFrame(() => {
      const el = document.getElementById(`glossary-term-${highlightedTermId}`);
      scrollIntoViewSafe(el, 'center');
    });
    return () => window.cancelAnimationFrame(raf);
  }, [highlightedTermId]);

  const letters = useMemo(() => {
    const set = new Set(GLOSSARY_TERMS.map((t) => t.letter.toUpperCase()));
    return ['Alle', ...Array.from(set).sort((a, b) => a.localeCompare(b, 'de'))];
  }, []);

  const filteredTerms = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOSSARY_TERMS.filter((term) => {
      if (category !== 'Alle' && term.category !== category) return false;
      if (activeLetter !== 'Alle' && term.letter.toUpperCase() !== activeLetter) return false;
      if (!q) return true;
      return (
        term.term.toLowerCase().includes(q) ||
        term.shortDefinition.toLowerCase().includes(q) ||
        term.plainExplanation.toLowerCase().includes(q) ||
        term.analogy.toLowerCase().includes(q)
      );
    }).sort((a, b) => a.term.localeCompare(b.term, 'de'));
  }, [query, category, activeLetter]);

  return (
    <div className="space-y-6">
      <section className="m3-card-elevated p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--md-sys-color-primary-container)] px-3 py-1 text-xs font-semibold tabular-nums text-[var(--md-sys-color-on-primary-container)]">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              {GLOSSARY_TERMS.length} Fachbegriffe verständlich erklärt
            </div>
            <h1 className="mt-2 text-xl sm:text-2xl font-bold text-[var(--md-sys-color-on-surface)]">
              A–Z Begriffs-Glossar ohne Fachchinesisch
            </h1>
            <p className="mt-1 text-sm text-[var(--md-sys-color-on-surface-variant)]">
              Jeder Begriff mit klarer Ein-Satz-Definition, Alltagsbild und direktem Sprung ins passende Lernmodul.
            </p>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="space-y-3">
          <div className="relative">
            <label htmlFor={searchInputId} className="visually-hidden">
              Glossar durchsuchen
            </label>
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--md-sys-color-on-surface-variant)]"
              aria-hidden="true"
            />
            <input
              id={searchInputId}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Begriff suchen (z. B. RAG, Fehlerkette, MCP, EU AI Act, JSON)…"
              className="w-full rounded-full border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] py-2.5 pl-11 pr-12 text-sm text-[var(--md-sys-color-on-surface)] placeholder:text-[var(--md-sys-color-on-surface-variant)]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Suche leeren"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full absolute right-1.5 top-1/2 -translate-y-1/2 text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-surface-container)] hover:text-[var(--md-sys-color-on-surface)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Kategorie-Filter">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(cat)}
                  className={`inline-flex min-h-9 items-center rounded-full px-3 py-1 text-xs font-semibold transition-colors border ${
                    active
                      ? 'border-transparent bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]'
                      : 'border-[var(--md-sys-color-outline-variant)] bg-transparent text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-surface-container)]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Anfangsbuchstaben A bis Z">
            {letters.map((l) => {
              const active = activeLetter === l;
              return (
                <button
                  key={l}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveLetter(l)}
                  className={`min-w-8 min-h-8 rounded-full px-2 py-1 font-mono text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]'
                      : 'text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-surface-container)] hover:text-[var(--md-sys-color-on-surface)]'
                  }`}
                >
                  {l}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Terms Grid */}
      {filteredTerms.length === 0 ? (
        <div className="m3-card-tonal p-8 text-center text-sm text-[var(--md-sys-color-on-surface-variant)]">
          Keine Begriffe gefunden. Setze die Filter zurück oder probiere einen anderen Suchbegriff.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredTerms.map((term) => {
            const isHighlighted = highlightedTermId === term.id;
            return (
              <article
                key={term.id}
                id={`glossary-term-${term.id}`}
                className={`rounded-2xl border bg-[var(--md-sys-color-surface-container-lowest)] p-5 flex flex-col justify-between gap-3.5 transition-colors ${
                  isHighlighted
                    ? 'border-[var(--md-sys-color-primary)] ring-1 ring-[var(--md-sys-color-primary)]/40'
                    : 'border-[var(--md-sys-color-outline-variant)]'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-muted)]">
                      {term.category}
                    </span>
                    <span className="font-mono text-xs font-bold text-[var(--text-muted)]">
                      {term.letter}
                    </span>
                  </div>

                  <h2 className="text-base font-semibold text-[var(--text-primary)]">
                    {term.term}
                  </h2>

                  <p className="text-sm font-medium text-[var(--text-primary)]">
                    {term.shortDefinition}
                  </p>

                  <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                    {term.plainExplanation}
                  </p>

                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs">
                    <span className="font-semibold uppercase tracking-wide text-[var(--accent)]">
                      Alltagsbild:{' '}
                    </span>
                    <span className="text-[var(--text-primary)]">{term.analogy}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[var(--border-subtle)]">
                  <span className="text-[11px] text-[var(--text-muted)] mr-1">Im Modul:</span>
                  {term.moduleIds.map((modId) => (
                    <button
                      key={modId}
                      type="button"
                      onClick={() => onOpenModule(modId)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      <span className="font-mono font-semibold">{modId}</span>
                      <span>{MODULE_MAP[modId]?.shortTitle}</span>
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

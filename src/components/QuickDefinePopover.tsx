import { ArrowRight, BookOpen, X } from 'lucide-react';
import type { RefObject } from 'react';
import { MODULE_MAP } from '../../shared/curriculum/index.ts';
import type { GlossaryTerm, ModuleId } from '../../shared/types.ts';

interface QuickDefinePopoverProps {
  popoverRef: RefObject<HTMLDialogElement | null>;
  term: GlossaryTerm | null;
  onClose: (options?: { restoreFocus?: boolean }) => void;
  onOpenModule: (moduleId: ModuleId) => void;
  onOpenGlossary: (termId: string) => void;
}

export function QuickDefinePopover({
  popoverRef,
  term,
  onClose,
  onOpenModule,
  onOpenGlossary,
}: QuickDefinePopoverProps) {
  return (
    <dialog
      ref={popoverRef}
      id="quick-define-popover"
      {...({ popover: 'auto' } as Record<string, string>)}
      aria-labelledby="quick-define-title"
      className="studio-popover fixed top-auto inset-x-4 bottom-4 sm:inset-auto sm:top-20 sm:right-6 w-auto sm:w-[26rem] max-w-[calc(100vw-2rem)] max-h-[calc(100dvh-2rem)] sm:max-h-[calc(100dvh-6rem)] overflow-y-auto rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-lowest)] p-5 text-[var(--md-sys-color-on-surface)] shadow-[var(--md-sys-elevation-3)] m-0"
    >
      {term ? (
        <div className="space-y-3.5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-xs font-medium text-[var(--accent)]">
                Quick-Define · {term.category}
              </span>
              <h2
                id="quick-define-title"
                className="mt-1.5 text-base font-semibold leading-snug text-[var(--text-primary)]"
              >
                {term.term}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onClose()}
              aria-label="Begriffs-Erklärung schließen"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:bg-[var(--border-subtle)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <p className="text-sm font-medium text-[var(--text-primary)]">
            {term.shortDefinition}
          </p>

          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            {term.plainExplanation}
          </p>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Alltagsbild
            </p>
            <p className="mt-1 text-sm text-[var(--text-primary)]">{term.analogy}</p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[var(--border-subtle)]">
            <div className="flex flex-wrap items-center gap-1.5">
              {term.moduleIds.map((modId) => (
                <button
                  key={modId}
                  type="button"
                  onClick={() => {
                    onClose({ restoreFocus: false });
                    onOpenModule(modId);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  <span className="font-mono font-semibold">{modId}</span>
                  <span className="hidden sm:inline truncate max-w-[8rem]">
                    {MODULE_MAP[modId]?.shortTitle}
                  </span>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                onClose({ restoreFocus: false });
                onOpenGlossary(term.id);
              }}
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline"
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              Im Glossar
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : (
        <div className="text-sm text-[var(--text-muted)]">Kein Begriff ausgewählt.</div>
      )}
    </dialog>
  );
}

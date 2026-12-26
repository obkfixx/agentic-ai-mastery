import { CheckCircle2, MessageSquareText, RotateCcw, ShieldCheck, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { DevDialogueCheckConfig, ModuleId } from '../../shared/types.ts';

interface DevDialogueCheckProps {
  moduleId: ModuleId;
  config: DevDialogueCheckConfig;
  alreadyPassed: boolean;
  onAllPassed: () => void;
}

export function DevDialogueCheck({
  moduleId,
  config,
  alreadyPassed,
  onAllPassed,
}: DevDialogueCheckProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});

  useEffect(() => {
    setAnswers({});
  }, [moduleId]);

  const total = config.scenarios.length;
  const correctCount = config.scenarios.filter(
    (scenario) => answers[scenario.id] === scenario.bestOptionId
  ).length;
  const allCorrect = correctCount === total;

  useEffect(() => {
    if (allCorrect && !alreadyPassed) {
      onAllPassed();
    }
  }, [allCorrect, alreadyPassed, onAllPassed]);

  const handleReset = () => {
    setAnswers({});
  };

  return (
    <section
      aria-label={`Interaktiver Dev-Dialog und Risiko-Check für ${moduleId}`}
      className="m3-card-elevated p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-primary)]">
            {allCorrect || alreadyPassed ? (
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            ) : (
              <MessageSquareText className="h-5 w-5" aria-hidden="true" />
            )}
          </span>
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wide text-[var(--md-sys-color-primary)]">
              Interaktiver Dev-Dialog &amp; Risiko-Check · Ohne Coden
            </span>
            <h2 className="text-lg font-bold text-[var(--md-sys-color-on-surface)]">
              {config.title}
            </h2>
            <p className="text-sm text-[var(--md-sys-color-on-surface-variant)] max-w-[70ch]">
              {config.description}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 font-mono text-xs font-semibold tabular-nums ${
              allCorrect || alreadyPassed
                ? 'bg-[var(--md-sys-color-tertiary-container)] text-[var(--md-sys-color-on-tertiary-container)]'
                : 'bg-[var(--md-sys-color-surface-container)] text-[var(--md-sys-color-on-surface)]'
            }`}
          >
            {(allCorrect || alreadyPassed) && (
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {alreadyPassed && !allCorrect ? 'Bestanden ✓' : `${correctCount}/${total} richtig`}
          </span>
          <button
            type="button"
            onClick={handleReset}
            disabled={Object.keys(answers).length === 0}
            className="m3-btn-outlined text-xs disabled:opacity-40"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Neu starten
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {config.scenarios.map((scenario, idx) => {
          const pickedId = answers[scenario.id];
          const isCorrect = pickedId === scenario.bestOptionId;

          return (
            <article
              key={scenario.id}
              className="rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 sm:p-5 space-y-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[var(--md-sys-color-secondary-container)] px-2.5 py-0.5 font-mono text-[11px] font-bold tabular-nums text-[var(--md-sys-color-on-secondary-container)]">
                    Szene {idx + 1}/{total}
                  </span>
                  <span className="rounded-full border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-lowest)] px-2.5 py-0.5 text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">
                    {scenario.speakerRole}
                  </span>
                </div>

                {pickedId && (
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-xs font-semibold ${
                      isCorrect
                        ? 'bg-[var(--md-sys-color-tertiary-container)] text-[var(--md-sys-color-on-tertiary-container)]'
                        : 'bg-[var(--md-sys-color-error-container)] text-[var(--md-sys-color-on-error-container)]'
                    }`}
                  >
                    {isCorrect ? (
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {isCorrect ? 'Starke Rückfrage!' : 'Besser anders nachhaken'}
                  </span>
                )}
              </div>

              <blockquote className="m-0 rounded-2xl border-l-4 border-[var(--md-sys-color-primary)] bg-[var(--md-sys-color-surface-container-lowest)] px-4 py-3 text-sm sm:text-[15px] font-medium leading-relaxed text-[var(--md-sys-color-on-surface)]">
                „{scenario.statement.trim().replace(/^„+|“+$/g, '')}“
              </blockquote>

              <div className="space-y-2" role="group" aria-label={`Antwortoptionen für Szene ${idx + 1}`}>
                {scenario.options.map((opt) => {
                  const selected = pickedId === opt.id;
                  const optIsBest = opt.id === scenario.bestOptionId;

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() =>
                        setAnswers((prev) => ({
                          ...prev,
                          [scenario.id]: opt.id,
                        }))
                      }
                      className={`w-full text-left rounded-2xl border-2 p-3.5 transition-colors ${
                        selected
                          ? optIsBest
                            ? 'border-[var(--md-sys-color-tertiary)] bg-[var(--md-sys-color-tertiary-container)]/50'
                            : 'border-[var(--md-sys-color-error)] bg-[var(--md-sys-color-error-container)]/55'
                          : 'border-[var(--md-sys-color-outline-variant)]/70 bg-[var(--md-sys-color-surface-container-lowest)] hover:border-[var(--md-sys-color-primary)]'
                      }`}
                    >
                      <div className="flex items-start gap-2.5 text-sm min-w-0">
                        <span className="font-mono font-bold uppercase text-[var(--md-sys-color-on-surface-variant)] shrink-0">
                          {opt.id})
                        </span>
                        <span className="font-medium text-[var(--md-sys-color-on-surface)] min-w-0 break-words">
                          {opt.label}
                        </span>
                      </div>
                      {selected && (
                        <p className="mt-2 sm:ml-6 text-xs leading-relaxed text-[var(--md-sys-color-on-surface)]/90">
                          {opt.rationale}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </article>
          );
        })}
      </div>

      {allCorrect && (
        <div
          role="status"
          className="rounded-2xl border border-[var(--md-sys-color-tertiary)] bg-[var(--md-sys-color-tertiary-container)]/60 p-4 flex items-center gap-3 text-sm font-semibold text-[var(--md-sys-color-on-tertiary-container)]"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>
            Dev-Dialog in {moduleId} gemeistert! Du erkennst hier souverän technische Risiken und hakt im Meeting genau an der richtigen Stelle nach.
          </span>
        </div>
      )}
    </section>
  );
}

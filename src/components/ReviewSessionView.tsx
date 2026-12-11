import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  RefreshCw,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { MODULE_MAP } from '../../shared/curriculum/index.ts';
import { getDueReviewModules } from '../../shared/mastery.ts';
import type { DiagnosticDrill, ModuleId, UserProgressPayload } from '../../shared/types.ts';

interface ReviewCard {
  moduleId: ModuleId;
  drill: DiagnosticDrill;
}

interface ReviewSessionViewProps {
  progress: UserProgressPayload;
  onApplyReviewResult: (moduleId: ModuleId, correct: boolean) => void;
  onSimulateSevenDays: () => void;
  onResetSimulation: () => void;
  onOpenModule: (moduleId: ModuleId) => void;
}

export function ReviewSessionView({
  progress,
  onApplyReviewResult,
  onSimulateSevenDays,
  onResetSimulation,
  onOpenModule,
}: ReviewSessionViewProps) {
  const [sessionCards, setSessionCards] = useState<ReviewCard[] | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);

  const dueModules = useMemo(() => getDueReviewModules(progress), [progress]);

  const startSession = () => {
    const source = dueModules.slice(0, 5);
    const cards: ReviewCard[] = [];
    source.forEach((item, idx) => {
      const mod = MODULE_MAP[item.moduleId];
      if (!mod) return;
      const drill = mod.drills[idx % mod.drills.length];
      cards.push({ moduleId: item.moduleId, drill });
    });
    setSessionCards(cards);
    setCurrentIdx(0);
    setSelectedOption(null);
    setCorrectCount(0);
  };

  const activeCard =
    sessionCards && currentIdx < sessionCards.length ? sessionCards[currentIdx] : null;
  const sessionCompleted =
    sessionCards !== null && sessionCards.length > 0 && currentIdx >= sessionCards.length;

  const handlePickOption = (optionId: string) => {
    if (!activeCard || selectedOption !== null) return;
    setSelectedOption(optionId);
    const isCorrect = optionId === activeCard.drill.correctOptionId;
    if (isCorrect) {
      setCorrectCount((c) => c + 1);
    }
    onApplyReviewResult(activeCard.moduleId, isCorrect);
  };

  const handleNextCard = () => {
    setSelectedOption(null);
    setCurrentIdx((i) => i + 1);
  };

  return (
    <div className="space-y-5">
      {/* Header & Controls */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-[var(--shadow-sm)] space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent)]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              FIRe Spaced Repetition (Fractional Implicit Repetition)
            </div>
            <h1 className="text-xl font-semibold text-[var(--text-primary)]">
              5-Minuten-Review-Session &amp; Erinnerungskurve
            </h1>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              Wenn du ein Aufbau-Modul meisterst, frischen sich alle Grundlagen automatisch um <strong>+20 %</strong> auf. Themen, die länger nicht berührt wurden, sinken langsam unter 60 % und landen hier gezielt in deinem kurzen Review-Kartendeck.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onSimulateSevenDays}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent)]"
            >
              <Clock className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              +7 Tage Decay simulieren
            </button>
            {progress.simulatedDaysOffset > 0 && (
              <button
                type="button"
                onClick={onResetSimulation}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Zeitraffer zurücksetzen (+{progress.simulatedDaysOffset} Tage)
              </button>
            )}
          </div>
        </div>

        {dueModules.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <div className="text-sm text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">
                {dueModules.filter((d) => d.isDue).length} fällige/schwächere Module
              </strong>{' '}
              von {dueModules.length} bereits gemeisterten Modulen im Speicher.
            </div>
            <button
              type="button"
              onClick={startSession}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--accent-fg)] shadow-[var(--shadow-sm)] hover:bg-[var(--accent-hover)]"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              5-Minuten-Review-Session starten ({Math.min(5, dueModules.length)} Karten)
            </button>
          </div>
        )}
      </section>

      {/* Active Drill Card Deck */}
      {activeCard && (
        <section
          aria-label="Aktive Review-Karte"
          className="rounded-2xl border-2 border-[var(--accent)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-[var(--shadow-md)] space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-xs font-bold text-[var(--accent)]">
                {activeCard.moduleId}
              </span>
              <span className="text-sm font-semibold text-[var(--text-primary)]">
                {MODULE_MAP[activeCard.moduleId]?.shortTitle}
              </span>
            </div>
            <span className="font-mono text-xs font-semibold text-[var(--text-muted)]">
              Karte {currentIdx + 1} / {sessionCards!.length}
            </span>
          </div>

          <h2 className="text-base sm:text-lg font-semibold text-[var(--text-primary)]">
            {activeCard.drill.question}
          </h2>

          <div className="space-y-2">
            {activeCard.drill.options.map((opt) => {
              const picked = selectedOption === opt.id;
              const isCorrectOpt = opt.id === activeCard.drill.correctOptionId;
              const showReveal = selectedOption !== null;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={selectedOption !== null}
                  onClick={() => handlePickOption(opt.id)}
                  className={`w-full text-left rounded-xl border p-3.5 transition-colors ${
                    showReveal
                      ? isCorrectOpt
                        ? 'border-[var(--status-mastered)] bg-[var(--status-mastered-soft)]'
                        : picked
                          ? 'border-[var(--status-danger)] bg-[var(--status-danger-soft)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] opacity-75'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--accent)]'
                  }`}
                >
                  <div className="flex items-start gap-2.5 text-sm">
                    <span className="font-mono font-bold uppercase text-[var(--text-muted)]">
                      {opt.id})
                    </span>
                    <span className="font-medium text-[var(--text-primary)]">{opt.label}</span>
                  </div>
                  {showReveal && (picked || isCorrectOpt) && (
                    <p className="mt-2 ml-6 text-xs text-[var(--text-secondary)]">
                      {opt.rationale}
                    </p>
                  )}
                </button>
              );
            })}
          </div>

          {selectedOption !== null && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)]">
              <div className="flex items-center gap-2 text-xs font-semibold">
                {selectedOption === activeCard.drill.correctOptionId ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-[var(--status-mastered)]" aria-hidden="true" />
                    <span className="text-[var(--status-mastered)]">
                      Erinnerung aufgefrischt (+32 % Boost): {activeCard.drill.takeaway}
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4 text-[var(--status-review)]" aria-hidden="true" />
                    <span className="text-[var(--status-review)]">
                      Merksatz wiederholt: {activeCard.drill.takeaway}
                    </span>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={handleNextCard}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-fg)]"
              >
                {currentIdx + 1 >= sessionCards!.length ? 'Session abschließen' : 'Nächste Karte'}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </section>
      )}

      {sessionCompleted && (
        <section className="rounded-2xl border border-[var(--status-mastered)] bg-[var(--status-mastered-soft)] p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Award className="h-6 w-6 text-[var(--status-mastered)] shrink-0" aria-hidden="true" />
            <div>
              <h2 className="text-base font-semibold text-[var(--status-mastered)]">
                5-Minuten-Review-Session abgeschlossen!
              </h2>
              <p className="text-sm text-[var(--text-primary)]">
                Ergebnis: <strong>{correctCount}</strong> von <strong>{sessionCards!.length}</strong> Karten direkt sicher beantwortet. Die Erinnerungsstärke wurde aktualisiert.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSessionCards(null)}
            className="rounded-xl border border-[var(--status-mastered)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)]"
          >
            Übersicht anzeigen
          </button>
        </section>
      )}

      {/* Memory Health Overview */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-[var(--shadow-sm)] space-y-4">
        <h2 className="text-base font-semibold text-[var(--text-primary)]">
          Gedächtnis-Status deiner gemeisterten Module
        </h2>

        {dueModules.length === 0 ? (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-6 text-center space-y-3">
            <p className="text-sm text-[var(--text-secondary)]">
              Du hast noch kein Modul als <strong>Mastered</strong> abgeschlossen. Starte im Lernstudio bei B1 oder lade im Startbanner einen Demo-Stand, um FIRe live zu testen.
            </p>
            <button
              type="button"
              onClick={() => onOpenModule('B1')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-fg)]"
            >
              Modul B1 öffnen
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {dueModules.map((item) => {
              const mod = MODULE_MAP[item.moduleId];
              return (
                <div
                  key={item.moduleId}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[var(--text-primary)]">
                      {item.moduleId} · {mod?.shortTitle}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold ${
                        item.status === 'review'
                          ? 'bg-[var(--status-review-soft)] text-[var(--status-review)]'
                          : 'bg-[var(--status-mastered-soft)] text-[var(--status-mastered)]'
                      }`}
                    >
                      {item.memoryStrength}%
                    </span>
                  </div>

                  <div className="h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-[width] duration-200"
                      style={{
                        width: `${item.memoryStrength}%`,
                        backgroundColor:
                          item.status === 'review'
                            ? 'var(--status-review)'
                            : 'var(--status-mastered)',
                      }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                    <span>
                      {item.status === 'review' ? 'Needs Review (<60%)' : 'Stabil (Mastered)'}
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenModule(item.moduleId)}
                      className="font-semibold text-[var(--accent)] hover:underline"
                    >
                      Vertiefen
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

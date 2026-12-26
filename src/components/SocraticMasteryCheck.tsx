import {
  CheckCircle2,
  HelpCircle,
  MessageSquareCode,
  RefreshCw,
  RotateCcw,
  Send,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import type {
  CoachProvider,
  CurriculumModule,
  SocraticCheckRecord,
  SocraticMessage,
  SocraticTurnResponse,
} from '../../shared/types.ts';
import { api } from '../lib/api.ts';
import { prefersReducedMotion } from '../lib/viewTransition.ts';

interface SocraticMasteryCheckProps {
  module: CurriculumModule;
  practiceDraft: string;
  savedRecord: SocraticCheckRecord | null | undefined;
  coachProvider: CoachProvider;
  isLocked: boolean;
  onSaveRecord: (record: SocraticCheckRecord) => void;
  onAcceptAndMaster?: () => void;
  onMarkNeedsReview?: () => void;
}

export function SocraticMasteryCheck({
  module,
  practiceDraft,
  savedRecord,
  coachProvider,
  isLocked,
  onSaveRecord,
  onAcceptAndMaster,
  onMarkNeedsReview,
}: SocraticMasteryCheckProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<SocraticMessage[]>([]);
  const [lastTurn, setLastTurn] = useState<SocraticTurnResponse | null>(null);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const inputId = useId();
  const logRef = useRef<HTMLDivElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsOpen(false);
    setMessages([]);
    setLastTurn(null);
    setInput('');
    setLoading(false);
    setError(null);
  }, [module.id]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (!logRef.current) return;
    logRef.current.scrollTo({
      top: logRef.current.scrollHeight,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  }, [messages, loading]);

  const startSession = async () => {
    if (loading) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setIsOpen(true);
    setMessages([]);
    setLastTurn(null);
    setInput('');
    setError(null);
    setLoading(true);

    try {
      const { turn } = await api.socraticTurn(
        {
          moduleId: module.id,
          messages: [],
          practiceDraft,
        },
        controller.signal
      );
      if (controller.signal.aborted) return;
      setMessages([{ role: 'tutor', content: turn.reply }]);
      setLastTurn(turn);
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError' || controller.signal.aborted) {
        return;
      }
      setError(
        err instanceof Error
          ? err.message
          : 'Sokratischer Check konnte nicht gestartet werden.'
      );
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setLoading(false);
      }
    }
  };

  const sendAnswer = async (textOverride?: string) => {
    const trimmed = (textOverride ?? input).trim();
    if (!trimmed || loading || lastTurn?.status !== 'in_progress') return;

    const prevMessages = messages;
    const prevInput = input;
    const nextMessages: SocraticMessage[] = [
      ...messages,
      { role: 'user', content: trimmed },
    ];
    setMessages(nextMessages);
    if (!textOverride) {
      setInput('');
    }
    setError(null);
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);

    try {
      const { turn } = await api.socraticTurn(
        {
          moduleId: module.id,
          messages: nextMessages,
          practiceDraft,
        },
        controller.signal
      );
      if (controller.signal.aborted) return;
      setMessages([...nextMessages, { role: 'tutor', content: turn.reply }]);
      setLastTurn(turn);

      if (turn.status === 'passed' || turn.status === 'needs_review') {
        onSaveRecord({
          status: turn.status,
          roundsUsed: turn.round,
          summary: turn.masterySummary ?? turn.reply,
          coveredConcepts: turn.coveredConcepts,
          provider: turn.provider,
          modelName: turn.modelName,
          completedAt: new Date().toISOString(),
        });
      }
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError' || controller.signal.aborted) {
        return;
      }
      setMessages(prevMessages);
      if (!textOverride) {
        setInput(prevInput);
      }
      setError(
        err instanceof Error
          ? err.message
          : 'Antwort konnte nicht ausgewertet werden.'
      );
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setLoading(false);
      }
    }
  };

  const isInProgress = lastTurn?.status === 'in_progress';
  const isFinished =
    lastTurn?.status === 'passed' || lastTurn?.status === 'needs_review';

  return (
    <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent)]">
              <MessageSquareCode className="h-3.5 w-3.5" aria-hidden="true" />
              Sokratischer Mastery-Check · Maieutik-Prinzip
            </span>
            {savedRecord && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  savedRecord.status === 'passed'
                    ? 'bg-[var(--status-mastered-soft)] text-[var(--status-mastered)]'
                    : 'bg-[var(--status-review-soft)] text-[var(--status-review)]'
                }`}
              >
                {savedRecord.status === 'passed' ? (
                  <>
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    Bestanden · {savedRecord.roundsUsed} Runden
                  </>
                ) : (
                  <>
                    <RefreshCw className="h-3 w-3" aria-hidden="true" />
                    Vertiefung empfohlen
                  </>
                )}
              </span>
            )}
          </div>
          <h3 className="text-base font-semibold text-[var(--text-primary)]">
            Verteidige {module.id} im aktiven Gegenfragen-Dialog
          </h3>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            Statt dir Antworten vorzukauen, prüft dich der Tutor mit genau einer gezielten Praxisfrage pro Runde — bis alle Kernprinzipien und Stolperfallen wirklich sitzen.
          </p>
        </div>

        {!isOpen && (
          <button
            type="button"
            onClick={() => void startSession()}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs sm:text-sm font-semibold text-[var(--accent-fg)] shadow-[var(--shadow-sm)] hover:bg-[var(--accent-hover)] disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {savedRecord ? 'Neue Sparring-Runde starten' : 'Sokratisches Sparring starten'}
          </button>
        )}
      </div>

      {!isOpen && savedRecord && (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 text-xs space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[var(--text-muted)]">
            <span>
              Letztes Ergebnis ({savedRecord.modelName})
            </span>
            <span className="font-mono">
              {new Date(savedRecord.completedAt).toLocaleDateString('de-DE')}
            </span>
          </div>
          <p className="text-[var(--text-primary)] leading-relaxed">{savedRecord.summary}</p>
          {savedRecord.coveredConcepts.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {savedRecord.coveredConcepts.map((c, idx) => (
                <span
                  key={`${c}-${idx}`}
                  className="rounded-md bg-[var(--status-mastered-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--status-mastered)]"
                >
                  ✓ {c}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {isOpen && (
        <div className="space-y-3.5">
          {/* Status bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                Runde {lastTurn?.round ?? 1} / {lastTurn?.maxRounds ?? 8}
              </span>
              <span className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
                {lastTurn?.modelName ?? coachProvider}
              </span>
            </div>
            <button
              type="button"
              onClick={() => void startSession()}
              disabled={loading}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] disabled:opacity-50"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Neu starten
            </button>
          </div>

          {/* Concept badges */}
          {lastTurn && (lastTurn.coveredConcepts.length > 0 || lastTurn.openGaps.length > 0) && (
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              {lastTurn.coveredConcepts.map((c, idx) => (
                <span
                  key={`cov-${idx}`}
                  className="rounded-full bg-[var(--status-mastered-soft)] px-2.5 py-0.5 font-medium text-[var(--status-mastered)]"
                >
                  ✓ {c}
                </span>
              ))}
              {lastTurn.openGaps.map((g, idx) => (
                <span
                  key={`gap-${idx}`}
                  className="rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-2.5 py-0.5 text-[var(--text-muted)]"
                >
                  Offen: {g}
                </span>
              ))}
            </div>
          )}

          {/* Dialogue thread */}
          <div
            ref={logRef}
            role="log"
            aria-live="polite"
            aria-label="Sokratischer Prüfungsdialog"
            className="max-h-96 overflow-y-auto space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5"
          >
            {messages.map((msg, idx) => {
              const isTutor = msg.role === 'tutor';
              return (
                <div
                  key={`${msg.role}-${idx}`}
                  className={`flex ${isTutor ? 'justify-start' : 'justify-end'}`}
                >
                  <div
                    className={`min-w-0 max-w-[88%] break-words rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line ${
                      isTutor
                        ? 'border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)]'
                        : 'bg-[var(--accent-soft)] text-[var(--text-primary)] border border-[var(--accent)]/25'
                    }`}
                  >
                    <div className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                      {isTutor ? 'Sokratischer Prüfer' : 'Deine Antwort'}
                    </div>
                    {msg.content}
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-xs text-[var(--text-muted)]">
                  Tutor prüft deine Argumentation…
                </div>
              </div>
            )}
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-[var(--status-danger)] bg-[var(--status-danger-soft)] p-3 text-xs font-medium text-[var(--status-danger)]"
            >
              {error}
            </div>
          )}

          {/* Answer input */}
          {isInProgress && (
            <div className="space-y-2">
              <label htmlFor={inputId} className="visually-hidden">
                Deine Antwort an den Sokratischen Prüfer
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <textarea
                  id={inputId}
                  rows={2}
                  value={input}
                  disabled={loading}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      void sendAnswer();
                    }
                  }}
                  placeholder="Begründe kurz mit eigenen Worten (Enter zum Senden, Shift+Enter für Zeilenumbruch)…"
                  className="min-w-0 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] disabled:opacity-60"
                />
                <button
                  type="button"
                  disabled={loading || !input.trim()}
                  onClick={() => void sendAnswer()}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--accent-fg)] shadow-[var(--shadow-sm)] hover:bg-[var(--accent-hover)] disabled:opacity-50 sm:self-end"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Antworten
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() =>
                    void sendAnswer(
                      'Gib mir bitte einen kleinen Denkanstoß, ohne die Lösung zu verraten.'
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] disabled:opacity-50"
                >
                  <HelpCircle className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                  Kleiner Denkanstoß
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() =>
                    void sendAnswer(
                      'Prüfe mich dazu bitte an einem schwierigen Praxis-Gegenbeispiel.'
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] disabled:opacity-50"
                >
                  <ShieldAlert className="h-3.5 w-3.5 text-[var(--status-review)]" aria-hidden="true" />
                  Fieses Gegenbeispiel
                </button>
              </div>
            </div>
          )}

          {/* Final Verdict Banner */}
          {isFinished && lastTurn && (
            <div
              className={`rounded-2xl border p-4 space-y-3 ${
                lastTurn.status === 'passed'
                  ? 'border-[var(--status-mastered)] bg-[var(--status-mastered-soft)]'
                  : 'border-[var(--status-review)] bg-[var(--status-review-soft)]'
              }`}
            >
              <div className="flex flex-wrap items-start gap-2.5">
                {lastTurn.status === 'passed' ? (
                  <CheckCircle2
                    className="h-5 w-5 shrink-0 text-[var(--status-mastered)] mt-0.5"
                    aria-hidden="true"
                  />
                ) : (
                  <RefreshCw
                    className="h-5 w-5 shrink-0 text-[var(--status-review)] mt-0.5"
                    aria-hidden="true"
                  />
                )}
                <div className="space-y-1 text-sm">
                  <p
                    className={`font-semibold tabular-nums ${
                      lastTurn.status === 'passed'
                        ? 'text-[var(--status-mastered)]'
                        : 'text-[var(--status-review)]'
                    }`}
                  >
                    {lastTurn.status === 'passed'
                      ? `Sokratischer Check bestanden (${lastTurn.round} Runden)`
                      : 'Empfehlung: Einzelne Punkte noch einmal vertiefen'}
                  </p>
                  <p className="text-xs leading-relaxed text-[var(--text-primary)]">
                    {lastTurn.masterySummary ?? lastTurn.reply}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {lastTurn.status === 'passed' ? (
                  <>
                    {!isLocked && onAcceptAndMaster && (
                      <button
                        type="button"
                        onClick={onAcceptAndMaster}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--status-mastered)] px-3.5 py-2 text-xs font-semibold text-[var(--md-sys-color-on-tertiary)] hover:opacity-90"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Kriterien übernehmen &amp; als Mastered abschließen
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void startSession()}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-primary)]"
                    >
                      Neue Runde
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => void startSession()}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-fg)] hover:bg-[var(--accent-hover)]"
                    >
                      Noch eine Runde starten
                    </button>
                    {!isLocked && onMarkNeedsReview && (
                      <button
                        type="button"
                        onClick={onMarkNeedsReview}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-primary)]"
                      >
                        Als Needs Review markieren
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          )}

          {lastTurn?.fallbackNote && (
            <p className="text-[11px] text-[var(--text-muted)]">
              {lastTurn.fallbackNote}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

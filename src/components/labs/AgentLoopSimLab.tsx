import { AlertOctagon, Play, RotateCcw, ShieldCheck, StepForward } from 'lucide-react';
import { useState, type CSSProperties } from 'react';

interface TraceStep {
  step: number;
  thought: string;
  action: string;
  observation: string;
  costEur: number;
  status: 'ok' | 'error' | 'stopped';
}

export function AgentLoopSimLab() {
  const [maxSteps, setMaxSteps] = useState(8);
  const [budgetCap, setBudgetCap] = useState(0.4);
  const [loopBreaker, setLoopBreaker] = useState(false);
  const [compactState, setCompactState] = useState(false);
  const [executedSteps, setExecutedSteps] = useState<TraceStep[]>([]);
  const [outcome, setOutcome] = useState<string | null>(null);

  const computeStep = (nextNum: number, prevCost: number): { step?: TraceStep; stopReason?: string } => {
    if (nextNum > maxSteps) {
      return { stopReason: `Hard-Limit erreicht: Max-Steps (${maxSteps}) hat Endlosschleife beendet.` };
    }

    // Step cost grows rapidly without compactState (full conversation re-sent each loop)
    const rawStepCost = compactState ? 0.02 : Number((0.02 * Math.pow(1.38, nextNum - 1)).toFixed(3));
    if (prevCost + rawStepCost > budgetCap) {
      return {
        stopReason: `Kosten-Stopp: Budget-Cap (${budgetCap.toFixed(2)} €) vor Schritt ${nextNum} erreicht.`,
      };
    }

    if (nextNum === 1) {
      return {
        step: {
          step: 1,
          thought: 'Auftrag #8821 im CRM nachschlagen, um die Sendungsnummer zu finden.',
          action: 'crm_get_order("8821")',
          observation: 'OK -> Paketnummer DHL-99182 (Status: Versendet).',
          costEur: rawStepCost,
          status: 'ok',
        },
      };
    }

    // DHL API is simulated down (HTTP 503) starting step 2
    if (loopBreaker && nextNum >= 4) {
      return {
        step: {
          step: nextNum,
          thought: 'Loop-Breaker greift nach 2 identischen 503-Fehlern!',
          action: 'escalate_to_human("DHL-API 503")',
          observation: 'Geordneter Fallback: Ticket im Versandteam angelegt & Kunde informiert.',
          costEur: rawStepCost,
          status: 'stopped',
        },
        stopReason: 'Loop-Breaker erfolgreich: Keine Token-Verbrennung, sauberer Fallback nach 2 Fehlversuchen.',
      };
    }

    return {
      step: {
        step: nextNum,
        thought:
          nextNum === 2
            ? 'Aktuellen Lieferstatus über DHL-API abfragen.'
            : `DHL-API hat geantwortet mit Fehler — versuche es einfach nochmal (Retry #${nextNum - 1}).`,
        action: 'dhl_track("DHL-99182")',
        observation: 'HTTP 503 Service Unavailable (Timeout nach 5s)',
        costEur: rawStepCost,
        status: 'error',
      },
    };
  };

  const handleNextStep = () => {
    if (outcome) return;
    const prevCost = executedSteps.reduce((acc, s) => acc + s.costEur, 0);
    const res = computeStep(executedSteps.length + 1, prevCost);
    if (res.step) {
      setExecutedSteps((prev) => [...prev, res.step!]);
    }
    if (res.stopReason) {
      setOutcome(res.stopReason);
    }
  };

  const handleAutoRun = () => {
    const steps: TraceStep[] = [];
    let total = 0;
    let finalReason: string | null = null;

    for (let i = 1; i <= 12; i++) {
      const res = computeStep(i, total);
      if (res.step) {
        steps.push(res.step);
        total += res.step.costEur;
      }
      if (res.stopReason) {
        finalReason = res.stopReason;
        break;
      }
    }
    setExecutedSteps(steps);
    setOutcome(finalReason ?? 'Maximale Simulationsschritte abgeschlossen.');
  };

  const handleReset = () => {
    setExecutedSteps([]);
    setOutcome(null);
  };

  const totalCost = executedSteps.reduce((acc, s) => acc + s.costEur, 0);
  const healthyStop = loopBreaker && executedSteps.some((s) => s.status === 'stopped');

  return (
    <div className="space-y-4">
      <p className="text-xs text-[var(--text-muted)]">
        Störungs-Test: Ein Single-Agent soll Sendung #8821 prüfen, doch die <strong className="text-[var(--text-primary)]">DHL-API antwortet mit HTTP 503</strong>. Teste deine Stopp-Regeln und State-Größe:
      </p>

      {/* Controls */}
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
        <label className="block rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 space-y-1.5">
          <div className="flex items-center justify-between text-xs gap-2">
            <span className="font-semibold text-[var(--text-primary)]">Max-Steps</span>
            <span className="font-mono font-bold text-[var(--accent)] tabular-nums">{maxSteps} Schritte</span>
          </div>
          <input
            type="range"
            min={2}
            max={10}
            step={1}
            value={maxSteps}
            style={{ '--attr-min': 2, '--attr-max': 10, '--control-value': maxSteps } as CSSProperties}
            onChange={(e) => {
              setMaxSteps(Number(e.target.value));
              handleReset();
            }}
            className="studio-slider"
          />
        </label>

        <label className="block rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 space-y-1.5">
          <div className="flex items-center justify-between text-xs gap-2">
            <span className="font-semibold text-[var(--text-primary)]">Budget-Cap / Run</span>
            <span className="font-mono font-bold text-[var(--accent)] tabular-nums">{budgetCap.toFixed(2)} €</span>
          </div>
          <input
            type="range"
            min={0.05}
            max={0.5}
            step={0.05}
            value={budgetCap}
            style={{ '--attr-min': 0.05, '--attr-max': 0.5, '--control-value': budgetCap } as CSSProperties}
            onChange={(e) => {
              setBudgetCap(Number(e.target.value));
              handleReset();
            }}
            className="studio-slider"
          />
        </label>

        <button
          type="button"
          aria-pressed={loopBreaker}
          onClick={() => {
            setLoopBreaker((v) => !v);
            handleReset();
          }}
          className={`rounded-xl border p-3 text-left transition-colors ${
            loopBreaker
              ? 'border-[var(--status-mastered)] bg-[var(--status-mastered-soft)]'
              : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-semibold gap-2">
            <span className="text-[var(--text-primary)]">Loop-Breaker</span>
            <span
              className={`rounded px-1.5 py-0.5 font-mono text-[10px] ${
                loopBreaker
                  ? 'bg-[var(--status-mastered)] text-[var(--md-sys-color-on-tertiary)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
              }`}
            >
              {loopBreaker ? 'AN' : 'AUS'}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-[var(--text-secondary)]">Nach 2 gleichen Fehlern an Mensch eskalieren</p>
        </button>

        <button
          type="button"
          aria-pressed={compactState}
          onClick={() => {
            setCompactState((v) => !v);
            handleReset();
          }}
          className={`rounded-xl border p-3 text-left transition-colors ${
            compactState
              ? 'border-[var(--status-mastered)] bg-[var(--status-mastered-soft)]'
              : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-semibold gap-2">
            <span className="text-[var(--text-primary)]">Kompakt-State</span>
            <span
              className={`rounded px-1.5 py-0.5 font-mono text-[10px] ${
                compactState
                  ? 'bg-[var(--status-mastered)] text-[var(--md-sys-color-on-tertiary)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
              }`}
            >
              {compactState ? 'AN' : 'AUS'}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-[var(--text-secondary)]">Nur Ziel-Fakten statt ganzes Chat-Log senden</p>
        </button>
      </div>

      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleAutoRun}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-fg)] hover:bg-[var(--accent-hover)]"
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            Loop komplett simulieren
          </button>
          <button
            type="button"
            onClick={handleNextStep}
            disabled={Boolean(outcome)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent)] disabled:opacity-40"
          >
            <StepForward className="h-3.5 w-3.5" aria-hidden="true" />
            Einzelschritt
          </button>
          <button
            type="button"
            disabled={executedSteps.length === 0 && !outcome}
            onClick={handleReset}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1.5 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
        </div>

        <div className="flex items-center gap-3 text-xs font-mono tabular-nums">
          <span>
            Schritte: <strong>{executedSteps.length}</strong>/{maxSteps}
          </span>
          <span>
            Kosten:{' '}
            <strong className={totalCost > 0.15 ? 'text-[var(--status-danger)]' : 'text-[var(--status-mastered)]'}>
              {totalCost.toFixed(3)} €
            </strong>
          </span>
        </div>
      </div>

      {/* Live Trace */}
      <div className="h-72 overflow-y-auto space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
        {executedSteps.length === 0 ? (
          <div className="flex h-full items-center justify-center text-center text-xs text-[var(--text-muted)]">
            Starte „Loop komplett simulieren“ oder „Einzelschritt“, um den Agent-Trace zu beobachten.
          </div>
        ) : (
          executedSteps.map((s) => (
            <div
              key={s.step}
              className={`rounded-lg border p-2.5 text-xs ${
                s.status === 'stopped'
                  ? 'border-[var(--status-mastered)] bg-[var(--status-mastered-soft)]'
                  : s.status === 'error'
                    ? 'border-[var(--status-danger)] bg-[var(--status-danger-soft)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] tabular-nums">
                <span className="font-bold text-[var(--text-primary)]">Schritt {s.step}</span>
                <span className="text-[var(--text-muted)]">+{s.costEur.toFixed(3)} €</span>
              </div>
              <p className="mt-1 text-[var(--text-primary)]">
                <strong>Thought:</strong> {s.thought}
              </p>
              <p className="font-mono text-[11px] text-[var(--accent)] mt-0.5 break-all">
                <strong>Action:</strong> {s.action}
              </p>
              <p className="mt-0.5 text-[var(--text-secondary)]">
                <strong>Observation:</strong> {s.observation}
              </p>
            </div>
          ))
        )}
      </div>

      <div className="min-h-[3.5rem] flex items-stretch">
        {outcome ? (
          <div
            className={`w-full flex items-start gap-2 rounded-xl border p-3 text-xs ${
              healthyStop
                ? 'border-[var(--status-mastered)] bg-[var(--status-mastered-soft)] text-[var(--status-mastered)]'
                : 'border-[var(--status-review)] bg-[var(--status-review-soft)] text-[var(--status-review)]'
            }`}
          >
            {healthyStop ? (
              <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <AlertOctagon className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <div>
              <strong>{outcome}</strong>
              {!healthyStop && (
                <p className="mt-0.5">
                  Tipp: Aktiviere <strong>Loop-Breaker + Kompakt-State</strong>, um blinde Endlos-Retries zu stoppen und Token-Kosten drastisch zu senken.
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="w-full flex items-center rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-muted)]">
            Ergebnis erscheint hier, sobald der Loop endet oder gestoppt wird.
          </div>
        )}
      </div>
    </div>
  );
}

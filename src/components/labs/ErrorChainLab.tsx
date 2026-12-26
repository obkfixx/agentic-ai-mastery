import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { useId, useMemo, useState, type CSSProperties } from 'react';

export function ErrorChainLab() {
  const [stepAccuracy, setStepAccuracy] = useState(94);
  const [stepsCount, setStepsCount] = useState(6);
  const pSliderId = useId();
  const nSliderId = useId();

  const p = stepAccuracy / 100;
  const chainSuccess = Math.pow(p, stepsCount);
  const chainPct = Math.round(chainSuccess * 1000) / 10;
  const failPct = Math.round((1 - chainSuccess) * 1000) / 10;

  const ampel =
    chainPct >= 85
      ? {
          label: 'Grün · Produktionsreif (mit leichtem Monitoring)',
          bg: 'bg-[var(--status-mastered-soft)] border-[var(--status-mastered)] text-[var(--status-mastered)]',
          Icon: CheckCircle2,
        }
      : chainPct >= 68
        ? {
            label: 'Gelb · Risiko hoch — Code-Gates & HITL einziehen',
            bg: 'bg-[var(--status-review-soft)] border-[var(--status-review)] text-[var(--status-review)]',
            Icon: AlertTriangle,
          }
        : {
            label: 'Rot · Unkontrollierte Fehlerkette — Kette radikal kürzen!',
            bg: 'bg-[var(--status-danger-soft)] border-[var(--status-danger)] text-[var(--status-danger)]',
            Icon: ShieldAlert,
          };

  const stepSeries = useMemo(() => {
    return Array.from({ length: stepsCount }, (_, idx) => {
      const k = idx + 1;
      return {
        step: k,
        pct: Math.round(Math.pow(p, k) * 1000) / 10,
      };
    });
  }, [p, stepsCount]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-[var(--text-secondary)]">
          Simuliere das <span className="font-mono font-semibold text-[var(--text-primary)]">pⁿ</span>-Gesetz: Wie stark sinkt deine End-to-End-Qualität mit jedem unkontrollierten KI-Schritt?
        </p>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => {
              setStepAccuracy(94);
              setStepsCount(10);
            }}
            className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-medium hover:border-[var(--accent)]"
          >
            Mega-Agent (10 Schritte, 94 %)
          </button>
          <button
            type="button"
            onClick={() => {
              setStepAccuracy(98);
              setStepsCount(2);
            }}
            className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-medium hover:border-[var(--accent)]"
          >
            Hybrid-Design (2 Schritte, 98 %)
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 space-y-4">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold">
              <label htmlFor={pSliderId} className="text-[var(--text-secondary)]">
                Einzel-Genauigkeit je Schritt (p)
              </label>
              <span className="font-mono text-sm text-[var(--accent)] tabular-nums">{stepAccuracy}%</span>
            </div>
            <input
              id={pSliderId}
              type="range"
              min={80}
              max={99.5}
              step={0.5}
              value={stepAccuracy}
              style={
                {
                  '--attr-min': 80,
                  '--attr-max': 99.5,
                  '--control-value': stepAccuracy,
                } as CSSProperties
              }
              onChange={(e) => setStepAccuracy(Number(e.target.value))}
              className="studio-slider"
              aria-valuetext={`${stepAccuracy} Prozent`}
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-semibold">
              <label htmlFor={nSliderId} className="text-[var(--text-secondary)]">
                Anzahl unkontrollierter KI-Schritte (n)
              </label>
              <span className="font-mono text-sm text-[var(--accent)] tabular-nums">{stepsCount} Schritte</span>
            </div>
            <input
              id={nSliderId}
              type="range"
              min={1}
              max={15}
              step={1}
              value={stepsCount}
              style={
                {
                  '--attr-min': 1,
                  '--attr-max': 15,
                  '--control-value': stepsCount,
                } as CSSProperties
              }
              onChange={(e) => setStepsCount(Number(e.target.value))}
              className="studio-slider"
              aria-valuetext={`${stepsCount} Schritte`}
            />
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
              <div className="text-xs text-[var(--text-muted)]">Gesamt-Erfolg (pⁿ)</div>
              <div className="mt-0.5 font-mono text-2xl font-bold text-[var(--text-primary)] tabular-nums">
                {chainPct.toFixed(1)}%
              </div>
            </div>
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
              <div className="text-xs text-[var(--text-muted)]">Vorgänge mit Fehler (1−pⁿ)</div>
              <div className="mt-0.5 font-mono text-2xl font-bold text-[var(--status-danger)] tabular-nums">
                {failPct.toFixed(1)}%
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 space-y-3">
          <div className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold ${ampel.bg}`}>
            <ampel.Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{ampel.label}</span>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)] tabular-nums">
              Verfallskurve Schritt 1 → {stepsCount}
            </p>
            <div className="space-y-1.5 h-56 overflow-y-auto pr-1">
              {stepSeries.map((point) => (
                <div key={point.step} className="flex items-center gap-2 text-xs">
                  <span className="w-16 shrink-0 font-mono text-[var(--text-muted)] tabular-nums">
                    Schritt {point.step}
                  </span>
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                    <div
                      className="h-full w-full origin-left rounded-full motion-safe:transition-[transform,background-color] duration-200"
                      style={{
                        transform: `scaleX(${point.pct / 100})`,
                        backgroundColor:
                          point.pct >= 85
                            ? 'var(--status-mastered)'
                            : point.pct >= 68
                              ? 'var(--status-review)'
                              : 'var(--status-danger)',
                      }}
                    />
                  </div>
                  <span className="w-12 text-right font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                    {point.pct.toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

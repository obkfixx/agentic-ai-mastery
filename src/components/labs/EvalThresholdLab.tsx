import { AlertTriangle, CheckCircle2, Scale } from 'lucide-react';
import { useState, type CSSProperties } from 'react';

function simulateMetrics(thresholdPct: number, fnCost: number, fpCost: number) {
  // 100 contracts: 15 truly risky (FN if missed), 85 clean (FP if flagged unnecessarily)
  // Realistic ROC curve trade-off across threshold 10..90%
  const t = thresholdPct / 100;
  // Missed risky contracts increase as threshold rises
  const fnCount = Math.min(15, Math.max(0, Math.round(15 * Math.pow(t, 1.55))));
  const tpCount = 15 - fnCount;
  // False alarms decrease sharply as threshold rises
  const fpCount = Math.min(85, Math.max(1, Math.round(52 * Math.pow(1 - t, 1.85))));

  const recall = Math.round((tpCount / 15) * 100);
  const precision = Math.round((tpCount / Math.max(1, tpCount + fpCount)) * 100);
  const totalCost = fnCount * fnCost + fpCount * fpCost;

  return { fnCount, tpCount, fpCount, recall, precision, totalCost };
}

const CHART_THRESHOLDS = [15, 25, 35, 50, 65, 80];

export function EvalThresholdLab() {
  const [threshold, setThreshold] = useState(50);
  const [fnCost, setFnCost] = useState(8500);
  const [fpCost, setFpCost] = useState(45);

  const current = simulateMetrics(threshold, fnCost, fpCost);

  // Find cost-optimal threshold in steps of 5
  let bestT = 15;
  let bestCost = Number.POSITIVE_INFINITY;
  for (let cand = 10; cand <= 90; cand += 5) {
    const m = simulateMetrics(cand, fnCost, fpCost);
    if (m.totalCost < bestCost) {
      bestCost = m.totalCost;
      bestT = cand;
    }
  }

  const chartPoints = CHART_THRESHOLDS.map((t) => ({
    t,
    ...simulateMetrics(t, fnCost, fpCost),
  }));
  const maxChartCost = Math.max(...chartPoints.map((p) => p.totalCost), 1);

  const formatEur = (v: number) =>
    new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(v);

  return (
    <div className="space-y-4">
      <p className="text-xs text-[var(--text-muted)]">
        Szenario: <strong className="text-[var(--text-primary)]">100 Lieferantenverträge</strong> (davon 15 mit riskanter Haftungsklausel). Optimiere die KI-Warnschwelle für asymmetrische Fehlerkosten:
      </p>

      {/* Sliders */}
      <div className="grid gap-3 md:grid-cols-3">
        <label className="block rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 space-y-2">
          <div className="flex items-center justify-between text-xs gap-2">
            <span className="font-semibold text-[var(--text-primary)]">KI-Warnschwelle</span>
            <span className="font-mono font-bold text-[var(--accent)] tabular-nums">{threshold}%</span>
          </div>
          <input
            type="range"
            min={10}
            max={90}
            step={5}
            value={threshold}
            style={{ '--attr-min': 10, '--attr-max': 90, '--control-value': threshold } as CSSProperties}
            onChange={(e) => setThreshold(Number(e.target.value))}
            className="studio-slider"
          />
          <span className="block text-[11px] text-[var(--text-muted)]">
            Niedrig = vorsichtig (viel Prüfung) · Hoch = streng (Übersieh-Risiko)
          </span>
        </label>

        <label className="block rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 space-y-2">
          <div className="flex items-center justify-between text-xs gap-2">
            <span className="font-semibold text-[var(--text-primary)]">Schaden: Übersehenes Risiko (FN)</span>
            <span className="font-mono font-bold text-[var(--status-danger)] tabular-nums shrink-0">{formatEur(fnCost)}</span>
          </div>
          <input
            type="range"
            min={1000}
            max={25000}
            step={500}
            value={fnCost}
            style={{ '--attr-min': 1000, '--attr-max': 25000, '--control-value': fnCost } as CSSProperties}
            onChange={(e) => setFnCost(Number(e.target.value))}
            className="studio-slider"
          />
          <span className="block text-[11px] text-[var(--text-muted)]">
            Folgekosten pro unentdecktem Haftungsfehler
          </span>
        </label>

        <label className="block rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 space-y-2">
          <div className="flex items-center justify-between text-xs gap-2">
            <span className="font-semibold text-[var(--text-primary)]">Aufwand: Fehlalarm-Check (FP)</span>
            <span className="font-mono font-bold text-[var(--text-secondary)] tabular-nums shrink-0">{formatEur(fpCost)}</span>
          </div>
          <input
            type="range"
            min={15}
            max={150}
            step={5}
            value={fpCost}
            style={{ '--attr-min': 15, '--attr-max': 150, '--control-value': fpCost } as CSSProperties}
            onChange={(e) => setFpCost(Number(e.target.value))}
            className="studio-slider"
          />
          <span className="block text-[11px] text-[var(--text-muted)]">
            Prüfzeit durch Juristen/PM je unnötigem Alarm
          </span>
        </label>
      </div>

      {/* Live Metrics */}
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
          <span className="text-[11px] text-[var(--text-muted)]">Übersehene Risiken (FN)</span>
          <div
            className={`mt-0.5 text-lg font-mono font-bold tabular-nums ${
              current.fnCount > 2 ? 'text-[var(--status-danger)]' : 'text-[var(--status-mastered)]'
            }`}
          >
            {current.fnCount} / 15
          </div>
          <span className="text-[11px] text-[var(--text-muted)] tabular-nums">Recall: {current.recall}% erkannt</span>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
          <span className="text-[11px] text-[var(--text-muted)]">Fehlalarme (FP)</span>
          <div className="mt-0.5 text-lg font-mono font-bold text-[var(--text-primary)] tabular-nums">
            {current.fpCount} / 85
          </div>
          <span className="text-[11px] text-[var(--text-muted)] tabular-nums">Precision: {current.precision}% Trefferquote</span>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
          <span className="text-[11px] text-[var(--text-muted)]">Gesamtkosten (100 Verträge)</span>
          <div
            className={`mt-0.5 text-lg font-mono font-bold tabular-nums ${
              Math.abs(threshold - bestT) <= 10 ? 'text-[var(--status-mastered)]' : 'text-[var(--status-review)]'
            }`}
          >
            {formatEur(current.totalCost)}
          </div>
          <span className="block min-h-[2.5rem] text-[11px] text-[var(--text-muted)] tabular-nums">
            FN: {formatEur(current.fnCount * fnCost)} + FP: {formatEur(current.fpCount * fpCost)}
          </span>
        </div>

        <div className="rounded-xl border border-[var(--accent)] bg-[var(--accent-soft)] p-3">
          <span className="text-[11px] font-semibold text-[var(--accent)]">Mathematisches Optimum</span>
          <div className="mt-0.5 text-lg font-mono font-bold text-[var(--accent)] tabular-nums">{bestT}% Schwelle</div>
          <span className="text-[11px] text-[var(--accent)] tabular-nums">Min-Kosten: {formatEur(bestCost)}</span>
        </div>
      </div>

      {/* Cost Comparison Bar Chart */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
            <Scale className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
            Gesamtkosten-Kurve über verschiedene Schwellenwerte
          </span>
          <button
            type="button"
            onClick={() => setThreshold(bestT)}
            className="rounded-lg border border-[var(--accent)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent)] hover:bg-[var(--accent-soft)] tabular-nums"
          >
            Auf Optimum ({bestT}%) setzen
          </button>
        </div>

        <div className="space-y-1.5">
          {chartPoints.map((pt) => {
            const pct = Math.max(4, Math.round((pt.totalCost / maxChartCost) * 100));
            const isOpt = Math.abs(pt.t - bestT) <= 5;
            const isActive = Math.abs(pt.t - threshold) <= 5;
            return (
              <div key={pt.t} className="grid grid-cols-[3.5rem_1fr_5.5rem] items-center gap-2 text-xs">
                <span className="font-mono text-[var(--text-secondary)] tabular-nums whitespace-nowrap">
                  {pt.t}% {isActive ? '◀' : ''}
                </span>
                <div className="h-3 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                  <div
                    className={`h-full w-full origin-left rounded-full motion-safe:transition-[transform,background-color] duration-200 ${
                      isOpt
                        ? 'bg-[var(--status-mastered)]'
                        : isActive
                          ? 'bg-[var(--accent)]'
                          : 'bg-[var(--border-strong)]'
                    }`}
                    style={{ transform: `scaleX(${pct / 100})` }}
                  />
                </div>
                <span className="text-right font-mono text-[11px] text-[var(--text-primary)] tabular-nums whitespace-nowrap">
                  {formatEur(pt.totalCost)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div
        className={`flex items-start gap-2 rounded-xl border p-3 text-xs ${
          Math.abs(threshold - bestT) <= 10
            ? 'border-[var(--status-mastered)] bg-[var(--status-mastered-soft)] text-[var(--status-mastered)]'
            : 'border-[var(--status-review)] bg-[var(--status-review-soft)] text-[var(--status-review)]'
        }`}
      >
        {Math.abs(threshold - bestT) <= 10 ? (
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
        ) : (
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
        )}
        <span className="tabular-nums">
          <strong>Eval-Einsicht:</strong> Weil ein unentdeckter Fehler ({formatEur(fnCost)}) ein Vielfaches einer manuellen Zweitprüfung ({formatEur(fpCost)}) kostet, lohnt sich eine bewusst niedrige Warnschwelle (~{bestT}%).
        </span>
      </div>
    </div>
  );
}

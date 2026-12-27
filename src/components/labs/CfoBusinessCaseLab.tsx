import { Calculator, TrendingUp } from 'lucide-react';
import { useId, useState, type CSSProperties } from 'react';

function formatEuro(n: number): string {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(n);
}

export function CfoBusinessCaseLab() {
  const [volumePerMonth, setVolumePerMonth] = useState(2500);
  const [minutesSaved, setMinutesSaved] = useState(6);
  const [hourlyRate, setHourlyRate] = useState(65);
  const [aiCostPer1k, setAiCostPer1k] = useState(45);
  const [platformMonthly, setPlatformMonthly] = useState(1400);
  const [buildBudget, setBuildBudget] = useState(42000);
  const [adoptionPct, setAdoptionPct] = useState(70);
  const [hitlMinutes, setHitlMinutes] = useState(1.5);

  const volId = useId();
  const minId = useId();
  const rateId = useId();
  const aiId = useId();
  const capexId = useId();
  const adoptId = useId();
  const hitlId = useId();

  const realizationFactor = adoptionPct / 100;
  const effectiveRuns = volumePerMonth * realizationFactor;
  const savedHoursMonth = (effectiveRuns * minutesSaved) / 60;
  const grossMonthlyValue = savedHoursMonth * hourlyRate;

  const variableAiCost = (effectiveRuns / 1000) * aiCostPer1k;
  const hitlMonthlyCost = ((effectiveRuns * hitlMinutes) / 60) * hourlyRate;
  const totalMonthlyCost = variableAiCost + hitlMonthlyCost + platformMonthly;
  const netMonthlyBenefit = grossMonthlyValue - totalMonthlyCost;
  const annualNetValue = netMonthlyBenefit * 12;
  const unitCostPerRun = effectiveRuns > 0 ? totalMonthlyCost / effectiveRuns : 0;

  const paybackMonths =
    netMonthlyBenefit > 0 ? buildBudget / netMonthlyBenefit : Infinity;

  const verdict =
    paybackMonths <= 9
      ? {
          label: 'Starkes CFO-Votum (Payback <= 9 Monate)',
          style: 'bg-[var(--status-mastered-soft)] border-[var(--status-mastered)] text-[var(--status-mastered)]',
        }
      : paybackMonths <= 15
        ? {
            label: 'Grenzfall (Payback 10–15 Monate — Adoption oder Volumen schärfen)',
            style: 'bg-[var(--status-review-soft)] border-[var(--status-review)] text-[var(--status-review)]',
          }
        : {
            label: 'Nicht wirtschaftlich — Kosten senken oder Bottleneck mit höherem Volumen wählen',
            style: 'bg-[var(--status-danger-soft)] border-[var(--status-danger)] text-[var(--status-danger)]',
          };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-[var(--text-secondary)]">
          Berechne echte Unit Economics inklusive Adoption, HITL-Prüfaufwand &amp; Plattform-Pflege:
        </p>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => {
              setVolumePerMonth(4500);
              setMinutesSaved(5);
              setHourlyRate(60);
              setAiCostPer1k(35);
              setPlatformMonthly(1500);
              setBuildBudget(45000);
              setAdoptionPct(75);
              setHitlMinutes(1);
            }}
            className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-medium hover:border-[var(--accent)]"
          >
            Preset: Support-Triage
          </button>
          <button
            type="button"
            onClick={() => {
              setVolumePerMonth(300);
              setMinutesSaved(8);
              setHourlyRate(75);
              setAiCostPer1k(450);
              setPlatformMonthly(2400);
              setBuildBudget(70000);
              setAdoptionPct(55);
              setHitlMinutes(3);
            }}
            className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-medium hover:border-[var(--accent)]"
          >
            Preset: Nischen-Falle
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 grid gap-3 sm:grid-cols-2">
          <div>
            <div className="flex justify-between text-xs font-semibold">
              <label htmlFor={volId}>Vorgänge / Monat</label>
              <span className="font-mono text-[var(--accent)]">{volumePerMonth.toLocaleString('de-DE')}</span>
            </div>
            <input
              id={volId}
              type="range"
              min={200}
              max={10000}
              step={100}
              value={volumePerMonth}
              style={{ '--attr-min': 200, '--attr-max': 10000, '--control-value': volumePerMonth } as CSSProperties}
              onChange={(e) => setVolumePerMonth(Number(e.target.value))}
              className="studio-slider"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold">
              <label htmlFor={minId}>Ersparnis / Fall</label>
              <span className="font-mono text-[var(--accent)]">{minutesSaved} Min</span>
            </div>
            <input
              id={minId}
              type="range"
              min={1}
              max={25}
              step={1}
              value={minutesSaved}
              style={{ '--attr-min': 1, '--attr-max': 25, '--control-value': minutesSaved } as CSSProperties}
              onChange={(e) => setMinutesSaved(Number(e.target.value))}
              className="studio-slider"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold">
              <label htmlFor={rateId}>Vollkosten-Satz</label>
              <span className="font-mono text-[var(--accent)]">{hourlyRate} €/h</span>
            </div>
            <input
              id={rateId}
              type="range"
              min={35}
              max={140}
              step={5}
              value={hourlyRate}
              style={{ '--attr-min': 35, '--attr-max': 140, '--control-value': hourlyRate } as CSSProperties}
              onChange={(e) => setHourlyRate(Number(e.target.value))}
              className="studio-slider"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold">
              <label htmlFor={adoptId}>Reale Adoption</label>
              <span className="font-mono text-[var(--accent)]">{adoptionPct}%</span>
            </div>
            <input
              id={adoptId}
              type="range"
              min={25}
              max={95}
              step={5}
              value={adoptionPct}
              style={{ '--attr-min': 25, '--attr-max': 95, '--control-value': adoptionPct } as CSSProperties}
              onChange={(e) => setAdoptionPct(Number(e.target.value))}
              className="studio-slider"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold">
              <label htmlFor={aiId}>AI-Tokens / 1.000 Fälle</label>
              <span className="font-mono text-[var(--accent)]">{aiCostPer1k} €</span>
            </div>
            <input
              id={aiId}
              type="range"
              min={5}
              max={600}
              step={5}
              value={aiCostPer1k}
              style={{ '--attr-min': 5, '--attr-max': 600, '--control-value': aiCostPer1k } as CSSProperties}
              onChange={(e) => setAiCostPer1k(Number(e.target.value))}
              className="studio-slider"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold">
              <label htmlFor={capexId}>Build-Invest (einmalig)</label>
              <span className="font-mono text-[var(--accent)]">{formatEuro(buildBudget)}</span>
            </div>
            <input
              id={capexId}
              type="range"
              min={10000}
              max={120000}
              step={2000}
              value={buildBudget}
              style={{ '--attr-min': 10000, '--attr-max': 120000, '--control-value': buildBudget } as CSSProperties}
              onChange={(e) => setBuildBudget(Number(e.target.value))}
              className="studio-slider"
            />
          </div>

          <div className="sm:col-span-2">
            <div className="flex justify-between text-xs font-semibold">
              <label htmlFor={hitlId}>HITL-Prüfaufwand / Fall (Human Review)</label>
              <span className="font-mono text-[var(--accent)]">{hitlMinutes.toFixed(1)} Min</span>
            </div>
            <input
              id={hitlId}
              type="range"
              min={0}
              max={6}
              step={0.5}
              value={hitlMinutes}
              style={{ '--attr-min': 0, '--attr-max': 6, '--control-value': hitlMinutes } as CSSProperties}
              onChange={(e) => setHitlMinutes(Number(e.target.value))}
              className="studio-slider"
            />
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 flex flex-col justify-between gap-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
              <div className="flex items-center gap-1 text-xs text-[var(--text-muted)]">
                <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                Netto-Monatshebel
              </div>
              <div
                className={`mt-1 font-mono text-xl font-bold tabular-nums ${
                  netMonthlyBenefit >= 0
                    ? 'text-[var(--status-mastered)]'
                    : 'text-[var(--status-danger)]'
                }`}
              >
                {formatEuro(netMonthlyBenefit)}
              </div>
            </div>

            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
              <div className="flex items-center gap-1 text-xs text-[var(--text-muted)]">
                <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
                Payback-Dauer
              </div>
              <div className="mt-1 font-mono text-xl font-bold text-[var(--text-primary)] tabular-nums">
                {Number.isFinite(paybackMonths) ? `${paybackMonths.toFixed(1)} Mon.` : 'Nie'}
              </div>
            </div>

            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
              <div className="text-xs text-[var(--text-muted)]">Jahreswert (Netto)</div>
              <div className="mt-1 font-mono text-base font-semibold text-[var(--text-primary)] tabular-nums">
                {formatEuro(annualNetValue)}
              </div>
            </div>

            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
              <div className="text-xs text-[var(--text-muted)]">Vollkosten / realisierter Fall</div>
              <div className="mt-1 font-mono text-base font-semibold text-[var(--text-primary)] tabular-nums">
                {unitCostPerRun.toFixed(2)} €
              </div>
            </div>
          </div>

          <p className="text-xs text-[var(--text-muted)] tabular-nums">
            Basis: {Math.round(effectiveRuns).toLocaleString('de-DE')} realisierte Fälle ({Math.round(savedHoursMonth)} Std/Monat = {formatEuro(grossMonthlyValue)} Brutto) minus {formatEuro(totalMonthlyCost)} Kosten ({formatEuro(platformMonthly)} Plattform + {formatEuro(variableAiCost)} Tokens + {formatEuro(hitlMonthlyCost)} HITL-Prüfung).
          </p>

          <div className={`min-h-[2.75rem] flex items-center rounded-lg border px-3 py-2 text-xs font-semibold ${verdict.style}`}>
            {verdict.label}
          </div>
        </div>
      </div>
    </div>
  );
}

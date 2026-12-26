import { AlertTriangle, CheckCircle2, Users } from 'lucide-react';
import { useState } from 'react';

interface Intervention {
  id: string;
  title: string;
  cost: number;
  adoptionDelta: number;
  safetyDelta: number;
  shadowDelta: number;
  isTrap?: boolean;
  note: string;
}

const INTERVENTIONS: Intervention[] = [
  {
    id: 'safetyCharter',
    title: 'Psychologische Sicherheit & Rollen-Zusage',
    cost: 25,
    adoptionDelta: 24,
    safetyDelta: 35,
    shadowDelta: -18,
    note: 'Nimmt Angst vor Jobverlust („Aufgaben entlasten, nicht Stellen“) & fördert offenes Teilen von Fehlern.',
  },
  {
    id: 'peerChampions',
    title: '1 Peer-Champion je Team (3 Std./Woche freigestellt)',
    cost: 30,
    adoptionDelta: 28,
    safetyDelta: 18,
    shadowDelta: -20,
    note: 'Kollegen lernen am schnellsten von direkten Kollegen aus dem eigenen Alltag statt aus Folien.',
  },
  {
    id: 'safeSandbox',
    title: 'Freigegebene DSGVO-Sandbox statt Verbot',
    cost: 25,
    adoptionDelta: 20,
    safetyDelta: 14,
    shadowDelta: -36,
    note: 'Wer einen sicheren Werkzeugkasten bekommt, muss keine Kundendaten ins private Handy-Konto kopieren.',
  },
  {
    id: 'workflowHuddles',
    title: 'Wöchentliche „Zeig deinen Workflow“-Sprechstunde',
    cost: 20,
    adoptionDelta: 22,
    safetyDelta: 15,
    shadowDelta: -14,
    note: 'Lebendiger Erfahrungsaustausch an realen Fällen verankert neue Routinen nachhaltig.',
  },
  {
    id: 'topDownMandate',
    title: 'Falle: „Mindestens 3 KI-Nutzungen/Tag“ per KPI erzwingen',
    cost: 15,
    adoptionDelta: -10,
    safetyDelta: -34,
    shadowDelta: 22,
    isTrap: true,
    note: 'Druck erzeugt Pseudo-Prompts, Widerstände und Misstrauen — Adoption bricht nach Woche 4 ein.',
  },
  {
    id: 'totalBan',
    title: 'Falle: Alle KI-Websites sperren ohne Ersatz-Tool',
    cost: 10,
    adoptionDelta: -18,
    safetyDelta: -20,
    shadowDelta: 32,
    isTrap: true,
    note: 'Totalverbote treiben Mitarbeitende erst recht in inoffizielle Privat-Accounts auf dem Smartphone.',
  },
];

const BUDGET_MAX = 100;

export function AdoptionChangeSimLab() {
  const [selectedIds, setSelectedIds] = useState<string[]>(['safetyCharter', 'workflowHuddles']);

  const chosen = INTERVENTIONS.filter((i) => selectedIds.includes(i.id));
  const usedBudget = chosen.reduce((sum, i) => sum + i.cost, 0);

  const toggle = (item: Intervention) => {
    setSelectedIds((prev) => {
      if (prev.includes(item.id)) return prev.filter((x) => x !== item.id);
      if (usedBudget + item.cost > BUDGET_MAX) return prev;
      return [...prev, item.id];
    });
  };

  const clamp = (val: number, min: number, max: number) => Math.max(min, Math.min(max, val));

  const adoptionW12 = clamp(12 + chosen.reduce((s, i) => s + i.adoptionDelta, 0), 5, 96);
  const psychSafety = clamp(40 + chosen.reduce((s, i) => s + i.safetyDelta, 0), 5, 98);
  const shadowRisk = clamp(72 + chosen.reduce((s, i) => s + i.shadowDelta, 0), 6, 95);

  const hasTrap = chosen.some((c) => c.isTrap);

  // 5 points over Weeks 1, 3, 6, 9, 12 for SVG curve
  const curve = [
    10,
    Math.round(10 + (adoptionW12 - 10) * 0.28),
    Math.round(10 + (adoptionW12 - 10) * 0.56),
    Math.round(10 + (adoptionW12 - 10) * 0.82),
    adoptionW12,
  ];

  const svgPoints = curve
    .map((val, i) => {
      const x = 36 + i * 76;
      const y = 112 - (val / 100) * 90;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-medium text-[var(--text-primary)]">
            Change-Budget-Simulator: Investiere 100 Change-Punkte für nachhaltige Adoption (Woche 1–12)
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            Wähle bis zu 100 Punkte an Maßnahmen. Vorsicht vor zwei klassischen Management-Fallen!
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1 text-xs font-mono font-bold tabular-nums">
          <Users className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
          Budget: {usedBudget} / {BUDGET_MAX} Pkt.
        </span>
      </div>

      {/* Interventions Grid */}
      <div className="grid gap-2.5 md:grid-cols-2">
        {INTERVENTIONS.map((item) => {
          const active = selectedIds.includes(item.id);
          const disabled = !active && usedBudget + item.cost > BUDGET_MAX;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              disabled={disabled}
              onClick={() => toggle(item)}
              className={`rounded-xl border p-3 text-left transition-colors ${
                active
                  ? item.isTrap
                    ? 'border-[var(--status-danger)] bg-[var(--status-danger-soft)]'
                    : 'border-[var(--status-mastered)] bg-[var(--status-mastered-soft)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--accent)] disabled:opacity-45'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-primary)]">{item.title}</span>
                <span className="shrink-0 rounded bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--text-primary)] tabular-nums">
                  {item.cost} Pkt.
                </span>
              </div>
              <p className="mt-1 text-[11px] text-[var(--text-secondary)]">{item.note}</p>
            </button>
          );
        })}
      </div>

      {/* KPI & Adoption Curve */}
      <div className="grid gap-3 lg:grid-cols-12">
        <div className="grid gap-2.5 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-1">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
            <span className="text-[11px] text-[var(--text-muted)]">Regelmäßige Adoption (Woche 12)</span>
            <div
              className={`text-lg font-mono font-bold tabular-nums ${
                adoptionW12 >= 75 ? 'text-[var(--status-mastered)]' : 'text-[var(--status-review)]'
              }`}
            >
              {adoptionW12}%
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
            <span className="text-[11px] text-[var(--text-muted)]">Psychologische Sicherheit</span>
            <div
              className={`text-lg font-mono font-bold tabular-nums ${
                psychSafety >= 70 ? 'text-[var(--status-mastered)]' : 'text-[var(--status-danger)]'
              }`}
            >
              {psychSafety}%
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
            <span className="text-[11px] text-[var(--text-muted)]">Shadow-AI-Risiko</span>
            <div
              className={`text-lg font-mono font-bold tabular-nums ${
                shadowRisk <= 25 ? 'text-[var(--status-mastered)]' : 'text-[var(--status-danger)]'
              }`}
            >
              {shadowRisk}%
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 lg:col-span-7">
          <span className="block text-xs font-semibold text-[var(--text-primary)] mb-2">
            12-Wochen-Adoptionsverlauf im Unternehmen
          </span>
          <svg
            viewBox="0 0 380 135"
            className="w-full h-36"
            role="img"
            aria-label={`Adoptionsverlauf bis Woche 12 bei ${adoptionW12}%`}
          >
            <line x1="36" y1="22" x2="340" y2="22" stroke="var(--border-subtle)" strokeDasharray="3 3" />
            <line x1="36" y1="67" x2="340" y2="67" stroke="var(--border-subtle)" strokeDasharray="3 3" />
            <line x1="36" y1="112" x2="340" y2="112" stroke="var(--border-strong)" />
            <polyline
              fill="none"
              stroke={hasTrap ? 'var(--status-danger)' : 'var(--accent)'}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={svgPoints}
            />
            {curve.map((val, i) => {
              const x = 36 + i * 76;
              const y = 112 - (val / 100) * 90;
              const labels = ['W1', 'W3', 'W6', 'W9', 'W12'];
              return (
                <g key={labels[i]}>
                  <circle cx={x} cy={y} r="4.5" fill={hasTrap ? 'var(--status-danger)' : 'var(--accent)'} />
                  <text x={x} y={y - 9} textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="600">
                    {val}%
                  </text>
                  <text x={x} y="128" textAnchor="middle" fill="var(--text-muted)" fontSize="10">
                    {labels[i]}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Verdict */}
      <div
        className={`flex items-start gap-2 rounded-xl border p-3 text-xs ${
          !hasTrap && adoptionW12 >= 75 && shadowRisk <= 25
            ? 'border-[var(--status-mastered)] bg-[var(--status-mastered-soft)] text-[var(--status-mastered)]'
            : 'border-[var(--status-review)] bg-[var(--status-review-soft)] text-[var(--status-review)]'
        }`}
      >
        {!hasTrap && adoptionW12 >= 75 && shadowRisk <= 25 ? (
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
        ) : (
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
        )}
        <span>
          {hasTrap
            ? 'Kontroll-Zwang oder Komplettsperre eingebaut: Misstrauen steigt und Shadow-AI wandert auf Privatgeräte ab. Entferne die Falle!'
            : adoptionW12 >= 75 && shadowRisk <= 25
              ? 'Starkes Change-Paket! Psychologische Sicherheit + Peer-Champions + DSGVO-Sandbox heben echte Adoption über 75 % und drücken Shadow AI.'
              : 'Gute Basis, aber noch Potenzial bis 100 Pkt.: Kombiniere psychologische Sicherheit, Peer-Champions und eine freigegebene DSGVO-Sandbox.'}
        </span>
      </div>
    </div>
  );
}

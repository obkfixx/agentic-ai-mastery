import { Award, CheckCircle2, XCircle } from 'lucide-react';
import { useState, type CSSProperties } from 'react';

interface GateOption {
  id: string;
  label: string;
  isOptimal: boolean;
}

interface PhaseGate {
  phase: 'p1' | 'p2' | 'p3';
  title: string;
  options: GateOption[];
}

const PHASE_GATES: PhaseGate[] = [
  {
    phase: 'p1',
    title: 'Phase 1 (Tag 1–30): Fundament & Schutz',
    options: [
      {
        id: 'p1-opt',
        label: 'Ist-Baseline messen + Safe Sandbox + Betriebsrat/Legal früh einbinden + 1 engen Quick-Win starten',
        isOptimal: true,
      },
      {
        id: 'p1-trap1',
        label: 'Erst 6 Monate Strategie-Folien mit externer Beratung ohne Praxis-Test bauen',
        isOptimal: false,
      },
      {
        id: 'p1-trap2',
        label: 'Ohne Governance-Check direkt 5 autonome Agenten ans Produktiv-ERP anschließen',
        isOptimal: false,
      },
    ],
  },
  {
    phase: 'p2',
    title: 'Phase 2 (Tag 31–60): Pilot, Evals & Champions',
    options: [
      {
        id: 'p2-opt',
        label: 'Golden Dataset prüfen + HITL-Pilot mit Fehlerkosten-Tracking fahren + Peer-Champions aktivieren',
        isOptimal: true,
      },
      {
        id: 'p2-trap1',
        label: 'Nur „Anzahl gesendeter Prompts“ messen statt echte Durchlaufzeit & Qualität',
        isOptimal: false,
      },
      {
        id: 'p2-trap2',
        label: 'Schulung überspringen und bei Problemen externe Tool-Verbote verhängen',
        isOptimal: false,
      },
    ],
  },
  {
    phase: 'p3',
    title: 'Phase 3 (Tag 61–90): CFO-Nachweis & Skalierung',
    options: [
      {
        id: 'p3-opt',
        label: 'Harte Ersparnis gegen Tag-1-Baseline abrechnen + Hub-and-Spoke Governance für Welle 2 skalieren',
        isOptimal: true,
      },
      {
        id: 'p3-trap1',
        label: 'Pilot beenden und Projekt als „rein technisches IT-Ticket“ ohne Change-Team übergeben',
        isOptimal: false,
      },
      {
        id: 'p3-trap2',
        label: 'Budget blind verdoppeln, obwohl Unit-Economics pro Vorgang teurer sind als Handarbeit',
        isOptimal: false,
      },
    ],
  },
];

export function CapstonePortfolioLab() {
  const [corePct, setCorePct] = useState(50);
  const [adjacentPct, setAdjacentPct] = useState(20);
  const moonshotPct = Math.max(0, 100 - corePct - adjacentPct);

  const [gates, setGates] = useState<Record<'p1' | 'p2' | 'p3', string>>({
    p1: 'p1-opt',
    p2: 'p2-trap1',
    p3: 'p3-opt',
  });

  const handleCoreChange = (nextCore: number) => {
    setCorePct(nextCore);
    if (nextCore + adjacentPct > 100) {
      setAdjacentPct(100 - nextCore);
    }
  };

  const applyPreset = (c: number, a: number) => {
    setCorePct(c);
    setAdjacentPct(a);
  };

  const portfolioBalanced =
    corePct >= 65 && corePct <= 75 && adjacentPct >= 15 && adjacentPct <= 25 && moonshotPct >= 5 && moonshotPct <= 15;

  const p1Ok = gates.p1 === 'p1-opt';
  const p2Ok = gates.p2 === 'p2-opt';
  const p3Ok = gates.p3 === 'p3-opt';

  const cfoOk = portfolioBalanced && p1Ok && p3Ok;
  const worksCouncilOk = p1Ok && p2Ok;
  const ceoOk = adjacentPct >= 15 && moonshotPct >= 5 && p2Ok && p3Ok;

  const totalVotes = (cfoOk ? 1 : 0) + (worksCouncilOk ? 1 : 0) + (ceoOk ? 1 : 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-medium text-[var(--text-primary)]">
            Boardroom-Capstone: 70/20/10-Portfolio &amp; 90-Tage-Gates vor dem Vorstand verteidigen
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            Hole alle 3 Board-Freigaben (CFO, Betriebsrat &amp; CEO), indem du Budget-Mix und Phasen-Meilensteine stimmig kombinierst.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => applyPreset(20, 20)}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-[11px] font-medium hover:border-[var(--accent)]"
          >
            Preset: Hype-Falle
          </button>
          <button
            type="button"
            onClick={() => applyPreset(95, 5)}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-[11px] font-medium hover:border-[var(--accent)]"
          >
            Preset: Nur Kleinkram
          </button>
          <button
            type="button"
            onClick={() => applyPreset(70, 20)}
            className="rounded-lg border border-[var(--accent)] bg-[var(--accent-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent)]"
          >
            Preset: 70 / 20 / 10
          </button>
        </div>
      </div>

      {/* 70/20/10 Sliders + Stacked Bar */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 space-y-3">
        <div className="flex h-3.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
          <div
            className="bg-[var(--status-mastered)] motion-safe:transition-[flex-basis] duration-200"
            style={{ flexBasis: `${corePct}%` }}
          />
          <div
            className="bg-[var(--accent)] motion-safe:transition-[flex-basis] duration-200"
            style={{ flexBasis: `${adjacentPct}%` }}
          />
          <div
            className="bg-[var(--status-review)] motion-safe:transition-[flex-basis] duration-200"
            style={{ flexBasis: `${moonshotPct}%` }}
          />
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <label className="block space-y-1 text-xs">
            <div className="flex justify-between font-semibold gap-2">
              <span className="text-[var(--status-mastered)]">Core Quick-Wins (Ziel ~70%)</span>
              <span className="font-mono tabular-nums">{corePct}%</span>
            </div>
            <input
              type="range"
              min={10}
              max={95}
              step={5}
              value={corePct}
              style={{ '--attr-min': 10, '--attr-max': 95, '--control-value': corePct } as CSSProperties}
              onChange={(e) => handleCoreChange(Number(e.target.value))}
              className="studio-slider"
            />
          </label>

          <label className="block space-y-1 text-xs">
            <div className="flex justify-between font-semibold gap-2">
              <span className="text-[var(--accent)]">Agentic Plattform (Ziel ~20%)</span>
              <span className="font-mono tabular-nums">{adjacentPct}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100 - corePct}
              step={5}
              value={adjacentPct}
              style={{ '--attr-min': 0, '--attr-max': Math.max(1, 100 - corePct), '--control-value': adjacentPct } as CSSProperties}
              onChange={(e) => setAdjacentPct(Number(e.target.value))}
              className="studio-slider"
            />
          </label>

          <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2 text-xs flex flex-col justify-center">
            <div className="flex justify-between font-semibold gap-2">
              <span className="text-[var(--status-review)]">Moonshots / R&amp;D (Ziel ~10%)</span>
              <span className="font-mono tabular-nums">{moonshotPct}%</span>
            </div>
            <span className="text-[11px] text-[var(--text-muted)]">Rest zu 100 % Budget-Summe</span>
          </div>
        </div>
      </div>

      {/* 30/60/90 Day Gates */}
      <div className="grid gap-2.5 lg:grid-cols-3">
        {PHASE_GATES.map((gate) => (
          <div
            key={gate.phase}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 space-y-2"
          >
            <span className="block text-xs font-semibold text-[var(--text-primary)]">{gate.title}</span>
            <div className="space-y-1.5">
              {gate.options.map((opt) => {
                const selected = gates[gate.phase] === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setGates((p) => ({ ...p, [gate.phase]: opt.id }))}
                    className={`w-full rounded-lg border p-2 text-left text-[11px] font-semibold leading-snug transition-colors ${
                      selected
                        ? opt.isOptimal
                          ? 'border-[var(--status-mastered)] bg-[var(--status-mastered-soft)] text-[var(--status-mastered)]'
                          : 'border-[var(--status-danger)] bg-[var(--status-danger-soft)] text-[var(--status-danger)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Boardroom Stakeholder Votes */}
      <div className="grid gap-2.5 md:grid-cols-3">
        {[
          {
            role: 'CFO (ROI & Risiko)',
            ok: cfoOk,
            msg: cfoOk
              ? 'Freigabe: 60–80 % Core sichern Payback, Tag-1-Baseline macht Ersparnis belegbar.'
              : 'Veto: Zu wenig Quick-Win-Basis (>60 %) oder fehlende harte Baseline-Abrechnung.',
          },
          {
            role: 'Betriebsrat & Legal',
            ok: worksCouncilOk,
            msg: worksCouncilOk
              ? 'Freigabe: Frühe Einbindung, sichere Sandbox & verlässliches HITL-Eval überzeugen.'
              : 'Bedenken: Governance/Mitbestimmung zu spät oder fehlende Qualitätskontrolle im Pilot.',
          },
          {
            role: 'CEO & Transformation',
            ok: ceoOk,
            msg: ceoOk
              ? 'Freigabe: Skalierbares Plattform-Fundament plus Raum für Innovation über Tag 90 hinaus.'
              : 'Bremse: Zu wenig Plattform-Skalierung / R&D oder Übergabe versandet nach dem Pilot.',
          },
        ].map((vote) => (
          <div
            key={vote.role}
            className={`rounded-xl border p-3 text-xs ${
              vote.ok
                ? 'border-[var(--status-mastered)] bg-[var(--status-mastered-soft)] text-[var(--status-mastered)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
            }`}
          >
            <div className="flex items-center justify-between font-semibold">
              <span>{vote.role}</span>
              {vote.ok ? (
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <XCircle className="h-4 w-4 text-[var(--status-danger)]" aria-hidden="true" />
              )}
            </div>
            <p className="mt-1 text-[11px]">{vote.msg}</p>
          </div>
        ))}
      </div>

      {totalVotes === 3 && (
        <div className="flex items-start gap-2 rounded-xl border border-[var(--status-mastered)] bg-[var(--status-mastered-soft)] p-3 text-xs text-[var(--status-mastered)]">
          <Award className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            <strong>3/3 Boardroom-Freigaben erteilt!</strong> Dein 90-Tage-Transformationsplan verbindet kurzfristigen ROI (70 %) mit belastbarer Architektur (20 %) und echter Akzeptanz bei Belegschaft &amp; Mitbestimmung.
          </span>
        </div>
      )}
    </div>
  );
}

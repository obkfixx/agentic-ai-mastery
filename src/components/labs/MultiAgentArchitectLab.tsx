import { AlertTriangle, CheckCircle2, Layers, ShieldCheck } from 'lucide-react';
import { useMemo, useState } from 'react';

interface ArchBlock {
  id: string;
  label: string;
  kind: 'pattern' | 'guardrail' | 'antipattern';
  description: string;
  scoreDelta: number;
  costDelta: number;
  latencyDelta: number;
  warningText?: string;
}

interface EnterpriseCase {
  id: string;
  title: string;
  brief: string;
  optimalIds: string[];
  blocks: ArchBlock[];
}

const CASES: EnterpriseCase[] = [
  {
    id: 'rfp',
    title: 'Fall 1: Ausschreibungs- & Vertragsprüfung (400/Monat)',
    brief:
      'Verschiedene Vertragstypen (NDA, SaaS, Logistik) müssen fachlich auf Recht, DSGVO und Preisrisiko geprüft werden — schnell und mit Zitatbeleg.',
    optimalIds: ['routing', 'parallel', 'handoff-json', 'hitl'],
    blocks: [
      {
        id: 'routing',
        label: 'Routing-Weiche am Eingang',
        kind: 'pattern',
        description: 'Erkennt Vertragstyp und lädt nur das passende Klausel-Playbook.',
        scoreDelta: 25,
        costDelta: 10,
        latencyDelta: 12,
      },
      {
        id: 'parallel',
        label: 'Parallelization (Legal + DSGVO + Finanzen)',
        kind: 'pattern',
        description: 'Alle drei Fachprüfungen laufen gleichzeitig auf demselben Vertrag.',
        scoreDelta: 25,
        costDelta: 22,
        latencyDelta: 14,
      },
      {
        id: 'handoff-json',
        label: 'Kompakter JSON-Handoff',
        kind: 'guardrail',
        description: 'Übergibt nur Ampel, Klausel-Fundstelle und Seitenzahl statt langer Prosa.',
        scoreDelta: 25,
        costDelta: -8,
        latencyDelta: -5,
      },
      {
        id: 'hitl',
        label: 'HITL-Freigabe bei Rot-Risiken',
        kind: 'guardrail',
        description: 'Einkauf/Legal prüft markierte Abweichungen direkt am Zitat.',
        scoreDelta: 25,
        costDelta: 8,
        latencyDelta: 5,
      },
      {
        id: 'free-debate',
        label: 'Anti-Pattern: 5 plaudernde Bots ohne Rundenlimit',
        kind: 'antipattern',
        description: 'Alle Agenten diskutieren frei im Volltext hin und her.',
        scoreDelta: -32,
        costDelta: 55,
        latencyDelta: 65,
        warningText:
          'Anti-Pattern aktiv! Unbegrenzte Agenten-Debatten treiben Token-Kosten & Latenz hoch und lösen eine pⁿ-Fehlerkette aus.',
      },
    ],
  },
  {
    id: 'support',
    title: 'Fall 2: Enterprise Support-Triage & Kulanz (5.000/Monat)',
    brief:
      'Rechnungskopien, komplexe Störungen und Gutschriften laufen ins selbe Postfach. Einfache Fragen müssen billig bleiben.',
    optimalIds: ['routing', 'chaining', 'stop-rule', 'hitl'],
    blocks: [
      {
        id: 'routing',
        label: 'Routing (Einfach vs. Komplex)',
        kind: 'pattern',
        description: '80 % Standardfälle landen auf kleinem, schnellem Modell; 20 % im Spezialpfad.',
        scoreDelta: 30,
        costDelta: -15,
        latencyDelta: 10,
      },
      {
        id: 'chaining',
        label: 'Prompt Chaining + Code-Check',
        kind: 'pattern',
        description: 'Extraktion -> ERP-Stammdatencheck -> Antwortentwurf.',
        scoreDelta: 25,
        costDelta: 12,
        latencyDelta: 15,
      },
      {
        id: 'stop-rule',
        label: 'Stop-Rule & Least Privilege',
        kind: 'guardrail',
        description: 'Max. 3 Schritte; Gutschriften über 100 € technisch blockiert.',
        scoreDelta: 25,
        costDelta: 4,
        latencyDelta: 2,
      },
      {
        id: 'hitl',
        label: 'HOTL Stichprobe + HITL ab 100 €',
        kind: 'guardrail',
        description: 'Routine läuft automatisiert mit Audit-Log; hohe Beträge prüft Mensch.',
        scoreDelta: 20,
        costDelta: 6,
        latencyDelta: 4,
      },
      {
        id: 'full-orch',
        label: 'Anti-Pattern: Autonomer Orchestrator-Worker für jede FAQ',
        kind: 'antipattern',
        description: 'Auch für eine Adressänderung plant ein komplexer Manager mehrere Sub-Agenten.',
        scoreDelta: -28,
        costDelta: 45,
        latencyDelta: 48,
        warningText:
          'Anti-Pattern aktiv! Dynamische Orchestrator-Loops bei Standard-FAQs verschwenden Budget und erhöhen Wartezeit unnötig.',
      },
    ],
  },
  {
    id: 'research',
    title: 'Fall 3: Dynamisches Wettbewerbs- & Marktdossier (on-demand)',
    brief:
      'Je nach Zielunternehmen sind unterschiedliche Quellen (Presse, Produktdoku, Patente) nötig; der Qualitätsanspruch im Vorstand ist extrem hoch.',
    optimalIds: ['orch-worker', 'eval-opt', 'handoff-json', 'stop-rule'],
    blocks: [
      {
        id: 'orch-worker',
        label: 'Orchestrator-Worker (Dynamischer Plan)',
        kind: 'pattern',
        description: 'Zerlegt das Zielunternehmen dynamisch in passende Recherche-Aufträge.',
        scoreDelta: 30,
        costDelta: 28,
        latencyDelta: 25,
      },
      {
        id: 'eval-opt',
        label: 'Evaluator-Optimizer (max. 2 Runden)',
        kind: 'pattern',
        description: 'Kritiker prüft Quellenbelege und fordert maximal 2 gezielte Nachbesserungen.',
        scoreDelta: 25,
        costDelta: 18,
        latencyDelta: 20,
      },
      {
        id: 'handoff-json',
        label: 'Quellen-Schema & Zitat-Handoff',
        kind: 'guardrail',
        description: 'Jede Kennzahl verlangt Link und Abrufdatum.',
        scoreDelta: 25,
        costDelta: 5,
        latencyDelta: 4,
      },
      {
        id: 'stop-rule',
        label: 'Circuit Breaker & Budget-Deckel',
        kind: 'guardrail',
        description: 'Stoppt Recherche sauber bei 0,80 € oder 45 Sekunden.',
        scoreDelta: 20,
        costDelta: 2,
        latencyDelta: 2,
      },
      {
        id: 'god-prompt',
        label: 'Anti-Pattern: Ein unstrukturierter Gott-Prompt ohne Quellen-Check',
        kind: 'antipattern',
        description: 'Alles wird in einem Durchlauf aus dem Gedächtnis heruntergeschrieben.',
        scoreDelta: -35,
        costDelta: -10,
        latencyDelta: -5,
        warningText:
          'Anti-Pattern aktiv! Ohne dynamische Tool-Zerlegung und Quellen-Prüfung drohen Vorstands-Halluzinationen.',
      },
    ],
  },
];

export function MultiAgentArchitectLab() {
  const [selectedCaseId, setSelectedCaseId] = useState(CASES[0].id);
  const [selectedByCase, setSelectedByCase] = useState<Record<string, string[]>>({
    rfp: ['routing'],
    support: ['routing'],
    research: ['orch-worker'],
  });

  const activeCase = CASES.find((c) => c.id === selectedCaseId) ?? CASES[0];
  const selectedIds = selectedByCase[activeCase.id] ?? [];

  const toggleBlock = (blockId: string) => {
    setSelectedByCase((prev) => {
      const cur = prev[activeCase.id] ?? [];
      const next = cur.includes(blockId)
        ? cur.filter((id) => id !== blockId)
        : [...cur, blockId];
      return { ...prev, [activeCase.id]: next };
    });
  };

  const metrics = useMemo(() => {
    const activeBlocks = activeCase.blocks.filter((b) => selectedIds.includes(b.id));
    const rawScore = activeBlocks.reduce((acc, b) => acc + b.scoreDelta, 0);
    const archScore = Math.max(0, Math.min(100, rawScore));
    const costIndex = Math.max(10, Math.min(100, 20 + activeBlocks.reduce((a, b) => a + b.costDelta, 0)));
    const latencyIndex = Math.max(
      10,
      Math.min(100, 20 + activeBlocks.reduce((a, b) => a + b.latencyDelta, 0))
    );
    const warnings = activeBlocks.filter((b) => b.kind === 'antipattern');
    const missingOptimal = activeCase.optimalIds.filter((id) => !selectedIds.includes(id));
    return { archScore, costIndex, latencyIndex, warnings, missingOptimal };
  }, [activeCase, selectedIds]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {CASES.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={c.id === activeCase.id}
            onClick={() => setSelectedCaseId(c.id)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              c.id === activeCase.id
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
            }`}
          >
            {c.title}
          </button>
        ))}
      </div>

      <p className="text-sm text-[var(--text-secondary)]">{activeCase.brief}</p>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Blocks selector */}
        <div className="lg:col-span-2 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
            <span>Bausteine anklicken (Patterns, Guardrails &amp; Fallen)</span>
            <button
              type="button"
              onClick={() =>
                setSelectedByCase((prev) => ({ ...prev, [activeCase.id]: activeCase.optimalIds }))
              }
              className="font-sans normal-case text-[var(--accent)] hover:underline"
            >
              Muster-Architektur laden
            </button>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {activeCase.blocks.map((block) => {
              const active = selectedIds.includes(block.id);
              const isAnti = block.kind === 'antipattern';
              return (
                <button
                  key={block.id}
                  type="button"
                  onClick={() => toggleBlock(block.id)}
                  aria-pressed={active}
                  className={`text-left rounded-xl border p-3 transition-colors ${
                    active
                      ? isAnti
                        ? 'border-[var(--status-danger)] bg-[var(--status-danger-soft)]'
                        : 'border-[var(--accent)] bg-[var(--accent-soft)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--text-primary)]">
                      {block.label}
                    </span>
                    <span className="shrink-0 text-[11px] font-mono text-[var(--text-muted)]">
                      {block.kind === 'pattern'
                        ? 'Pattern'
                        : block.kind === 'guardrail'
                          ? 'Guardrail'
                          : 'Falle'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">{block.description}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live telemetry */}
        <div className="min-h-[18rem] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 space-y-3.5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
            <Layers className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            Live-Architektur-Bewertung
          </div>

          <div className="space-y-2.5">
            <div>
              <div className="flex justify-between text-xs font-semibold gap-2">
                <span>Architektur-Score</span>
                <span className="font-mono text-[var(--accent)] tabular-nums">{metrics.archScore}/100</span>
              </div>
              <div className="mt-1 h-2.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                <div
                  className="h-full w-full origin-left rounded-full motion-safe:transition-[transform,background-color] duration-200"
                  style={{
                    transform: `scaleX(${metrics.archScore / 100})`,
                    backgroundColor:
                      metrics.archScore >= 80
                        ? 'var(--status-mastered)'
                        : metrics.archScore >= 50
                          ? 'var(--status-review)'
                          : 'var(--status-danger)',
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs gap-2">
                <span className="text-[var(--text-secondary)]">Kosten-Index</span>
                <span className="font-mono font-semibold tabular-nums">{metrics.costIndex} / 100</span>
              </div>
              <div className="mt-1 h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                <div
                  className="h-full w-full origin-left rounded-full bg-[var(--status-review)] motion-safe:transition-transform duration-200"
                  style={{ transform: `scaleX(${metrics.costIndex / 100})` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs gap-2">
                <span className="text-[var(--text-secondary)]">Latenz-Index</span>
                <span className="font-mono font-semibold tabular-nums">{metrics.latencyIndex} / 100</span>
              </div>
              <div className="mt-1 h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                <div
                  className="h-full w-full origin-left rounded-full bg-[var(--status-open)] motion-safe:transition-transform duration-200"
                  style={{ transform: `scaleX(${metrics.latencyIndex / 100})` }}
                />
              </div>
            </div>
          </div>

          {metrics.warnings.length > 0 && (
            <div className="space-y-1.5">
              {metrics.warnings.map((w) => (
                <div
                  key={w.id}
                  className="flex items-start gap-2 rounded-lg border border-[var(--status-danger)] bg-[var(--status-danger-soft)] p-2.5 text-xs text-[var(--status-danger)]"
                >
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{w.warningText}</span>
                </div>
              ))}
            </div>
          )}

          {metrics.warnings.length === 0 && metrics.archScore >= 85 && (
            <div className="flex items-start gap-2 rounded-lg border border-[var(--status-mastered)] bg-[var(--status-mastered-soft)] p-2.5 text-xs text-[var(--status-mastered)]">
              <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>Schlanke, produktionsreife Zielarchitektur ohne unnötigen Agenten-Overhead!</span>
            </div>
          )}

          {metrics.warnings.length === 0 && metrics.missingOptimal.length > 0 && (
            <div className="flex items-start gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-xs text-[var(--text-secondary)]">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-[var(--accent)]" aria-hidden="true" />
              <span>
                Tipp: Prüfe noch {metrics.missingOptimal.length} fehlende Schutz-/Pattern-Bausteine für volle Punktzahl.
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

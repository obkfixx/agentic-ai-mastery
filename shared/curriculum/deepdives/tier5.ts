import type { ModuleDeepDive } from '../../types.js';

export const TIER_5_DEEP_DIVES: ModuleDeepDive[] = [
  {
    moduleId: 'T1',
    architectureSummary:
      'Nachhaltige KI-Adoption scheitert selten am Modell, sondern am fehlenden Zusammenspiel aus psychologischer Sicherheit, Peer-Champions (mindestens 1 pro 20 Personen) und echten Prozess-Metriken. Aus der Human-Factors-Forschung (Parasuraman & Manzey) folgt zudem eine zentrale Telemetrie-Regel: Nicht nur zu niedrige Nutzung ist kritisch — auch eine auffällig hohe „blinde Akzeptanzrate“ (≥ 90 %) oder null gemeldete Fehler trotz intensiver Nutzung deuten auf gefährlichen Automation Bias statt gesunder Qualitätskultur hin.',
    primarySources: [
      {
        id: 't1-parasuraman-manzey',
        title: 'Complacency and Bias in Human Use of Automation: An Attentional Integration',
        authorsOrOrg: 'Raja Parasuraman & Dietrich H. Manzey (Human Factors)',
        year: '2010',
        kind: 'paper',
        url: 'https://pubmed.ncbi.nlm.nih.gov/21077562/',
        relevance:
          'Standardreferenz für Automations-Nachlässigkeit (Complacency) und Automation Bias bei menschlicher Überwachung zuverlässig wirkender Systeme.',
        keyTakeaway:
          'Wo Menschen blind übernehmen statt kritisch zu prüfen, kippen Sicherheitsnetze — aktive Fehlerkultur und Stichproben-Design sind unverzichtbar.',
      },
      {
        id: 't1-nist-ai-rmf',
        title: 'Artificial Intelligence Risk Management Framework (AI RMF 1.0)',
        authorsOrOrg: 'National Institute of Standards and Technology (NIST)',
        year: '2023',
        kind: 'standard',
        url: 'https://airc.nist.gov/airmf-resources/airmf/0-ai-rmf-1-0/',
        relevance:
          'Verankert organisatorische Rollen, Feedback-Kanäle, psychologische Sicherheit und laufendes Monitoring als Teil des Govern- und Manage-Zyklus.',
        keyTakeaway:
          'Technische Kontrollen wirken nur im Zusammenspiel mit geschulten Menschen, klaren Eskalationswegen und gelebter Rückmeldekultur.',
      },
      {
        id: 't1-eu-ai-act-literacy',
        title: 'Verordnung (EU) 2024/1689 — EU AI Act (Art. 4 KI-Kompetenz)',
        authorsOrOrg: 'Europäisches Parlament & Rat der EU',
        year: '2024',
        kind: 'standard',
        url: 'https://eur-lex.europa.eu/eli/reg/2024/1689/oj/eng',
        relevance:
          'Macht systematische Befähigung der Mitarbeitenden (AI Literacy) seit Februar 2025 zur verbindlichen Organisationspflicht.',
        keyTakeaway:
          'Rollenbezogene Enablement- und Champion-Programme erfüllen Business-Adoption und rechtliche Kompetenzpflicht zugleich.',
      },
    ],
    codeExamples: [
      {
        id: 't1-py',
        title: 'Adoption-Health- & Automation-Bias-Monitor (Python)',
        language: 'python',
        filename: 'adoption_health_monitor.py',
        summary:
          'Bewertet wöchentliche Prozessnutzung, Champion-Abdeckung (≥ 1:20) und psychologische Sicherheit anhand gemeldeter Fehler inkl. Automation-Bias-Warnung (nur stdlib).',
        concepts: ['Adoption-Metriken', 'Peer-Champions', 'Automation Bias', 'Change Management'],
        code: `"""Adoption-Health-Monitor für 30/60/90-Tage-KI-Rollouts (stdlib only).

Erkennt sowohl stille Verweigerung als auch gefährlichen Automation Bias.
"""

from dataclasses import dataclass
import json
import math


@dataclass(frozen=True)
class TeamMetrics:
    name: str
    headcount: int
    weekly_active_users: int
    champions: int
    reported_issues: int
    blind_accept_rate: float


def evaluate_team(t: TeamMetrics) -> dict[str, object]:
    adoption_rate = round((t.weekly_active_users / t.headcount) * 100.0, 1) if t.headcount > 0 else 0.0
    required_champions = math.ceil(t.headcount / 20) if t.headcount > 0 else 0
    champion_ok = t.champions >= required_champions

    # Parasuraman & Manzey: fehlende Fehler-Meldungen oder >=90% Blindannahme signalisieren Bias
    bias_warning = t.blind_accept_rate >= 0.9 or (t.reported_issues == 0 and adoption_rate >= 50.0)

    if adoption_rate < 30.0 or (not champion_ok and adoption_rate < 50.0):
        status = "critical"
    elif adoption_rate >= 65.0 and champion_ok and not bias_warning:
        status = "healthy"
    else:
        status = "at_risk"

    return {
        "team": t.name,
        "adoption_rate": adoption_rate,
        "champion_ratio_ok": champion_ok,
        "automation_bias_warning": bias_warning,
        "status": status,
    }


def main() -> None:
    teams = [
        TeamMetrics("Kundenservice", 54, 41, 3, 18, 0.72),
        TeamMetrics("Vertriebsinnendienst", 80, 15, 1, 2, 0.65),
        TeamMetrics("Einkauf", 35, 25, 2, 0, 0.94),
    ]
    results = [evaluate_team(t) for t in teams]
    avg = round(sum(float(r["adoption_rate"]) for r in results) / len(results), 1)
    print(json.dumps({"avg_adoption_rate": avg, "teams": results}, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
`,
        expectedOutput: `{
  "avg_adoption_rate": 55.4,
  "teams": [
    {
      "team": "Kundenservice",
      "adoption_rate": 75.9,
      "champion_ratio_ok": true,
      "automation_bias_warning": false,
      "status": "healthy"
    },
    {
      "team": "Vertriebsinnendienst",
      "adoption_rate": 18.8,
      "champion_ratio_ok": false,
      "automation_bias_warning": false,
      "status": "critical"
    },
    {
      "team": "Einkauf",
      "adoption_rate": 71.4,
      "champion_ratio_ok": true,
      "automation_bias_warning": true,
      "status": "at_risk"
    }
  ]
}`,
      },
      {
        id: 't1-ts',
        title: '90-Tage-Rollout-Steuerung mit Interventions-Empfehlungen (TypeScript)',
        language: 'typescript',
        filename: 'adoptionHealthMonitor.ts',
        summary:
          'Ordnet Abteilungen automatisch in `healthy`, `at_risk` oder `critical` ein und leitet die passende Change-Maßnahme für Tag 30/60/90 ab (ohne externe Pakete).',
        concepts: ['Psychologische Sicherheit', 'Champion-Netzwerk', 'Intervention', 'KPI-Steuerung'],
        code: `// Rollout-Gesundheit & gezielte Change-Intervention (reines Node 22 / TypeScript)

interface TeamSnapshot {
  name: string;
  headcount: number;
  weeklyActiveUsers: number;
  champions: number;
  reportedIssues: number;
  blindAcceptRate: number;
}

type HealthStatus = 'healthy' | 'at_risk' | 'critical';

function diagnoseTeam(team: TeamSnapshot): {
  status: HealthStatus;
  adoptionRate: number;
  intervention: string;
} {
  const adoptionRate = team.headcount > 0 ? Number(((team.weeklyActiveUsers / team.headcount) * 100).toFixed(1)) : 0;
  const championOk = team.champions >= Math.ceil(team.headcount / 20);
  const biasWarning = team.blindAcceptRate >= 0.9 || (team.reportedIssues === 0 && adoptionRate >= 50);

  if (adoptionRate < 30 || (!championOk && adoptionRate < 50)) {
    return { status: 'critical', adoptionRate, intervention: 'Zuhör-Interviews + Champions mit 3h/Woche einsetzen' };
  }
  if (biasWarning) {
    return { status: 'at_risk', adoptionRate, intervention: 'Stichproben-Audits & Fehler-Meldebutton bewerben' };
  }
  if (adoptionRate >= 65 && championOk) {
    return { status: 'healthy', adoptionRate, intervention: 'Erfolgsmuster dokumentieren & als Vorbild teilen' };
  }
  return { status: 'at_risk', adoptionRate, intervention: 'Wöchentliche 20-Min-Sprechstunde ausweiten' };
}

const snapshots: TeamSnapshot[] = [
  { name: 'Service', headcount: 40, weeklyActiveUsers: 30, champions: 2, reportedIssues: 11, blindAcceptRate: 0.74 },
  { name: 'Finance', headcount: 25, weeklyActiveUsers: 6, champions: 0, reportedIssues: 0, blindAcceptRate: 0.5 },
  { name: 'Ops', headcount: 30, weeklyActiveUsers: 24, champions: 2, reportedIssues: 0, blindAcceptRate: 0.92 },
];

for (const snap of snapshots) {
  const d = diagnoseTeam(snap);
  console.log(\`\${snap.name}: \${d.status} (\${d.adoptionRate}%) -> \${d.intervention}\`);
}
`,
        expectedOutput: `Service: healthy (75%) -> Erfolgsmuster dokumentieren & als Vorbild teilen
Finance: critical (24%) -> Zuhör-Interviews + Champions mit 3h/Woche einsetzen
Ops: at_risk (80%) -> Stichproben-Audits & Fehler-Meldebutton bewerben`,
      },
    ],
    sandbox: {
      title: 'Adoption-Health & Automation-Bias-Prüfung',
      description:
        'Implementiere `computeAdoptionHealth(teams)`. Bewerte jedes Team anhand der wöchentlichen Adoptionsrate, der Champion-Quote (`>= Math.ceil(headcount / 20)`), und erkenne Automation Bias (`blindAcceptRate >= 0.9` oder `0` gemeldete Fehler ab 50 % Adoption).',
      starterCode: `/**
 * Berechnet den Adoptions-Zustand mehrerer Teams im 90-Tage-Rollout.
 *
 * Pro Team:
 * - adoptionRate = headcount > 0 ? Number(((weeklyActiveUsers / headcount) * 100).toFixed(1)) : 0
 * - championRatioOk = champions >= Math.ceil(headcount / 20)
 * - automationBiasWarning = blindAcceptRate >= 0.9 || (reportedIssues === 0 && adoptionRate >= 50)
 * - status:
 *   - 'critical' wenn adoptionRate < 30 || (!championRatioOk && adoptionRate < 50)
 *   - 'healthy'  wenn adoptionRate >= 65 && championRatioOk && !automationBiasWarning
 *   - 'at_risk'  sonst
 *
 * @returns {{ results: Array<{ name: string, adoptionRate: number, championRatioOk: boolean, status: string, automationBiasWarning: boolean }>, avgAdoptionRate: number, criticalTeams: string[] }}
 */
function computeAdoptionHealth(teams) {
  // TODO: Team-Kennzahlen, Bias-Warnung, Status, Durchschnitt und criticalTeams berechnen
  return {
    results: [],
    avgAdoptionRate: 0,
    criticalTeams: [],
  };
}`,
      solutionCode: `function computeAdoptionHealth(teams) {
  const results = teams.map((t) => {
    const adoptionRate =
      t.headcount > 0 ? Number(((t.weeklyActiveUsers / t.headcount) * 100).toFixed(1)) : 0;
    const requiredChampions = t.headcount > 0 ? Math.ceil(t.headcount / 20) : 0;
    const championRatioOk = t.champions >= requiredChampions;
    const automationBiasWarning =
      t.blindAcceptRate >= 0.9 || (t.reportedIssues === 0 && adoptionRate >= 50);

    let status = 'at_risk';
    if (adoptionRate < 30 || (!championRatioOk && adoptionRate < 50)) {
      status = 'critical';
    } else if (adoptionRate >= 65 && championRatioOk && !automationBiasWarning) {
      status = 'healthy';
    }

    return {
      name: t.name,
      adoptionRate,
      championRatioOk,
      status,
      automationBiasWarning,
    };
  });

  const avgAdoptionRate =
    results.length > 0
      ? Number((results.reduce((sum, r) => sum + r.adoptionRate, 0) / results.length).toFixed(1))
      : 0;
  const criticalTeams = results.filter((r) => r.status === 'critical').map((r) => r.name);

  return { results, avgAdoptionRate, criticalTeams };
}`,
      testCases: [
        {
          name: 'Gesundes Team mit Champion-Quote 1:18 und Feedback-Kultur',
          assertionCode: `const out = computeAdoptionHealth([
  { name: 'Service', headcount: 54, weeklyActiveUsers: 41, champions: 3, reportedIssues: 12, blindAcceptRate: 0.72 },
]);
const t = out.results[0];
if (t.status !== 'healthy' || t.championRatioOk !== true || t.automationBiasWarning !== false || t.adoptionRate !== 75.9) {
  throw new Error('Erwartet healthy/75.9/championOk=true/bias=false: ' + JSON.stringify(t));
}`,
          hint: '54 / 20 aufgerundet ergibt 3 benötigte Peer-Champions.',
        },
        {
          name: 'Niedrige Adoption oder fehlende Champions liefern criticalTeams',
          assertionCode: `const out = computeAdoptionHealth([
  { name: 'Vertrieb', headcount: 60, weeklyActiveUsers: 12, champions: 3, reportedIssues: 1, blindAcceptRate: 0.6 },
  { name: 'Logistik', headcount: 40, weeklyActiveUsers: 18, champions: 1, reportedIssues: 4, blindAcceptRate: 0.6 },
]);
if (out.criticalTeams.length !== 2 || !out.criticalTeams.includes('Vertrieb') || !out.criticalTeams.includes('Logistik')) {
  throw new Error('Beide Teams müssen als critical erkannt werden: ' + JSON.stringify(out));
}`,
          hint: 'Prüfe `adoptionRate < 30 || (!championRatioOk && adoptionRate < 50)`.',
        },
        {
          name: 'Hohe Blindannahme oder 0 gemeldete Fehler triggern Automation Bias',
          assertionCode: `const out = computeAdoptionHealth([
  { name: 'Einkauf', headcount: 20, weeklyActiveUsers: 16, champions: 1, reportedIssues: 5, blindAcceptRate: 0.91 },
  { name: 'Recht', headcount: 20, weeklyActiveUsers: 15, champions: 1, reportedIssues: 0, blindAcceptRate: 0.7 },
]);
if (!out.results[0].automationBiasWarning || out.results[0].status !== 'at_risk' || !out.results[1].automationBiasWarning || out.results[1].status !== 'at_risk') {
  throw new Error('Automation-Bias-Warnung muss Status von healthy auf at_risk senken: ' + JSON.stringify(out.results));
}`,
          hint: 'Ein Team darf nur dann `healthy` sein, wenn `!automationBiasWarning`.',
        },
      ],
    },
  },
  {
    moduleId: 'T2',
    architectureSummary:
      'Ein Hub-and-Spoke Center of Excellence (CoE) löst das Dilemma zwischen Elfenbeinturm-Bottleneck und ungesteuertem „Wild West“: Der schlanke zentrale Hub stellt wiederverwendbare Plattform-Verantwortlichkeiten bereit (Enterprise-LLM-Gateway, MCP-Standards & Observability via OpenTelemetry MCP-Semconv, Eval-Suite, FinOps und Governance-Blueprints), während die dezentralen Spokes Fachprozesse und Business-KPIs verantworten. Standardisierte 48-Stunden-Fast-Tracks geben risikoarme Spoke-Vorhaben sofort frei; knappe Hub-Kapazität fließt strikt nach Value-pro-Aufwandstag.',
    primarySources: [
      {
        id: 't2-nist-rmf',
        title: 'NIST AI Risk Management Framework (AI RMF)',
        authorsOrOrg: 'National Institute of Standards and Technology (NIST)',
        year: '2023',
        kind: 'standard',
        url: 'https://www.nist.gov/itl/ai-risk-management-framework',
        relevance:
          'Liefert das organisatorische Rollen- und Governance-Fundament für wiederkehrende Intake-Gates und Verantwortlichkeitsgrenzen im CoE.',
        keyTakeaway:
          'Klare Aufgabenverteilung zwischen zentralem Govern-/Plattform-Team und dezentralen Fachbereichen beschleunigt sichere Skalierung.',
      },
      {
        id: 't2-ref-arch-2026',
        title: 'A Reference Architecture for Integrating Agentic AI into Enterprise Software',
        authorsOrOrg: 'Mingqin Yu, Fethi Rabhi, Liming Zhu & Qinghua Lu (arXiv:2610.14818)',
        year: '2026',
        kind: 'paper',
        url: 'https://arxiv.org/pdf/2610.14818',
        relevance:
          'Strukturiert Enterprise-Agenten-Integration in zehn sauber getrennte Verantwortlichkeiten mit expliziten Boundary-Invarianten und Variationspunkten.',
        keyTakeaway:
          'Plattform-Verantwortlichkeiten (Gateway, Identity, Policy, Evaluation) lassen sich zentral standardisieren, während Fachprozesse austauschbar in den Spokes bleiben.',
      },
      {
        id: 't2-otel-mcp',
        title: 'OpenTelemetry Semantic Conventions for MCP',
        authorsOrOrg: 'OpenTelemetry',
        year: '2025',
        kind: 'docs',
        url: 'https://opentelemetry.io/docs/specs/semconv/gen-ai/mcp/',
        relevance:
          'Standardisiert Telemetrie-Attribute für unternehmensweit genutzte MCP-Server und -Clients im zentralen Plattform-Hub.',
        keyTakeaway:
          'Einheitliches MCP-Tracing im Hub schafft FinOps-Transparenz und Sicherheitsaudits über sämtliche Spokes hinweg ohne Zusatzaufwand je Fachbereich.',
      },
    ],
    codeExamples: [
      {
        id: 't2-py',
        title: 'CoE-Intake-Router & Value-per-Day-Allokator (Python)',
        language: 'python',
        filename: 'coe_intake_router.py',
        summary:
          'Lenkt risikoarme Spoke-Self-Service-Fälle ins Fast-Track, Hochrisiko-Fälle ins Governance-Board und verteilt knappe Hub-Kapazität nach Value-Score pro Tag (nur stdlib).',
        concepts: ['Hub-and-Spoke CoE', 'Fast-Track Intake', 'FinOps-Priorisierung', 'Governance-Board'],
        code: `"""48h-Intake-Router und Kapazitätsplaner für ein Hub-and-Spoke AI CoE (stdlib only)."""

from dataclasses import dataclass
import json


@dataclass(frozen=True)
class IntakeRequest:
    req_id: str
    owner: str  # "hub" oder "spoke"
    risk_level: str  # "low" | "medium" | "high"
    hub_effort_days: int
    value_score: int


def allocate_coe(requests: list[IntakeRequest], hub_capacity_days: int) -> dict[str, object]:
    fast_track: list[str] = []
    escalated_board: list[str] = []
    hub_candidates: list[IntakeRequest] = []

    for r in requests:
        if r.risk_level == "high":
            escalated_board.append(r.req_id)
        elif r.owner == "spoke" and r.risk_level == "low":
            # Spoke darf selbst bauen, solange zentrale Hub-Guardrails grün sind
            fast_track.append(r.req_id)
        else:
            hub_candidates.append(r)

    # Greedy-Priorisierung nach Value pro Aufwandstag (Anti-Elfenbeinturm)
    hub_candidates.sort(
        key=lambda r: (-(r.value_score / max(1, r.hub_effort_days)), -r.value_score, r.req_id)
    )

    assigned: list[str] = []
    deferred: list[str] = []
    used_days = 0

    for c in hub_candidates:
        if used_days + c.hub_effort_days <= hub_capacity_days:
            assigned.append(c.req_id)
            used_days += c.hub_effort_days
        else:
            deferred.append(c.req_id)

    return {
        "fast_track": fast_track,
        "assigned_to_hub": assigned,
        "escalated_board": escalated_board,
        "deferred": deferred,
        "used_capacity": used_days,
    }


def main() -> None:
    reqs = [
        IntakeRequest("HR-CV-SCORE", "spoke", "high", 15, 95),
        IntakeRequest("SALES-FAQ", "spoke", "low", 0, 40),
        IntakeRequest("MCP-ERP", "hub", "medium", 8, 80),
        IntakeRequest("EVAL-SUITE", "hub", "low", 5, 70),
        IntakeRequest("OPS-TRIAGE", "spoke", "medium", 6, 48),
    ]
    print(json.dumps(allocate_coe(reqs, hub_capacity_days=14), ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
`,
        expectedOutput: `{
  "fast_track": [
    "SALES-FAQ"
  ],
  "assigned_to_hub": [
    "EVAL-SUITE",
    "MCP-ERP"
  ],
  "escalated_board": [
    "HR-CV-SCORE"
  ],
  "deferred": [
    "OPS-TRIAGE"
  ],
  "used_capacity": 13
}`,
      },
      {
        id: 't2-ts',
        title: '3-Stufen-Enablement & Art.-4-Readiness-Check (TypeScript)',
        language: 'typescript',
        filename: 'coeIntakeRouter.ts',
        summary:
          'Trackt den Fortschritt aller drei Enablement-Stufen (Basis/Alle, Practitioner/PMs, Deep Builders) inklusive Quote für die verbindliche KI-Kompetenzpflicht (ohne externe Pakete).',
        concepts: ['3-Stufen-Enablement', 'Art. 4 AI Literacy', 'CoE-Governance', 'Skalierung'],
        code: `// 3-Stufen-Enablement-Tracker für ein Hub-and-Spoke-CoE (reines Node 22 / TypeScript)

interface EnablementCohort {
  stage: 'Stufe 1: Alle MA (AI Literacy)' | 'Stufe 2: PMs & Champions' | 'Stufe 3: Tech & Governance';
  targetCount: number;
  completedCount: number;
  minQuotaPct: number;
}

const cohorts: EnablementCohort[] = [
  { stage: 'Stufe 1: Alle MA (AI Literacy)', targetCount: 1400, completedCount: 1218, minQuotaPct: 85 },
  { stage: 'Stufe 2: PMs & Champions', targetCount: 120, completedCount: 96, minQuotaPct: 75 },
  { stage: 'Stufe 3: Tech & Governance', targetCount: 25, completedCount: 17, minQuotaPct: 80 },
];

for (const c of cohorts) {
  const pct = Number(((c.completedCount / c.targetCount) * 100).toFixed(1));
  const status = pct >= c.minQuotaPct ? 'GRUEN' : 'AUFHOLBEDARF';
  console.log(\`[\${status}] \${c.stage}: \${pct}% (Ziel >=\${c.minQuotaPct}%)\`);
}
`,
        expectedOutput: `[GRUEN] Stufe 1: Alle MA (AI Literacy): 87% (Ziel >=85%)
[GRUEN] Stufe 2: PMs & Champions: 80% (Ziel >=75%)
[AUFHOLBEDARF] Stufe 3: Tech & Governance: 68% (Ziel >=80%)`,
      },
    ],
    sandbox: {
      title: 'Hub-and-Spoke CoE-Allokator bauen',
      description:
        'Implementiere `planCoeAllocation(requests, hubCapacity)`. Leite `high`-Risiko ins Governance-Board, risikoarme `spoke`-Vorhaben ins `fastTrack` und priorisiere alle übrigen Hub-Kandidaten nach `valueScore / Math.max(1, hubEffortDays)` innerhalb der `hubCapacity`.',
      starterCode: `/**
 * Verteilt CoE-Intake-Anfragen auf Fast-Track, Hub, Governance-Board oder Backlog.
 *
 * Regeln:
 * 1. riskLevel === 'high' -> escalatedBoard
 * 2. owner === 'spoke' && riskLevel === 'low' -> fastTrack (verbraucht KEINE Hub-Kapazität)
 * 3. Alle übrigen Anfragen sortieren nach:
 *    - absteigend valueScore / Math.max(1, hubEffortDays)
 *    - Tie-Breaker: höherer valueScore, dann lexikografisch nach id
 * 4. Greedy in assignedToHub einplanen, solange usedCapacity + req.hubEffortDays <= hubCapacity; Rest -> deferred
 *
 * @returns {{ fastTrack: string[], assignedToHub: string[], escalatedBoard: string[], deferred: string[], usedCapacity: number }}
 */
function planCoeAllocation(requests, hubCapacity) {
  const fastTrack = [];
  const assignedToHub = [];
  const escalatedBoard = [];
  const deferred = [];
  let usedCapacity = 0;

  // TODO: Klassifikation, Priorisierung und Greedy-Kapazitätsallokation umsetzen
  return { fastTrack, assignedToHub, escalatedBoard, deferred, usedCapacity };
}`,
      solutionCode: `function planCoeAllocation(requests, hubCapacity) {
  const fastTrack = [];
  const assignedToHub = [];
  const escalatedBoard = [];
  const deferred = [];
  const candidates = [];

  for (const req of requests) {
    if (req.riskLevel === 'high') {
      escalatedBoard.push(req.id);
    } else if (req.owner === 'spoke' && req.riskLevel === 'low') {
      fastTrack.push(req.id);
    } else {
      candidates.push(req);
    }
  }

  candidates.sort((a, b) => {
    const ratioA = a.valueScore / Math.max(1, a.hubEffortDays);
    const ratioB = b.valueScore / Math.max(1, b.hubEffortDays);
    if (ratioB !== ratioA) return ratioB - ratioA;
    if (b.valueScore !== a.valueScore) return b.valueScore - a.valueScore;
    return a.id.localeCompare(b.id);
  });

  let usedCapacity = 0;
  for (const req of candidates) {
    if (usedCapacity + req.hubEffortDays <= hubCapacity) {
      assignedToHub.push(req.id);
      usedCapacity += req.hubEffortDays;
    } else {
      deferred.push(req.id);
    }
  }

  return { fastTrack, assignedToHub, escalatedBoard, deferred, usedCapacity };
}`,
      testCases: [
        {
          name: 'Spoke-Low geht ins Fast-Track ohne Hub-Kapazität zu verbrauchen',
          assertionCode: `const res = planCoeAllocation([
  { id: 'FAQ-1', owner: 'spoke', riskLevel: 'low', hubEffortDays: 3, valueScore: 30 },
  { id: 'HUB-1', owner: 'hub', riskLevel: 'low', hubEffortDays: 5, valueScore: 50 },
], 5);
if (res.fastTrack[0] !== 'FAQ-1' || res.assignedToHub[0] !== 'HUB-1' || res.usedCapacity !== 5) {
  throw new Error('Fast-Track darf keine Hub-Kapazität belegen: ' + JSON.stringify(res));
}`,
          hint: 'Prüfe `owner === "spoke" && riskLevel === "low"` und lege es direkt in `fastTrack`.',
        },
        {
          name: 'Hochrisiko landet unabhängig vom Owner im Governance-Board',
          assertionCode: `const res = planCoeAllocation([
  { id: 'HR-1', owner: 'spoke', riskLevel: 'high', hubEffortDays: 2, valueScore: 100 },
  { id: 'CRED-2', owner: 'hub', riskLevel: 'high', hubEffortDays: 1, valueScore: 99 },
], 10);
if (res.escalatedBoard.length !== 2 || res.usedCapacity !== 0) {
  throw new Error('High-Risk muss in escalatedBoard ohne Kapazitätsverbrauch: ' + JSON.stringify(res));
}`,
          hint: 'Prüfe `riskLevel === "high"` vor allen anderen Zweigen.',
        },
        {
          name: 'Hub-Kandidaten werden nach Value-pro-Tag priorisiert und gedeckelt',
          assertionCode: `const res = planCoeAllocation([
  { id: 'BIG-SLOW', owner: 'hub', riskLevel: 'medium', hubEffortDays: 10, valueScore: 80 },
  { id: 'QUICK-HIGH', owner: 'hub', riskLevel: 'low', hubEffortDays: 4, valueScore: 60 },
  { id: 'MID-FIT', owner: 'spoke', riskLevel: 'medium', hubEffortDays: 6, valueScore: 60 },
], 10);
if (res.assignedToHub.join(',') !== 'QUICK-HIGH,MID-FIT' || res.deferred[0] !== 'BIG-SLOW' || res.usedCapacity !== 10) {
  throw new Error('Erwartet QUICK-HIGH (15/d) + MID-FIT (10/d), deferred BIG-SLOW (8/d): ' + JSON.stringify(res));
}`,
          hint: 'Sortiere nach `valueScore / Math.max(1, hubEffortDays)` absteigend.',
        },
      ],
    },
  },
  {
    moduleId: 'T3',
    architectureSummary:
      'Das Executive Capstone führt alle Stränge in einem prüfbaren 90-Tage-Transformationsplan zusammen: Ein ausgewogenes 70/20/10-Portfolio schützt vor teuren Hype-Wetten (70 % Core/Quick Wins für frühen Payback und Shadow-AI-Ablösung, 20 % differenzierende Workflows mit I/O-Kontrakten, MCP und harten Eval-Gates, 10 % Sandbox-Agenten mit Circuit Breaker). Die 30/60/90-Tage-Taktung verankert an Tag 30 zwingend Baseline, Governance und Betriebsrat-Rahmen, bevor an Tag 60 der Leuchtturm live geht und an Tag 90 der CFO-Abgleich die CoE-Skalierung freigibt.',
    primarySources: [
      {
        id: 't3-demystifying-evals',
        title: 'Demystifying Evals for AI Agents',
        authorsOrOrg: 'Anthropic',
        year: '2026',
        kind: 'guide',
        url: 'https://www.anthropic.com/research/demystifying-evals-for-ai-agents',
        relevance:
          'Praxisleitfaden für belastbare Task-Sets, wiederholte Testläufe, Rubrik-Grader sowie Trajectory- vs. Outcome-Checks als Gate vor Produktiv-Releases.',
        keyTakeaway:
          'Kein Skalierungs-Gate an Tag 60/90 ohne reproduzierbare Agenten-Evals — sonst landen Fehler erst beim Kunden.',
      },
      {
        id: 't3-owasp-genai',
        title: 'OWASP Top 10 for LLM & Generative AI Applications',
        authorsOrOrg: 'OWASP GenAI Security Project',
        year: '2025',
        kind: 'standard',
        url: 'https://genai.owasp.org/initiatives/top-10-for-llm-and-genai/',
        relevance:
          'Sichert das Executive-Portfolio gegen Prompt Injection, unbegrenzten Verbrauch und übermäßige Agenten-Autonomie ab.',
        keyTakeaway:
          'Gerade der 10-%-Sandbox-Anteil braucht verbindliche Circuit Breaker, Least Privilege und isolierte Testumgebungen.',
      },
      {
        id: 't3-ref-arch',
        title: 'A Reference Architecture for Integrating Agentic AI into Enterprise Software',
        authorsOrOrg: 'Mingqin Yu, Fethi Rabhi, Liming Zhu & Qinghua Lu (arXiv:2610.14818)',
        year: '2026',
        kind: 'paper',
        url: 'https://arxiv.org/pdf/2610.14818',
        relevance:
          'Verbindet Portfolio-Entscheidungen mit tragfähiger Unternehmens-Referenzarchitektur über Legacy-Systeme, IAM und Evaluation hinweg.',
        keyTakeaway:
          'Erfolgreiche Integration plant Governance, Identität, Evaluation und Zustand von Tag 1 als Architekturgrenzen ein.',
      },
      {
        id: 't3-nist-rmf',
        title: 'NIST AI Risk Management Framework (AI RMF)',
        authorsOrOrg: 'National Institute of Standards and Technology (NIST)',
        year: '2023',
        kind: 'standard',
        url: 'https://www.nist.gov/itl/ai-risk-management-framework',
        relevance:
          'Bietet die übergeordnete Klammer (Govern, Map, Measure, Manage) für die Vorstandsberichterstattung und Go/No-Go-Gates.',
        keyTakeaway:
          'Messbare Gates statt „Anzahl laufender Piloten“ liefern dem Vorstand echte Risikotransparenz und Investitionssicherheit.',
      },
    ],
    codeExamples: [
      {
        id: 't3-py',
        title: '90-Tage-Portfolio-Validator (70/20/10 & Go/No-Go-Gates, Python)',
        language: 'python',
        filename: 'portfolio_90day_validator.py',
        summary:
          'Prüft einen Vorstandsplan automatisch auf 70/20/10-Balance (±5 %-Toleranz), Tag-30-Baseline, Eval-Gates für Workflows und Circuit Breaker für Sandbox-Agenten (nur stdlib).',
        concepts: ['70/20/10-Portfolio', '30/60/90-Gates', 'Eval-Gate', 'Circuit Breaker'],
        code: `"""Vorstands-Validator für das 70/20/10-KI-Portfolio und 30/60/90-Gates (stdlib only)."""

from dataclasses import dataclass
import json


@dataclass(frozen=True)
class Initiative:
    init_id: str
    bucket: str  # "core" | "workflow" | "sandbox"
    budget_euro: float
    phase: int  # 30 | 60 | 90
    has_baseline: bool
    has_eval_gate: bool
    has_circuit_breaker: bool = False


def validate_portfolio(items: list[Initiative]) -> dict[str, object]:
    total = sum(i.budget_euro for i in items)
    if total <= 0:
        return {"valid": False, "shares": {"core": 0.0, "workflow": 0.0, "sandbox": 0.0}, "total_budget_euro": 0.0, "issues": ["empty_portfolio"]}

    sums = {"core": 0.0, "workflow": 0.0, "sandbox": 0.0}
    for i in items:
        sums[i.bucket] += i.budget_euro

    shares = {k: round((v / total) * 100.0, 1) for k, v in sums.items()}
    issues: list[str] = []

    if not (65.0 <= shares["core"] <= 75.0):
        issues.append("core_share_out_of_range")
    if not (15.0 <= shares["workflow"] <= 25.0):
        issues.append("workflow_share_out_of_range")
    if not (5.0 <= shares["sandbox"] <= 15.0):
        issues.append("sandbox_share_out_of_range")

    if not any(i.phase == 30 and i.has_baseline for i in items):
        issues.append("missing_day30_baseline")
    if any(i.bucket == "workflow" and not i.has_eval_gate for i in items):
        issues.append("workflow_missing_eval_gate")
    if any(i.bucket == "sandbox" and not i.has_circuit_breaker for i in items):
        issues.append("sandbox_missing_circuit_breaker")

    return {
        "valid": len(issues) == 0,
        "shares": shares,
        "total_budget_euro": round(total, 2),
        "issues": issues,
    }


def main() -> None:
    balanced = [
        Initiative("CORE-PORTAL", "core", 175000, 30, has_baseline=True, has_eval_gate=True),
        Initiative("WF-TRIAGE", "workflow", 50000, 60, has_baseline=True, has_eval_gate=True),
        Initiative("SBX-RESEARCH", "sandbox", 25000, 90, has_baseline=False, has_eval_gate=True, has_circuit_breaker=True),
    ]
    hype = [
        Initiative("CORE-SMALL", "core", 100000, 60, has_baseline=False, has_eval_gate=False),
        Initiative("SBX-SWARM", "sandbox", 150000, 30, has_baseline=False, has_eval_gate=False, has_circuit_breaker=False),
    ]
    print("Balanced:", json.dumps(validate_portfolio(balanced), ensure_ascii=False))
    print("Hype:", json.dumps(validate_portfolio(hype), ensure_ascii=False))


if __name__ == "__main__":
    main()
`,
        expectedOutput: `Balanced: {"valid": true, "shares": {"core": 70.0, "workflow": 20.0, "sandbox": 10.0}, "total_budget_euro": 250000, "issues": []}
Hype: {"valid": false, "shares": {"core": 40.0, "workflow": 0.0, "sandbox": 60.0}, "total_budget_euro": 250000, "issues": ["core_share_out_of_range", "workflow_share_out_of_range", "sandbox_share_out_of_range", "missing_day30_baseline", "sandbox_missing_circuit_breaker"]}`,
      },
      {
        id: 't3-ts',
        title: 'Executive Board-Check für 30/60/90-Roadmap (TypeScript)',
        language: 'typescript',
        filename: 'portfolio90DayValidator.ts',
        summary:
          'Erstellt eine kompakte Vorstands-Ampel über Portfolio-Balance, Gate-Abdeckung und Jahreshebel-Prognose (ohne externe Pakete).',
        concepts: ['Executive Report', 'Portfolio-Balance', 'Go/No-Go-Gates', 'ROI-Fokus'],
        code: `// Executive Board-Check für 70/20/10-Portfolio & 90-Tage-Gates (reines Node 22 / TypeScript)

type Bucket = 'core' | 'workflow' | 'sandbox';

interface PortfolioItem {
  id: string;
  bucket: Bucket;
  budgetEuro: number;
  phase: 30 | 60 | 90;
  hasBaseline: boolean;
  hasEvalGate: boolean;
  hasCircuitBreaker?: boolean;
}

function summarizeBoardReport(items: PortfolioItem[]) {
  const totalBudgetEuro = items.reduce((acc, item) => acc + item.budgetEuro, 0);
  const bucketTotals: Record<Bucket, number> = { core: 0, workflow: 0, sandbox: 0 };
  for (const item of items) {
    bucketTotals[item.bucket] += item.budgetEuro;
  }

  const shares = {
    core: Number(((bucketTotals.core / totalBudgetEuro) * 100).toFixed(1)),
    workflow: Number(((bucketTotals.workflow / totalBudgetEuro) * 100).toFixed(1)),
    sandbox: Number(((bucketTotals.sandbox / totalBudgetEuro) * 100).toFixed(1)),
  };

  const issues: string[] = [];
  if (shares.core < 65 || shares.core > 75) issues.push('core_share_out_of_range');
  if (shares.workflow < 15 || shares.workflow > 25) issues.push('workflow_share_out_of_range');
  if (shares.sandbox < 5 || shares.sandbox > 15) issues.push('sandbox_share_out_of_range');
  if (!items.some((i) => i.phase === 30 && i.hasBaseline)) issues.push('missing_day30_baseline');
  if (items.some((i) => i.bucket === 'workflow' && !i.hasEvalGate)) issues.push('workflow_missing_eval_gate');
  if (items.some((i) => i.bucket === 'sandbox' && !i.hasCircuitBreaker)) issues.push('sandbox_missing_circuit_breaker');

  return { valid: issues.length === 0, totalBudgetEuro, shares, issues };
}

const roadmap: PortfolioItem[] = [
  { id: 'CORE-ZDR-PORTAL', bucket: 'core', budgetEuro: 105000, phase: 30, hasBaseline: true, hasEvalGate: true },
  { id: 'CORE-RAG-ACL', bucket: 'core', budgetEuro: 70000, phase: 30, hasBaseline: true, hasEvalGate: true },
  { id: 'WF-VERTRAGSCHECK', bucket: 'workflow', budgetEuro: 50000, phase: 60, hasBaseline: true, hasEvalGate: true },
  { id: 'SBX-ANGEBOTS-AGENT', bucket: 'sandbox', budgetEuro: 25000, phase: 90, hasBaseline: false, hasEvalGate: true, hasCircuitBreaker: true },
];

const report = summarizeBoardReport(roadmap);
console.log(\`Board-Freigabe=\${report.valid} | Budget=\${report.totalBudgetEuro} EUR | Split=\${report.shares.core}/\${report.shares.workflow}/\${report.shares.sandbox}\`);
console.log(\`Offene Punkte: \${report.issues.length === 0 ? 'keine' : report.issues.join(', ')}\`);
`,
        expectedOutput: `Board-Freigabe=true | Budget=250000 EUR | Split=70/20/10
Offene Punkte: keine`,
      },
    ],
    sandbox: {
      title: '90-Tage-Portfolio & 70/20/10-Gate-Check',
      description:
        'Implementiere `validate90DayPortfolio(initiatives)`. Prüfe das 70/20/10-Toleranzband (±5 Prozentpunkte), die Tag-30-Baseline-Pflicht, Eval-Gates für `workflow`-Initiativen und Circuit Breaker für `sandbox`-Wetten.',
      starterCode: `/**
 * Validiert ein 90-Tage-Transformationsportfolio auf Balance und Go/No-Go-Gates.
 *
 * Regeln:
 * - Leeres Portfolio oder totalBudgetEuro <= 0 -> valid: false, issues: ['empty_portfolio']
 * - Anteile in % (1 Nachkommastelle) für core, workflow, sandbox
 * - Toleranzband ±5 %-Punkte:
 *   - core außerhalb [65, 75]     -> 'core_share_out_of_range'
 *   - workflow außerhalb [15, 25] -> 'workflow_share_out_of_range'
 *   - sandbox außerhalb [5, 15]   -> 'sandbox_share_out_of_range'
 * - Mind. eine Initiative mit phase === 30 && hasBaseline === true -> sonst 'missing_day30_baseline'
 * - Jede workflow-Initiative braucht hasEvalGate === true -> sonst 'workflow_missing_eval_gate'
 * - Jede sandbox-Initiative braucht hasCircuitBreaker === true -> sonst 'sandbox_missing_circuit_breaker'
 *
 * @returns {{ valid: boolean, shares: { core: number, workflow: number, sandbox: number }, totalBudgetEuro: number, issues: string[] }}
 */
function validate90DayPortfolio(initiatives) {
  // TODO: Anteile berechnen und alle 6 Validierungsregeln prüfen
  return {
    valid: false,
    shares: { core: 0, workflow: 0, sandbox: 0 },
    totalBudgetEuro: 0,
    issues: ['not_implemented'],
  };
}`,
      solutionCode: `function validate90DayPortfolio(initiatives) {
  const totalBudgetEuro = initiatives.reduce((sum, i) => sum + i.budgetEuro, 0);
  if (totalBudgetEuro <= 0) {
    return {
      valid: false,
      shares: { core: 0, workflow: 0, sandbox: 0 },
      totalBudgetEuro: 0,
      issues: ['empty_portfolio'],
    };
  }

  const totals = { core: 0, workflow: 0, sandbox: 0 };
  for (const item of initiatives) {
    totals[item.bucket] += item.budgetEuro;
  }

  const pct = (val) => Number(((val / totalBudgetEuro) * 100).toFixed(1));
  const shares = {
    core: pct(totals.core),
    workflow: pct(totals.workflow),
    sandbox: pct(totals.sandbox),
  };

  const issues = [];
  if (shares.core < 65 || shares.core > 75) issues.push('core_share_out_of_range');
  if (shares.workflow < 15 || shares.workflow > 25) issues.push('workflow_share_out_of_range');
  if (shares.sandbox < 5 || shares.sandbox > 15) issues.push('sandbox_share_out_of_range');

  if (!initiatives.some((i) => i.phase === 30 && i.hasBaseline === true)) {
    issues.push('missing_day30_baseline');
  }
  if (initiatives.some((i) => i.bucket === 'workflow' && !i.hasEvalGate)) {
    issues.push('workflow_missing_eval_gate');
  }
  if (initiatives.some((i) => i.bucket === 'sandbox' && !i.hasCircuitBreaker)) {
    issues.push('sandbox_missing_circuit_breaker');
  }

  return {
    valid: issues.length === 0,
    shares,
    totalBudgetEuro,
    issues,
  };
}`,
      testCases: [
        {
          name: 'Ausgewogenes 70/20/10-Portfolio besteht alle Gates',
          assertionCode: `const res = validate90DayPortfolio([
  { id: 'c1', bucket: 'core', budgetEuro: 175000, phase: 30, hasBaseline: true, hasEvalGate: true },
  { id: 'w1', bucket: 'workflow', budgetEuro: 50000, phase: 60, hasBaseline: true, hasEvalGate: true },
  { id: 's1', bucket: 'sandbox', budgetEuro: 25000, phase: 90, hasBaseline: false, hasEvalGate: true, hasCircuitBreaker: true },
]);
if (!res.valid || res.shares.core !== 70 || res.shares.workflow !== 20 || res.shares.sandbox !== 10 || res.issues.length !== 0) {
  throw new Error('Erwartet valid=true mit 70/20/10: ' + JSON.stringify(res));
}`,
          hint: 'Prüfe alle Toleranzgrenzen inklusiv (65..75, 15..25, 5..15).',
        },
        {
          name: 'Hype-lastiges Portfolio verfehlt 70/20/10-Balance',
          assertionCode: `const res = validate90DayPortfolio([
  { id: 'c1', bucket: 'core', budgetEuro: 80000, phase: 30, hasBaseline: true, hasEvalGate: true },
  { id: 'w1', bucket: 'workflow', budgetEuro: 40000, phase: 60, hasBaseline: true, hasEvalGate: true },
  { id: 's1', bucket: 'sandbox', budgetEuro: 80000, phase: 90, hasBaseline: false, hasEvalGate: true, hasCircuitBreaker: true },
]);
if (res.valid || !res.issues.includes('core_share_out_of_range') || !res.issues.includes('sandbox_share_out_of_range')) {
  throw new Error('Erwartet Verletzung bei core und sandbox: ' + JSON.stringify(res));
}`,
          hint: 'Bei 80k/40k/80k liegen core (40%) und sandbox (40%) außerhalb des Bands.',
        },
        {
          name: 'Fehlende Tag-30-Baseline, Eval-Gate oder Circuit Breaker werden gemeldet',
          assertionCode: `const res = validate90DayPortfolio([
  { id: 'c1', bucket: 'core', budgetEuro: 70000, phase: 60, hasBaseline: false, hasEvalGate: true },
  { id: 'w1', bucket: 'workflow', budgetEuro: 20000, phase: 60, hasBaseline: true, hasEvalGate: false },
  { id: 's1', bucket: 'sandbox', budgetEuro: 10000, phase: 90, hasBaseline: false, hasEvalGate: true, hasCircuitBreaker: false },
]);
const must = ['missing_day30_baseline', 'workflow_missing_eval_gate', 'sandbox_missing_circuit_breaker'];
for (const m of must) {
  if (!res.issues.includes(m)) throw new Error('Fehlendes Issue ' + m + ' in: ' + JSON.stringify(res.issues));
}`,
          hint: 'Prüfe alle drei Pflicht-Gates unabhängig von den Budget-Anteilen.',
        },
      ],
    },
  },
];

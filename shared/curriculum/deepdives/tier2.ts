import type { ModuleDeepDive } from '../../types.js';

export const TIER_2_DEEP_DIVES: ModuleDeepDive[] = [
  {
    moduleId: 'W1',
    architectureSummary:
      'Use-Case-Discovery ist eine System-Design- und Portfolio-Entscheidung vor der ersten Zeile Prompt-Code: Statt isolierter Demos ("Solution in search of a problem") werden echte Geschäfts-Engpässe anhand von Volumen, Baseline-Zeitverlust, Daten-Reife, strategischem Fit und Fehlerkosten quantifiziert. Die Lieferstrategie folgt dem Prinzip Buy → Orchestrate → Build: Standard-Arbeitsplatzfunktionen einkaufen (Buy), differenzierende Kernprozesse über bestehende APIs sowie Cloud- oder Open-Weight-Modelle orchestrieren (Orchestrate), strukturierte Zahlenprognosen klassischem ML zuweisen und eigene Basismodelle (Build) nur in extremen Sonderfällen erwägen. Eine saubere Trennung der Architektur-Verantwortlichkeiten hält die Lösung über Modellgenerationen hinweg austauschbar.',
    primarySources: [
      {
        id: 'w1-effective-agents',
        title: 'Building Effective Agents',
        authorsOrOrg: 'Anthropic',
        year: '2024',
        kind: 'guide',
        url: 'https://www.anthropic.com/research/building-effective-agents',
        relevance:
          'Betont das Prinzip der Verhältnismäßigkeit: keine unnötige Agenten-Komplexität, wenn ein einfacher Workflow oder Standard-Tool genügt.',
        keyTakeaway:
          'Erst Engpass und Erfolgsmaßstab klären, dann die einfachste tragfähige Integrationsstufe wählen.',
      },
      {
        id: 'w1-ai-system-design',
        title: 'AI System Design — Step-by-Step Guide',
        authorsOrOrg: 'Amit Shekhar (GitHub)',
        year: '2026',
        kind: 'repo',
        url: 'https://github.com/amitshekhariitbhu/ai-system-design/blob/main/README.md',
        relevance:
          'Strukturiert den Entwurf produktiver KI-Systeme in klare Schritte von Anforderungen und AI Objective bis Deployment, Caching und Cost Optimization.',
        keyTakeaway:
          'KI-Systemdesign umfasst neben Modellen auch Latenz, Token-Ökonomie, Nicht-Determinismus und Kostenlimits je Anfrage.',
      },
      {
        id: 'w1-enterprise-ref-arch',
        title: 'A Reference Architecture for Integrating Agentic AI into Enterprise Software',
        authorsOrOrg: 'Mingqin Yu, Fethi Rabhi, Liming Zhu, Qinghua Lu',
        year: '2026',
        kind: 'paper',
        url: 'https://arxiv.org/pdf/2610.14818',
        relevance:
          'Technologieneutrale Referenzarchitektur mit zehn klar abgegrenzten Verantwortlichkeiten für die Integration agentischer KI in Bestandssoftware.',
        keyTakeaway:
          'Stabile Grenzen zwischen Orchestrierung, Daten, Autorisierung und Policies ermöglichen austauschbare Modelle ohne Umbau des Kernsystems.',
      },
    ],
    codeExamples: [
      {
        id: 'w1-py-portfolio-triage',
        title: 'Use-Case-Scoring & Q1-Budget-Board (Python)',
        language: 'python',
        filename: 'use_case_portfolio_triage.py',
        summary:
          'Bewertet ein Backlog aus fünf KI-Ideen, vergibt die Lieferstrategie (Buy/Orchestrate/Predictive ML/Reject) und wählt die Wave-1-Sieger innerhalb eines Quartalsbudgets.',
        concepts: ['Use-Case-Scoring', 'Build/Buy/Orchestrate', 'Budget-Knapsack', 'Wave-1-Triage'],
        code: `"""W1: Use-Case-Discovery, Scoring & Build/Buy/Orchestrate (Python stdlib)."""

from dataclasses import dataclass


@dataclass(frozen=True)
class UseCaseIdea:
    name: str
    hours_saved_per_month: float
    data_readiness: int  # 1..5
    error_cost: int  # 1..5 (5 = kritisch/EU AI Act Hochrisiko)
    strategic_fit: int  # 1..5
    est_budget_k_eur: int
    delivery_mode: str  # "buy" | "orchestrate" | "predictive_ml" | "build"


def score_idea(idea: UseCaseIdea) -> tuple[float, str]:
    """Berechnet Priority-Score (0..5) und Wave-Zuweisung."""
    impact = min(idea.hours_saved_per_month / 100.0, 5.0)
    raw = impact * 0.35 + idea.data_readiness * 0.30 + idea.strategic_fit * 0.35 - idea.error_cost * 0.25
    score = round(max(0.0, min(5.0, raw)), 2)
    if (idea.error_cost >= 5 and idea.data_readiness < 4) or score < 2.0 or idea.delivery_mode == "build":
        return score, "defer"
    if score >= 3.2 and idea.data_readiness >= 3:
        return score, "wave_1"
    return score, "wave_2"


def main() -> None:
    ideas = [
        UseCaseIdea("Schadensmeldung -> ERP", 600, 4, 2, 5, 65, "orchestrate"),
        UseCaseIdea("Meeting-Transkription", 280, 5, 1, 3, 18, "buy"),
        UseCaseIdea("Churn-Score Tabellendaten", 320, 4, 2, 4, 35, "predictive_ml"),
        UseCaseIdea("Auto-Bewerber-Ranking", 400, 3, 5, 4, 80, "orchestrate"),
        UseCaseIdea("Eigenes Basis-LLM trainieren", 200, 2, 4, 2, 900, "build"),
    ]

    ranked = sorted(
        [(idea, *score_idea(idea)) for idea in ideas],
        key=lambda row: -row[1],
    )
    budget_left = 100
    print("=== Q1-Portfolio-Triage (Budget-Deckel: 100k EUR) ===")
    for idea, score, wave in ranked:
        approved = False
        if wave == "wave_1" and idea.est_budget_k_eur <= budget_left:
            budget_left -= idea.est_budget_k_eur
            approved = True
        flag = "FREIGEGEBEN" if approved else wave.upper()
        print(f"- {idea.name:30s} | Score={score:.2f} | Modus={idea.delivery_mode:13s} | {idea.est_budget_k_eur:3d}k | {flag}")
    print(f"Restbudget Q1: {budget_left}k EUR")


if __name__ == "__main__":
    main()
`,
        expectedOutput: `=== Q1-Portfolio-Triage (Budget-Deckel: 100k EUR) ===
- Schadensmeldung -> ERP         | Score=4.20 | Modus=orchestrate   |  65k | FREIGEGEBEN
- Meeting-Transkription          | Score=3.28 | Modus=buy           |  18k | FREIGEGEBEN
- Churn-Score Tabellendaten      | Score=3.22 | Modus=predictive_ml |  35k | WAVE_1
- Auto-Bewerber-Ranking          | Score=2.45 | Modus=orchestrate   |  80k | DEFER
- Eigenes Basis-LLM trainieren   | Score=1.00 | Modus=build         | 900k | DEFER
Restbudget Q1: 17k EUR`,
      },
      {
        id: 'w1-ts-portfolio-triage',
        title: 'Gewichtetes Portfolio-Ranking & Lieferstrategie (TypeScript)',
        language: 'typescript',
        filename: 'useCasePortfolioTriage.ts',
        summary:
          'Wendet ein gewichtetes Scoring-Modell inklusive EU-AI-Act-Risikobremse auf ein Q1-Backlog an und ordnet Projekte innerhalb eines festen Budgets ein.',
        concepts: ['Portfolio-Priorisierung', 'Risiko-Filter', 'Budget-Allokation', 'Liefermodus'],
        code: `/**
 * W1: Use-Case-Priorisierung & Q1-Budget-Board (Node 22, ohne Pakete).
 * Startbar mit: npx tsx useCasePortfolioTriage.ts
 */

type DeliveryMode = 'buy' | 'orchestrate' | 'predictive_ml' | 'build';
type Wave = 'wave_1' | 'wave_2' | 'defer';

interface UseCaseIdea {
  name: string;
  hoursSavedPerMonth: number;
  dataReadiness: number;
  errorCost: number;
  strategicFit: number;
  estBudgetKEur: number;
  deliveryMode: DeliveryMode;
}

function scoreUseCase(idea: UseCaseIdea): { score: number; wave: Wave } {
  const impact = Math.min(idea.hoursSavedPerMonth / 100, 5);
  const raw =
    impact * 0.35 +
    idea.dataReadiness * 0.30 +
    idea.strategicFit * 0.35 -
    idea.errorCost * 0.25;
  const score = Math.round(Math.max(0, Math.min(5, raw)) * 100) / 100;

  if ((idea.errorCost >= 5 && idea.dataReadiness < 4) || score < 2.0 || idea.deliveryMode === 'build') {
    return { score, wave: 'defer' };
  }
  if (score >= 3.2 && idea.dataReadiness >= 3) {
    return { score, wave: 'wave_1' };
  }
  return { score, wave: 'wave_2' };
}

const ideas: UseCaseIdea[] = [
  { name: 'Schadensmeldung -> ERP', hoursSavedPerMonth: 600, dataReadiness: 4, errorCost: 2, strategicFit: 5, estBudgetKEur: 65, deliveryMode: 'orchestrate' },
  { name: 'Meeting-Transkription', hoursSavedPerMonth: 280, dataReadiness: 5, errorCost: 1, strategicFit: 3, estBudgetKEur: 18, deliveryMode: 'buy' },
  { name: 'Churn-Score Tabellendaten', hoursSavedPerMonth: 320, dataReadiness: 4, errorCost: 2, strategicFit: 4, estBudgetKEur: 35, deliveryMode: 'predictive_ml' },
  { name: 'Auto-Bewerber-Ranking', hoursSavedPerMonth: 400, dataReadiness: 3, errorCost: 5, strategicFit: 4, estBudgetKEur: 80, deliveryMode: 'orchestrate' },
  { name: 'Eigenes Basis-LLM trainieren', hoursSavedPerMonth: 200, dataReadiness: 2, errorCost: 4, strategicFit: 2, estBudgetKEur: 900, deliveryMode: 'build' },
];

const ranked = ideas
  .map((idea) => ({ idea, ...scoreUseCase(idea) }))
  .sort((a, b) => b.score - a.score);

let budgetLeft = 100;
console.log('=== Q1-Portfolio-Triage (Budget-Deckel: 100k EUR) ===');
for (const { idea, score, wave } of ranked) {
  let decision: string = wave.toUpperCase();
  if (wave === 'wave_1' && idea.estBudgetKEur <= budgetLeft) {
    budgetLeft -= idea.estBudgetKEur;
    decision = 'FREIGEGEBEN';
  } else if (wave === 'wave_1') {
    decision = 'BUDGET_QUEUE';
  }
  console.log(
    \`- \${idea.name.padEnd(28)} | Score=\${score.toFixed(2)} | Modus=\${idea.deliveryMode.padEnd(13)} | \${String(idea.estBudgetKEur).padStart(3)}k | \${decision}\`,
  );
}
console.log(\`Restbudget Q1: \${budgetLeft}k EUR\`);
`,
        expectedOutput: `=== Q1-Portfolio-Triage (Budget-Deckel: 100k EUR) ===
- Schadensmeldung -> ERP       | Score=4.20 | Modus=orchestrate   |  65k | FREIGEGEBEN
- Meeting-Transkription        | Score=3.28 | Modus=buy           |  18k | FREIGEGEBEN
- Churn-Score Tabellendaten    | Score=3.22 | Modus=predictive_ml |  35k | BUDGET_QUEUE
- Auto-Bewerber-Ranking        | Score=2.45 | Modus=orchestrate   |  80k | DEFER
- Eigenes Basis-LLM trainieren | Score=1.00 | Modus=build         | 900k | DEFER
Restbudget Q1: 17k EUR`,
      },
    ],
    sandbox: {
      title: 'Use-Case-Scorer scoreUseCase implementieren',
      description:
        'Implementiere scoreUseCase({ hoursSavedPerMonth, dataReadiness, errorCost, strategicFit }), um den gewichteten Prioritätsscore (0..5) und die Wave-Zuordnung (wave_1, wave_2, defer) zu berechnen.',
      starterCode: `/**
 * Bewertet eine KI-Idee für die Quartals-Priorisierung.
 * Formel:
 * - impactScore = Math.min(hoursSavedPerMonth / 100, 5)
 * - raw = impactScore * 0.35 + dataReadiness * 0.30 + strategicFit * 0.35 - errorCost * 0.25
 * - priorityScore = auf 2 Nachkommastellen gerundetes Clamp(raw, 0, 5)
 * Wave-Regeln:
 * - (errorCost >= 5 && dataReadiness < 4) || priorityScore < 2.0 -> 'defer'
 * - sonst wenn priorityScore >= 3.2 && dataReadiness >= 3 -> 'wave_1'
 * - sonst -> 'wave_2'
 */
function scoreUseCase({ hoursSavedPerMonth, dataReadiness, errorCost, strategicFit }) {
  // TODO: impactScore, priorityScore und wave berechnen.
  return { impactScore: 0, priorityScore: 0, wave: 'defer' };
}`,
      solutionCode: `function scoreUseCase({ hoursSavedPerMonth, dataReadiness, errorCost, strategicFit }) {
  const impactScore = Math.round(Math.min(hoursSavedPerMonth / 100, 5) * 100) / 100;
  const raw =
    Math.min(hoursSavedPerMonth / 100, 5) * 0.35 +
    dataReadiness * 0.30 +
    strategicFit * 0.35 -
    errorCost * 0.25;
  const priorityScore = Math.round(Math.max(0, Math.min(5, raw)) * 100) / 100;

  let wave = 'wave_2';
  if ((errorCost >= 5 && dataReadiness < 4) || priorityScore < 2.0) {
    wave = 'defer';
  } else if (priorityScore >= 3.2 && dataReadiness >= 3) {
    wave = 'wave_1';
  }
  return { impactScore, priorityScore, wave };
}`,
      testCases: [
        {
          name: 'Starker Engpass mit guter Datenreife erreicht wave_1',
          assertionCode: `{
  const res = scoreUseCase({ hoursSavedPerMonth: 600, dataReadiness: 4, errorCost: 2, strategicFit: 5 });
  if (res.impactScore !== 5) throw new Error('impactScore muss bei 5 gedeckelt sein, erhalten: ' + res.impactScore);
  if (Math.abs(res.priorityScore - 4.2) > 0.01) throw new Error('Erwartet priorityScore=4.2, erhalten: ' + res.priorityScore);
  if (res.wave !== 'wave_1') throw new Error('Erwartet wave_1, erhalten: ' + res.wave);
}`,
          hint: 'Begrenze impactScore auf maximal 5 (Math.min(hoursSavedPerMonth / 100, 5)).',
        },
        {
          name: 'Hochrisiko-Fall ohne exzellente Datenreife wird auf defer gebremst',
          assertionCode: `{
  const res = scoreUseCase({ hoursSavedPerMonth: 400, dataReadiness: 3, errorCost: 5, strategicFit: 4 });
  if (res.wave !== 'defer') throw new Error('Bei errorCost=5 und dataReadiness<4 muss defer gelten, erhalten: ' + res.wave);
}`,
          hint: 'Prüfe (errorCost >= 5 && dataReadiness < 4) noch vor dem Score-Schwellenwert für wave_1.',
        },
        {
          name: 'Niedriger Hebel landet in defer, mittlerer Fall in wave_2',
          assertionCode: `{
  const low = scoreUseCase({ hoursSavedPerMonth: 15, dataReadiness: 3, errorCost: 1, strategicFit: 2 });
  const mid = scoreUseCase({ hoursSavedPerMonth: 250, dataReadiness: 3, errorCost: 2, strategicFit: 3 });
  if (low.wave !== 'defer') throw new Error('Score ~1.40 muss defer ergeben, erhalten: ' + JSON.stringify(low));
  if (mid.wave !== 'wave_2') throw new Error('Score ~2.33 muss wave_2 ergeben, erhalten: ' + JSON.stringify(mid));
}`,
          hint: 'Werte zwischen 2.0 und 3.19 (oder dataReadiness < 3) landen in wave_2.',
        },
      ],
    },
  },
  {
    moduleId: 'W3',
    architectureSummary:
      'Systematische Evaluationen (Evals) ersetzen subjektives „Vibe-Checking“ durch reproduzierbare Release-Gates. Ein kuratiertes Golden Dataset aus realen Standard-, Grenz- und Fehlerfällen misst jede Änderung objektiv. Weil Geschäftsrisiken asymmetrisch sind, genügt pauschale Accuracy nicht: Verpasste Risiken (False Negatives) verursachen häufig ein Vielfaches der Kosten eines kurzen Fehlalarms (False Positive). In produktiven Eval-Suites prüfen erst schnelle deterministische Code-Checks Formate und Fakten, bevor ein anhand menschlicher Urteile kalibrierter LLM-as-a-Judge weiche Sprachkriterien skaliert — unter expliziter Kontrolle von Positions-, Längen- und Selbstbevorzugungs-Bias.',
    primarySources: [
      {
        id: 'w3-anthropic-evals',
        title: 'Demystifying Evals for AI Agents',
        authorsOrOrg: 'Anthropic (Grace, Hadfield, Olivares et al.)',
        year: '2026',
        kind: 'guide',
        url: 'https://www.anthropic.com/research/demystifying-evals-for-ai-agents',
        relevance:
          'Praxisleitfaden für Eval-Suites mit 20–50 realen Startfällen, Trennung von Code- vs. Model-Gradern und laufender Regressionsprüfung.',
        keyTakeaway:
          'Jeder Produktionsfehler sollte sofort als neuer Regressions-Testfall ins Golden Dataset wandern.',
      },
      {
        id: 'w3-llm-judge',
        title: 'Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena',
        authorsOrOrg: 'Zheng et al.',
        year: '2023',
        kind: 'paper',
        url: 'https://arxiv.org/abs/2306.05685',
        relevance:
          'Grundlagenstudie zu LLM-as-a-Judge inkl. empirischer Messung von Position-, Verbosity- und Self-Enhancement-Bias.',
        keyTakeaway:
          'LLM-Richter skalieren nah an menschlicher Übereinstimmung, müssen aber gegen systematische Verzerrungen kalibriert werden.',
      },
      {
        id: 'w3-promptfoo',
        title: 'promptfoo — Open-Source LLM Eval & Red-Teaming Framework',
        authorsOrOrg: 'Promptfoo (GitHub)',
        year: '2026',
        kind: 'repo',
        url: 'https://github.com/promptfoo/promptfoo',
        relevance:
          'Verbreitetes Open-Source-Werkzeug zur deklarativen Ausführung von Golden Datasets, Assertions und Modellvergleichen in CI/CD.',
        keyTakeaway:
          'Automatisierte Eval-Läufe in CI/CD stoppen stille Prompt-Regressionen vor dem Deployment.',
      },
      {
        id: 'w3-few-shot-graders',
        title: 'Language Models are Few-Shot Graders',
        authorsOrOrg: 'Chenyan Zhao, Mariana Silva, Seth Poulsen',
        year: '2025',
        kind: 'paper',
        url: 'https://arxiv.org/html/2502.13337v1',
        relevance:
          'Untersucht, wie explizite Bewertungsrubriken und wenige kalibrierte Ankerbeispiele (Few-Shot) die Güte automatisierter LLM-Bewertungen steigern.',
        keyTakeaway:
          'Konkrete Rubriken und Randfall-Beispiele stabilisieren LLM-Gradings spürbar gegenüber vagen Bewertungs-Prompts.',
      },
    ],
    codeExamples: [
      {
        id: 'w3-py-eval-harness',
        title: 'Golden-Dataset-Harness & asymmetrische Kosten (Python)',
        language: 'python',
        filename: 'asymmetric_eval_harness.py',
        summary:
          'Vergleicht zwei Modelle auf demselben 10-Fälle-Zertifikats-Testset, entlarvt die „90-%-Accuracy-Falle“ per False-Negative-Kosten und prüft das Release-Gate.',
        concepts: ['Golden Dataset', 'Asymmetrische Kosten', 'Release-Gate', 'Judge-Kalibrierung'],
        code: `"""W3: Eval-Harness mit asymmetrischen Fehlerkosten & Release-Gate (Python stdlib)."""

from dataclasses import dataclass


@dataclass(frozen=True)
class EvalCase:
    case_id: str
    expected_risk: bool  # True = abgelaufenes/fehlerhaftes Zertifikat


def evaluate_model(
    cases: list[EvalCase],
    predictions: dict[str, bool],
    fp_cost: float = 15.0,
    fn_cost: float = 2500.0,
    max_avg_cost: float = 10.0,
) -> dict[str, float | int | bool]:
    """Berechnet Konfusionsmatrix, gewichtete Fehlerkosten und Release-Gate."""
    tp = fp = tn = fn = 0
    for item in cases:
        pred = predictions[item.case_id]
        if item.expected_risk and pred:
            tp += 1
        elif not item.expected_risk and pred:
            fp += 1
        elif not item.expected_risk and not pred:
            tn += 1
        else:
            fn += 1

    total_cost = fp * fp_cost + fn * fn_cost
    avg_cost = total_cost / len(cases)
    accuracy = (tp + tn) / len(cases)
    return {
        "tp": tp,
        "fp": fp,
        "tn": tn,
        "fn": fn,
        "accuracy": round(accuracy, 4),
        "total_cost": round(total_cost, 2),
        "avg_cost": round(avg_cost, 2),
        "gate_passed": avg_cost <= max_avg_cost,
    }


def main() -> None:
    golden_set = [
        EvalCase("C01", True), EvalCase("C02", True), EvalCase("C03", True),
        EvalCase("C04", False), EvalCase("C05", False), EvalCase("C06", False),
        EvalCase("C07", False), EvalCase("C08", False), EvalCase("C09", False),
        EvalCase("C10", False),
    ]
    # Modell Klein: 90 % Accuracy, aber 1 teurer False Negative (C03 durchgewunken!)
    small_model = {c.case_id: (c.case_id in {"C01", "C02"}) for c in golden_set}
    # Modell Stark: 80 % Accuracy (2 Fehlalarme à 15 EUR), aber 0 False Negatives
    safe_model = {c.case_id: (c.case_id in {"C01", "C02", "C03", "C04", "C05"}) for c in golden_set}

    print("=== Release-Gate-Vergleich (FP=15 EUR, FN=2.500 EUR, Limit=10 EUR/Fall) ===")
    for name, preds in [("Modell Klein (günstig)", small_model), ("Modell Stark (sicher)", safe_model)]:
        report = evaluate_model(golden_set, preds)
        status = "PASS" if report["gate_passed"] else "BLOCKED"
        print(
            f"- {name}: Acc={report['accuracy']:.0%} | FP={report['fp']} | FN={report['fn']} "
            f"| Gesamtkosten={report['total_cost']:.2f} EUR | Ø={report['avg_cost']:.2f} EUR | {status}"
        )


if __name__ == "__main__":
    main()
`,
        expectedOutput: `=== Release-Gate-Vergleich (FP=15 EUR, FN=2.500 EUR, Limit=10 EUR/Fall) ===
- Modell Klein (günstig): Acc=90% | FP=0 | FN=1 | Gesamtkosten=2500.00 EUR | Ø=250.00 EUR | BLOCKED
- Modell Stark (sicher): Acc=80% | FP=2 | FN=0 | Gesamtkosten=30.00 EUR | Ø=3.00 EUR | PASS`,
      },
      {
        id: 'w3-ts-eval-harness',
        title: 'Schwellenwert-Optimierer unter asymmetrischen Kosten (TypeScript)',
        language: 'typescript',
        filename: 'asymmetricEvalHarness.ts',
        summary:
          'Durchläuft Entscheidungsschwellen (0.3 bis 0.9) über Risikowahrscheinlichkeiten und bestimmt automatisch den kostenminimalen Schwellenwert für das Release-Gate.',
        concepts: ['Threshold-Sweep', 'False Negative Cost', 'Precision/Recall', 'CI-Gate'],
        code: `/**
 * W3: Golden-Dataset-Evaluator & Schwellenwert-Sweep (Node 22, ohne Pakete).
 * Startbar mit: npx tsx asymmetricEvalHarness.ts
 */

interface ScoredCase {
  id: string;
  expectedRisk: boolean;
  riskScore: number; // 0..1 Modell-Ausgabe
}

function evaluateThreshold(
  cases: ScoredCase[],
  threshold: number,
  fpCost = 15,
  fnCost = 2500,
): { threshold: number; fp: number; fn: number; accuracy: number; totalCost: number } {
  let tp = 0;
  let fp = 0;
  let tn = 0;
  let fn = 0;

  for (const item of cases) {
    const predicted = item.riskScore >= threshold;
    if (item.expectedRisk && predicted) tp++;
    else if (!item.expectedRisk && predicted) fp++;
    else if (!item.expectedRisk && !predicted) tn++;
    else fn++;
  }

  return {
    threshold,
    fp,
    fn,
    accuracy: Number(((tp + tn) / cases.length).toFixed(4)),
    totalCost: fp * fpCost + fn * fnCost,
  };
}

const dataset: ScoredCase[] = [
  { id: 'C01', expectedRisk: true, riskScore: 0.92 },
  { id: 'C02', expectedRisk: true, riskScore: 0.78 },
  { id: 'C03', expectedRisk: true, riskScore: 0.44 }, // Subtil abgelaufenes Zertifikat
  { id: 'C04', expectedRisk: false, riskScore: 0.48 },
  { id: 'C05', expectedRisk: false, riskScore: 0.41 },
  { id: 'C06', expectedRisk: false, riskScore: 0.18 },
  { id: 'C07', expectedRisk: false, riskScore: 0.12 },
  { id: 'C08', expectedRisk: false, riskScore: 0.08 },
  { id: 'C09', expectedRisk: false, riskScore: 0.05 },
  { id: 'C10', expectedRisk: false, riskScore: 0.03 },
];

console.log('=== Schwellenwert-Analyse (FP=15 EUR, FN=2.500 EUR) ===');
let best = evaluateThreshold(dataset, 0.4);
for (const th of [0.3, 0.4, 0.5, 0.7]) {
  const row = evaluateThreshold(dataset, th);
  if (row.totalCost < best.totalCost) best = row;
  console.log(
    \`Schwelle=\${th.toFixed(1)} | Acc=\${(row.accuracy * 100).toFixed(0)}% | FP=\${row.fp} | FN=\${row.fn} | Kosten=\${row.totalCost} EUR\`,
  );
}
console.log(\`Empfohlene Schwelle: \${best.threshold.toFixed(1)} (Gesamtkosten \${best.totalCost} EUR)\`);
`,
        expectedOutput: `=== Schwellenwert-Analyse (FP=15 EUR, FN=2.500 EUR) ===
Schwelle=0.3 | Acc=80% | FP=2 | FN=0 | Kosten=30 EUR
Schwelle=0.4 | Acc=80% | FP=2 | FN=0 | Kosten=30 EUR
Schwelle=0.5 | Acc=90% | FP=0 | FN=1 | Kosten=2500 EUR
Schwelle=0.7 | Acc=90% | FP=0 | FN=1 | Kosten=2500 EUR
Empfohlene Schwelle: 0.4 (Gesamtkosten 30 EUR)`,
      },
    ],
    sandbox: {
      title: 'Asymmetrisches Release-Gate evaluateGoldenSet bauen',
      description:
        'Implementiere evaluateGoldenSet(cases, fpCost, fnCost, maxAvgCost), das Konfusionsmatrix, Accuracy, Recall, Gesamtkosten, Durchschnittskosten und den Release-Gate-Status berechnet.',
      starterCode: `/**
 * Bewertet Vorhersagen auf einem Golden Dataset mit asymmetrischen Fehlerkosten.
 * @param {Array<{ id: string, expected: boolean, predicted: boolean }>} cases
 * @param {number} fpCost
 * @param {number} fnCost
 * @param {number} maxAvgCost
 */
function evaluateGoldenSet(cases, fpCost, fnCost, maxAvgCost) {
  // TODO:
  // 1. tp, fp, tn, fn zählen
  // 2. totalCost = fp * fpCost + fn * fnCost
  // 3. avgCost = cases.length === 0 ? 0 : gerundet auf 2 Nachkommastellen (totalCost / cases.length)
  // 4. accuracy = cases.length === 0 ? 0 : gerundet auf 4 Nachkommastellen ((tp + tn) / cases.length)
  // 5. recall = (tp + fn) === 0 ? 1 : gerundet auf 4 Nachkommastellen (tp / (tp + fn))
  // 6. releaseGatePassed = cases.length > 0 && avgCost <= maxAvgCost
  return {
    tp: 0,
    fp: 0,
    tn: 0,
    fn: 0,
    accuracy: 0,
    recall: 0,
    totalCost: 0,
    avgCost: 0,
    releaseGatePassed: false,
  };
}`,
      solutionCode: `function evaluateGoldenSet(cases, fpCost, fnCost, maxAvgCost) {
  let tp = 0;
  let fp = 0;
  let tn = 0;
  let fn = 0;

  for (const item of cases) {
    if (item.expected && item.predicted) tp++;
    else if (!item.expected && item.predicted) fp++;
    else if (!item.expected && !item.predicted) tn++;
    else fn++;
  }

  const totalCost = fp * fpCost + fn * fnCost;
  const avgCost = cases.length === 0 ? 0 : Math.round((totalCost / cases.length) * 100) / 100;
  const accuracy = cases.length === 0 ? 0 : Math.round(((tp + tn) / cases.length) * 10000) / 10000;
  const recall = tp + fn === 0 ? 1 : Math.round((tp / (tp + fn)) * 10000) / 10000;
  const releaseGatePassed = cases.length > 0 && avgCost <= maxAvgCost;

  return {
    tp,
    fp,
    tn,
    fn,
    accuracy,
    recall,
    totalCost,
    avgCost,
    releaseGatePassed,
  };
}`,
      testCases: [
        {
          name: 'Hohe Accuracy mit einem teuren False Negative scheitert am Gate',
          assertionCode: `{
  const cases = [
    { id: '1', expected: true, predicted: true },
    { id: '2', expected: true, predicted: false },
    { id: '3', expected: false, predicted: false },
    { id: '4', expected: false, predicted: false },
  ];
  const res = evaluateGoldenSet(cases, 10, 1000, 50);
  if (res.fn !== 1 || res.totalCost !== 1000 || res.avgCost !== 250) throw new Error('Fehlerkosten falsch berechnet: ' + JSON.stringify(res));
  if (res.recall !== 0.5 || res.accuracy !== 0.75) throw new Error('Metriken recall/accuracy falsch: ' + JSON.stringify(res));
  if (res.releaseGatePassed !== false) throw new Error('avgCost=250 > maxAvgCost=50 muss das Release-Gate blockieren.');
}`,
          hint: 'Prüfe expected=true && predicted=false als fn und vergleiche avgCost <= maxAvgCost.',
        },
        {
          name: 'Zwei günstige Fehlalarme ohne False Negative bestehen das Gate',
          assertionCode: `{
  const cases = [
    { id: '1', expected: true, predicted: true },
    { id: '2', expected: true, predicted: true },
    { id: '3', expected: false, predicted: true },
    { id: '4', expected: false, predicted: true },
  ];
  const res = evaluateGoldenSet(cases, 15, 2500, 10);
  if (res.fp !== 2 || res.fn !== 0 || res.totalCost !== 30 || res.avgCost !== 7.5) throw new Error('Werte unerwartet: ' + JSON.stringify(res));
  if (res.releaseGatePassed !== true || res.recall !== 1) throw new Error('Gate sollte bestanden sein und Recall=1.0 betragen.');
}`,
          hint: 'Bei fp=2, fn=0, fpCost=15 ergibt sich totalCost=30 und avgCost=7.5 <= 10.',
        },
        {
          name: 'Leeres Testset darf kein Release-Gate freigeben',
          assertionCode: `{
  const res = evaluateGoldenSet([], 15, 2500, 100);
  if (res.avgCost !== 0 || res.totalCost !== 0 || res.releaseGatePassed !== false) throw new Error('Ein leeres Golden Dataset darf niemals das Gate bestehen: ' + JSON.stringify(res));
}`,
          hint: 'Nutze cases.length > 0 && avgCost <= maxAvgCost für releaseGatePassed.',
        },
      ],
    },
  },
  {
    moduleId: 'W2',
    architectureSummary:
      'Wirksame menschliche Aufsicht (EU AI Act Art. 14) entsteht nicht durch pauschales „Alle Fälle abnicken lassen“, sondern durch risikobasierte Triage zwischen Human-in-the-Loop (HITL) und Human-on-the-Loop (HOTL). Psychologische Forschung zeigt seit Parasuraman & Manzey sowie neueren KI-Studien (Rosbach et al. 2026), dass Zeitdruck und häufig richtige Vorschläge Automation Bias und Anchoring-Effekte verstärken. Technische Gegenmaßnahmen gehören direkt in Workflow und UI: klare Eskalationsgrenzen (Betrag, Konfidenz, Sonderbegriffe), verpflichtende Stichproben (Audit Samples), Nebeneinanderstellung von Empfehlung und Originalbeleg, keine vorausgewählten Genehmigungen sowie Verweildauer-Monitoring gegen Durchwink-Müdigkeit.',
    primarySources: [
      {
        id: 'w2-parasuraman-manzey',
        title: 'Complacency and Bias in Human Use of Automation: An Attentional Integration',
        authorsOrOrg: 'Raja Parasuraman, Dietrich H. Manzey',
        year: '2010',
        kind: 'paper',
        url: 'https://pubmed.ncbi.nlm.nih.gov/21077562/',
        relevance:
          'Standardreferenz für Automation Bias und Complacency — zeigt, dass auch Expertinnen fehlerhafte Empfehlungen übersehen, wenn Appelle allein stehen.',
        keyTakeaway:
          'Schulungen allein beseitigen Automation Bias nicht; Entlastung an Routinefällen und gezielte Prüf-Reibung müssen im Systemdesign stecken.',
      },
      {
        id: 'w2-rosbach-2026',
        title: 'Stuck on Suggestions: Automation Bias, the Anchoring Effect, and the Factors That Shape Them in Computational Pathology',
        authorsOrOrg: 'Rosbach et al.',
        year: '2026',
        kind: 'paper',
        url: 'https://arxiv.org/html/2603.11821v2',
        relevance:
          'Empirische KI-Studie (n=28 Fachleute) zu 7 % Automation-Bias-Quote und stärkerem Anchoring auf KI-Vorschläge unter Zeitdruck.',
        keyTakeaway:
          'Zeitdruck verschärft die Abhängigkeit von KI-Vorschlägen — erst eigene Prüfung bzw. klare Beleg-Sicht senkt den Ankereffekt.',
      },
      {
        id: 'w2-eu-ai-act',
        title: 'Verordnung (EU) 2024/1689 (EU AI Act)',
        authorsOrOrg: 'Europäisches Parlament & Rat der EU',
        year: '2024',
        kind: 'standard',
        url: 'https://eur-lex.europa.eu/eli/reg/2024/1689/oj/eng',
        relevance:
          'Verankert in Art. 14 verbindliche Anforderungen an wirksame menschliche Aufsicht (Human Oversight) inkl. Schutz vor Automation Bias.',
        keyTakeaway:
          'Alibi-HITL genügt regulatorisch nicht: Prüfende benötigen Kontext, Zeit, Eingriffsmöglichkeit und klare Stopp-Rechte.',
      },
    ],
    codeExamples: [
      {
        id: 'w2-py-hitl-router',
        title: 'Risikobasierter HITL/HOTL-Router & Bias-Detektor (Python)',
        language: 'python',
        filename: 'hitl_hotl_router.py',
        summary:
          'Ordnet Erstattungsfälle in hitl, hotl_audit oder hotl_auto ein, blockiert voreilige Freigaben und erkennt zu schnelle Klickzeiten als Automation-Bias-Warnsignal.',
        concepts: ['HITL vs. HOTL', 'Audit-Stichprobe', 'Automation-Bias-Alert', 'Art. 14 EU AI Act'],
        code: `"""W2: Human-AI-Router (HITL/HOTL) & Durchwink-Erkennung (Python stdlib)."""

from dataclasses import dataclass
from statistics import median


@dataclass(frozen=True)
class RefundCase:
    case_id: str
    impact_euro: float
    confidence: float
    is_audit_sample: bool
    text: str


LEGAL_KEYWORDS = ("anwalt", "betrug", "dsgvo", "klage")


def route_oversight(case: RefundCase) -> dict[str, object]:
    """Risikobasierte Steuerung zwischen HITL, HOTL-Stichprobe und HOTL-Automatik."""
    lower_text = case.text.lower()
    has_legal_signal = any(word in lower_text for word in LEGAL_KEYWORDS)

    if case.impact_euro >= 100 or case.confidence < 0.85 or has_legal_signal:
        return {
            "lane": "hitl",
            "pre_approved": False,
            "require_evidence_check": True,
            "reason": "Betragsgrenze, niedrige Konfidenz oder rechtliches Eskalationswort",
        }
    if case.is_audit_sample:
        return {
            "lane": "hotl_audit",
            "pre_approved": False,
            "require_evidence_check": True,
            "reason": "Blinde Qualitäts-Stichprobe gegen Complacency",
        }
    return {
        "lane": "hotl_auto",
        "pre_approved": True,
        "require_evidence_check": False,
        "reason": "Risikoarmer Routinevorgang innerhalb der Leitplanken",
    }


def detect_rubber_stamping(review_durations_sec: list[float], min_median_sec: float = 8.0) -> str:
    """Meldet verdächtig schnelle Klickzeiten im HITL-Cockpit."""
    med = median(review_durations_sec)
    if med < min_median_sec:
        return f"ALERT: Median-Prüfzeit {med:.1f}s < {min_median_sec:.1f}s (Verdacht auf Automation Bias)"
    return f"OK: Median-Prüfzeit {med:.1f}s"


def main() -> None:
    cases = [
        RefundCase("R-01", 42.0, 0.96, False, "Verspätete Lieferung Paket"),
        RefundCase("R-02", 39.0, 0.95, True, "Transportschaden Becher"),
        RefundCase("R-03", 450.0, 0.93, False, "Defektes Display"),
        RefundCase("R-04", 65.0, 0.94, False, "Ich schalte sonst meinen Anwalt ein"),
    ]
    print("=== HITL/HOTL Triage-Ergebnis ===")
    for item in cases:
        res = route_oversight(item)
        print(f"- {item.case_id} ({item.impact_euro:.0f} EUR, conf={item.confidence:.2f}) -> {res['lane']} | preApproved={res['pre_approved']}")

    print("\\n=== Monitoring auf Automation Bias ===")
    print("Team A:", detect_rubber_stamping([2.8, 3.1, 3.5, 4.0, 3.2]))
    print("Team B:", detect_rubber_stamping([14.0, 18.5, 16.0, 21.0, 15.5]))


if __name__ == "__main__":
    main()
`,
        expectedOutput: `=== HITL/HOTL Triage-Ergebnis ===
- R-01 (42 EUR, conf=0.96) -> hotl_auto | preApproved=True
- R-02 (39 EUR, conf=0.95) -> hotl_audit | preApproved=False
- R-03 (450 EUR, conf=0.93) -> hitl | preApproved=False
- R-04 (65 EUR, conf=0.94) -> hitl | preApproved=False

=== Monitoring auf Automation Bias ===
Team A: ALERT: Median-Prüfzeit 3.2s < 8.0s (Verdacht auf Automation Bias)
Team B: OK: Median-Prüfzeit 16.0s`,
      },
      {
        id: 'w2-ts-hitl-router',
        title: 'EU-AI-Act-Oversight-Log & Beleg-Paket (TypeScript)',
        language: 'typescript',
        filename: 'hitlHotlRouter.ts',
        summary:
          'Erstellt strukturierte Side-by-Side-Prüfpakete ohne Vorauswahl-Häkchen und protokolliert jede Oversight-Entscheidung auditierbar nach EU AI Act Art. 14.',
        concepts: ['Side-by-Side Evidence', 'Audit-Log', 'Oversight-Triage', 'Median-Check'],
        code: `/**
 * W2: Risikobasierter HITL/HOTL-Router & Oversight-Log (Node 22, ohne Pakete).
 * Startbar mit: npx tsx hitlHotlRouter.ts
 */

type Lane = 'hitl' | 'hotl_audit' | 'hotl_auto';

interface RefundCase {
  caseId: string;
  impactEuro: number;
  confidence: number;
  isAuditSample: boolean;
  sourceExcerpt: string;
}

interface OversightDecision {
  caseId: string;
  lane: Lane;
  preApproved: boolean;
  requireEvidenceCheck: boolean;
  reason: string;
}

function routeHumanOversight(input: RefundCase): OversightDecision {
  if (input.impactEuro >= 100 || input.confidence < 0.85) {
    return {
      caseId: input.caseId,
      lane: 'hitl',
      preApproved: false,
      requireEvidenceCheck: true,
      reason: 'Hoher Betrag (>= 100 EUR) oder unsichere Prognose (< 0.85)',
    };
  }
  if (input.isAuditSample) {
    return {
      caseId: input.caseId,
      lane: 'hotl_audit',
      preApproved: false,
      requireEvidenceCheck: true,
      reason: 'Zufallsstichprobe zur Kalibrierung gegen Automation Bias',
    };
  }
  return {
    caseId: input.caseId,
    lane: 'hotl_auto',
    preApproved: true,
    requireEvidenceCheck: false,
    reason: 'Freigegebene Routine unterhalb der Risikoschwellen',
  };
}

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

const batch: RefundCase[] = [
  { caseId: 'R-01', impactEuro: 42, confidence: 0.96, isAuditSample: false, sourceExcerpt: 'Paket 2 Tage verspätet' },
  { caseId: 'R-02', impactEuro: 39, confidence: 0.95, isAuditSample: true, sourceExcerpt: 'Transportschaden Becher' },
  { caseId: 'R-03', impactEuro: 450, confidence: 0.93, isAuditSample: false, sourceExcerpt: 'Defektes Display' },
  { caseId: 'R-04', impactEuro: 65, confidence: 0.72, isAuditSample: false, sourceExcerpt: 'Unleserlicher Beleg-Scan' },
];

console.log('=== HITL/HOTL Triage-Ergebnis ===');
for (const item of batch) {
  const res = routeHumanOversight(item);
  console.log(\`- \${res.caseId} (\${item.impactEuro} EUR, conf=\${item.confidence.toFixed(2)}) -> \${res.lane} | preApproved=\${res.preApproved}\`);
}

const teamAMedian = median([2.8, 3.1, 3.5, 4.0, 3.2]);
const teamBMedian = median([14.0, 18.5, 16.0, 21.0, 15.5]);
console.log('\\n=== Monitoring auf Automation Bias ===');
console.log(\`Team A: ALERT (Median \${teamAMedian.toFixed(1)}s < 8.0s)\`);
console.log(\`Team B: OK (Median \${teamBMedian.toFixed(1)}s)\`);
`,
        expectedOutput: `=== HITL/HOTL Triage-Ergebnis ===
- R-01 (42 EUR, conf=0.96) -> hotl_auto | preApproved=true
- R-02 (39 EUR, conf=0.95) -> hotl_audit | preApproved=false
- R-03 (450 EUR, conf=0.93) -> hitl | preApproved=false
- R-04 (65 EUR, conf=0.72) -> hitl | preApproved=false

=== Monitoring auf Automation Bias ===
Team A: ALERT (Median 3.2s < 8.0s)
Team B: OK (Median 16.0s)`,
      },
    ],
    sandbox: {
      title: 'Oversight-Router routeHumanOversight implementieren',
      description:
        'Implementiere routeHumanOversight({ confidence, impactEuro, isAuditSample }), um Fälle sicher zwischen hitl, hotl_audit und hotl_auto zu trennen und Vorauswahl-Freigaben bei Prüfungen zu sperren.',
      starterCode: `/**
 * Routet einen KI-Entscheidungsvorschlag in den passenden Aufsichtspfad.
 * Regeln:
 * - impactEuro >= 100 || confidence < 0.85 -> lane: 'hitl', requireEvidenceCheck: true, preApproved: false
 * - sonst wenn isAuditSample === true -> lane: 'hotl_audit', requireEvidenceCheck: true, preApproved: false
 * - sonst -> lane: 'hotl_auto', requireEvidenceCheck: false, preApproved: true
 */
function routeHumanOversight({ confidence, impactEuro, isAuditSample }) {
  // TODO: Risikobasierte Weiche inkl. Schutz vor Vorauswahl-Häkchen umsetzen.
  return {
    lane: 'hotl_auto',
    requireEvidenceCheck: false,
    preApproved: true,
    reason: 'Noch nicht implementiert',
  };
}`,
      solutionCode: `function routeHumanOversight({ confidence, impactEuro, isAuditSample }) {
  if (impactEuro >= 100 || confidence < 0.85) {
    return {
      lane: 'hitl',
      requireEvidenceCheck: true,
      preApproved: false,
      reason: 'Risikoschwelle erreicht (>= 100 EUR oder Konfidenz < 0,85) — bewusste Freigabe mit Beleg nötig.',
    };
  }
  if (isAuditSample) {
    return {
      lane: 'hotl_audit',
      requireEvidenceCheck: true,
      preApproved: false,
      reason: 'Routine-Stichprobe zur Überwachung und Vorbeugung gegen Automation Bias.',
    };
  }
  return {
    lane: 'hotl_auto',
    requireEvidenceCheck: false,
    preApproved: true,
    reason: 'Risikoarmer Routinevorgang innerhalb aller Leitplanken.',
  };
}`,
      testCases: [
        {
          name: 'Betrag >= 100 EUR oder Konfidenz < 0.85 erzwingt HITL ohne Vor-Freigabe',
          assertionCode: `{
  const highValue = routeHumanOversight({ confidence: 0.99, impactEuro: 100, isAuditSample: false });
  const lowConf = routeHumanOversight({ confidence: 0.84, impactEuro: 25, isAuditSample: false });
  if (highValue.lane !== 'hitl' || highValue.preApproved !== false || highValue.requireEvidenceCheck !== true) {
    throw new Error('Betrag 100 EUR muss zwingend nach hitl ohne preApproved: ' + JSON.stringify(highValue));
  }
  if (lowConf.lane !== 'hitl' || lowConf.preApproved !== false) {
    throw new Error('Konfidenz < 0.85 muss zwingend nach hitl: ' + JSON.stringify(lowConf));
  }
}`,
          hint: 'Verwende >= 100 für impactEuro und < 0.85 für confidence und setze preApproved auf false.',
        },
        {
          name: 'Audit-Stichprobe landet ungenehmigt in hotl_audit mit Belegpflicht',
          assertionCode: `{
  const res = routeHumanOversight({ confidence: 0.97, impactEuro: 35, isAuditSample: true });
  if (res.lane !== 'hotl_audit' || res.preApproved !== false || res.requireEvidenceCheck !== true) {
    throw new Error('Audit-Stichprobe darf nicht vorausgewählt werden: ' + JSON.stringify(res));
  }
}`,
          hint: 'Bei isAuditSample === true muss preApproved false und requireEvidenceCheck true sein.',
        },
        {
          name: 'Risikoarmer Standardfall läuft über hotl_auto',
          assertionCode: `{
  const res = routeHumanOversight({ confidence: 0.92, impactEuro: 49.99, isAuditSample: false });
  if (res.lane !== 'hotl_auto' || res.preApproved !== true || res.requireEvidenceCheck !== false) {
    throw new Error('Routinefall sollte hotl_auto sein: ' + JSON.stringify(res));
  }
}`,
          hint: 'Nur wenn alle Risikoschwellen unterschritten sind und isAuditSample false ist, gilt hotl_auto.',
        },
      ],
    },
  },
];

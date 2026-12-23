import type { ModuleDeepDive } from '../../types.js';

export const TIER_1_DEEP_DIVES: ModuleDeepDive[] = [
  {
    moduleId: 'F1',
    architectureSummary:
      'In mehrstufigen KI-Ketten verhalten sich unkontrollierte Modellaufrufe wie in Reihe geschaltete Fehlerquellen: Die End-to-End-Zuverlässigkeit fällt exponentiell als Produkt der Einzelerfolgsquoten (pⁿ). Während Chain-of-Thought-Denkschritte und Self-Consistency (Mehrheitsentscheid über mehrere unabhängige Läufe) die Einzel-Genauigkeit p anheben, reduzieren sie die Fehlerkaskade nicht allein — besonders in langen Kontexten ("Lost in the Middle"). Architektonische Resilienz entsteht erst durch das Verkürzen von n: deterministische Zwischenschritte in Code auslagern, harte Schema-Validierungen zwischen die Übergaben ziehen und kritische Ausnahmen kontrolliert eskalieren.',
    primarySources: [
      {
        id: 'f1-cot',
        title: 'Chain-of-Thought Prompting Elicits Reasoning in Large Language Models',
        authorsOrOrg: 'Wei et al.',
        year: '2022',
        kind: 'paper',
        url: 'https://arxiv.org/abs/2201.11903',
        relevance:
          'Zeigt, wie explizite Zwischenschritte (Reasoning) die Einzel-Zuverlässigkeit p bei komplexen Denkaufgaben gegenüber direktem Raten steigern.',
        keyTakeaway:
          'Strukturiertes Zerlegen in nachvollziehbare Zwischenschritte hebt p — braucht aber Validierung an jeder Nahtstelle.',
      },
      {
        id: 'f1-self-consistency',
        title: 'Self-Consistency Improves Chain of Thought Reasoning in Language Models',
        authorsOrOrg: 'Wang et al.',
        year: '2022',
        kind: 'paper',
        url: 'https://arxiv.org/pdf/2203.11171',
        relevance:
          'Belegt, dass Mehrheitsabstimmung über k unabhängige Inferenzpfade stochastische Einzelfehler drastisch reduziert.',
        keyTakeaway:
          'Bei teuren Einzelentscheidungen lässt sich p über Best-of-k-/Majority-Voting verbessern — zum Preis höherer Token-Kosten.',
      },
      {
        id: 'f1-lost-in-middle',
        title: 'Lost in the Middle: How Language Models Use Long Contexts',
        authorsOrOrg: 'Liu et al.',
        year: '2023',
        kind: 'paper',
        url: 'https://arxiv.org/abs/2307.03172',
        relevance:
          'Erklärt, warum lange Ketten mit wachsender Übergabe-Historie zusätzlich an Detailgenauigkeit verlieren.',
        keyTakeaway:
          'Kurze, gezielt gefilterte Übergaben schlagen überladene Agenten-Transkripte über viele Schritte hinweg.',
      },
    ],
    codeExamples: [
      {
        id: 'f1-py-error-chain',
        title: 'Fehlerketten-Mathematik & Monte-Carlo-Simulation (Python)',
        language: 'python',
        filename: 'error_chain_simulator.py',
        summary:
          'Berechnet analytisches pⁿ, prüft es mit einer deterministisch geseedeten Monte-Carlo-Simulation (10.000 Durchläufe) und vergleicht Self-Consistency-Voting.',
        concepts: ['Multiplikative Fehler', 'Monte-Carlo-Check', 'Self-Consistency', 'Hybrid-Kette'],
        code: `"""F1: Fehlerketten (p^n), Hybrid-Optimierung & Self-Consistency (Python stdlib)."""

import math
import random


def analytical_chain_rate(accuracies: list[float], deterministic_mask: list[bool]) -> float:
    """Berechnet die exakte Gesamt-Erfolgswahrscheinlichkeit einer Kette."""
    eff = [1.0 if is_det else acc for acc, is_det in zip(accuracies, deterministic_mask)]
    return math.prod(eff)


def simulate_chain_runs(
    accuracies: list[float],
    deterministic_mask: list[bool],
    runs: int = 10_000,
    seed: int = 42,
) -> float:
    """Reproduzierbare Monte-Carlo-Simulation einer mehrstufigen Pipeline."""
    rng = random.Random(seed)
    successes = 0
    for _ in range(runs):
        ok = True
        for acc, is_det in zip(accuracies, deterministic_mask):
            if not is_det and rng.random() > acc:
                ok = False
                break
        if ok:
            successes += 1
    return successes / runs


def majority_vote_accuracy(p: float) -> float:
    """Self-Consistency mit k=3 unabhängigen Aufrufen: mindestens 2 von 3 korrekt."""
    return 3 * (p ** 2) * (1 - p) + (p ** 3)


def main() -> None:
    naive_acc = [0.94] * 8
    naive_mask = [False] * 8

    # 6 Schritte deterministisch in Code/Regeln verlagert, 2 LLM-Schritte auf 0.98 optimiert
    hybrid_acc = [0.98, 1.0, 1.0, 1.0, 1.0, 1.0, 0.98, 1.0]
    hybrid_mask = [False, True, True, True, True, True, False, True]

    naive_exact = analytical_chain_rate(naive_acc, naive_mask)
    naive_sim = simulate_chain_runs(naive_acc, naive_mask)
    hybrid_exact = analytical_chain_rate(hybrid_acc, hybrid_mask)
    hybrid_sim = simulate_chain_runs(hybrid_acc, hybrid_mask)
    voted_step = majority_vote_accuracy(0.94)

    print("=== Fehlerketten-Vergleich (10.000 Simulationen, Seed=42) ===")
    print(f"Naive 8-LLM-Kette (p=0.94):  analytisch={naive_exact:.2%} | simuliert={naive_sim:.2%}")
    print(f"2-LLM-Hybrid (p=0.98):       analytisch={hybrid_exact:.2%} | simuliert={hybrid_sim:.2%}")
    print(f"Einzelschritt p=0.94 mit k=3 Voting: {voted_step:.2%} (8-Step-Kette: {voted_step**8:.2%})")


if __name__ == "__main__":
    main()
`,
        expectedOutput: `=== Fehlerketten-Vergleich (10.000 Simulationen, Seed=42) ===
Naive 8-LLM-Kette (p=0.94):  analytisch=60.96% | simuliert=60.33%
2-LLM-Hybrid (p=0.98):       analytisch=96.04% | simuliert=96.05%
Einzelschritt p=0.94 mit k=3 Voting: 98.96% (8-Step-Kette: 92.00%)`,
      },
      {
        id: 'f1-ts-error-chain',
        title: 'Resilienz-Rechner mit deterministischem LCG-Simulator (TypeScript)',
        language: 'typescript',
        filename: 'errorChainSimulator.ts',
        summary:
          'Vergleicht analytisches pⁿ gegen deterministisch geseedete Simulationen (LCG ohne Math.random) und Self-Consistency (k=3).',
        concepts: ['pⁿ-Analyse', 'Deterministischer PRNG', 'Majority Voting', 'Code-Gates'],
        code: `/**
 * F1: Fehlerketten-Simulation in reinem TypeScript (Node 22, ohne Pakete).
 * Startbar mit: npx tsx errorChainSimulator.ts
 */

function makeSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    // Einfacher linearer Kongruenzgenerator (LCG) für reproduzierbare Demos
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function analyticalChainRate(accuracies: number[], deterministicMask: boolean[]): number {
  return accuracies.reduce((prod, acc, i) => prod * (deterministicMask[i] ? 1 : acc), 1);
}

function simulateChainRuns(
  accuracies: number[],
  deterministicMask: boolean[],
  runs = 10_000,
  seed = 42,
): number {
  const nextRand = makeSeededRng(seed);
  let successes = 0;
  for (let r = 0; r < runs; r++) {
    let ok = true;
    for (let i = 0; i < accuracies.length; i++) {
      if (!deterministicMask[i] && nextRand() > accuracies[i]) {
        ok = false;
        break;
      }
    }
    if (ok) successes++;
  }
  return successes / runs;
}

function majorityVote3(p: number): number {
  return 3 * p * p * (1 - p) + p * p * p;
}

const fmt = (ratio: number) => \`\${(ratio * 100).toFixed(2)}%\`;

const naiveAcc = Array(8).fill(0.94);
const naiveMask = Array(8).fill(false);

const hybridAcc = [0.98, 1, 1, 1, 1, 1, 0.98, 1];
const hybridMask = [false, true, true, true, true, true, false, true];

const voted = majorityVote3(0.94);

console.log('=== Fehlerketten-Vergleich (10.000 Simulationen, Seed=42) ===');
console.log(\`Naive 8-LLM-Kette (p=0.94):  analytisch=\${fmt(analyticalChainRate(naiveAcc, naiveMask))} | simuliert=\${fmt(simulateChainRuns(naiveAcc, naiveMask))}\`);
console.log(\`2-LLM-Hybrid (p=0.98):       analytisch=\${fmt(analyticalChainRate(hybridAcc, hybridMask))} | simuliert=\${fmt(simulateChainRuns(hybridAcc, hybridMask))}\`);
console.log(\`Einzelschritt p=0.94 mit k=3 Voting: \${fmt(voted)} (8-Step-Kette: \${fmt(voted ** 8)})\`);
`,
        expectedOutput: `=== Fehlerketten-Vergleich (10.000 Simulationen, Seed=42) ===
Naive 8-LLM-Kette (p=0.94):  analytisch=60.96% | simuliert=60.82%
2-LLM-Hybrid (p=0.98):       analytisch=96.04% | simuliert=95.73%
Einzelschritt p=0.94 mit k=3 Voting: 98.96% (8-Step-Kette: 92.00%)`,
      },
    ],
    sandbox: {
      title: 'Fehlerketten-Rechner chainSuccessRate implementieren',
      description:
        'Implementiere chainSuccessRate(stepAccuracies, deterministicMask). Deterministische Code-Schritte (true) zählen mit Zuverlässigkeit 1,0; probabilistische LLM-Schritte (false) mit ihrer Schritt-Genauigkeit.',
      starterCode: `/**
 * Berechnet die End-to-End-Erfolgsquote einer Prozesskette.
 * - Wirf einen Error bei ungleicher Array-Länge oder Wahrscheinlichkeiten außerhalb [0, 1].
 * - Deterministische Schritte (deterministicMask[i] === true) gelten als 1.0.
 * - Runden auf 4 Nachkommastellen.
 * @param {number[]} stepAccuracies
 * @param {boolean[]} deterministicMask
 * @returns {{ successRate: number, failureRate: number, llmSteps: number }}
 */
function chainSuccessRate(stepAccuracies, deterministicMask) {
  // TODO: Validierung, Produktberechnung und Zählen der LLM-Schritte ergänzen.
  return { successRate: 0, failureRate: 1, llmSteps: 0 };
}`,
      solutionCode: `function chainSuccessRate(stepAccuracies, deterministicMask) {
  if (!Array.isArray(stepAccuracies) || !Array.isArray(deterministicMask)) {
    throw new Error('Beide Parameter müssen Arrays sein.');
  }
  if (stepAccuracies.length !== deterministicMask.length) {
    throw new Error('stepAccuracies und deterministicMask müssen gleich lang sein.');
  }
  let product = 1;
  let llmSteps = 0;
  for (let i = 0; i < stepAccuracies.length; i++) {
    const p = stepAccuracies[i];
    if (typeof p !== 'number' || p < 0 || p > 1 || Number.isNaN(p)) {
      throw new Error('Ungültige Wahrscheinlichkeit an Position ' + i + ': ' + p);
    }
    if (!deterministicMask[i]) {
      product *= p;
      llmSteps++;
    }
  }
  const successRate = Math.round(product * 10000) / 10000;
  const failureRate = Math.round((1 - successRate) * 10000) / 10000;
  return { successRate, failureRate, llmSteps };
}`,
      testCases: [
        {
          name: '10 unkontrollierte 95-%-Schritte ergeben ~59,87 %',
          assertionCode: `{
  const res = chainSuccessRate(Array(10).fill(0.95), Array(10).fill(false));
  if (Math.abs(res.successRate - 0.5987) > 0.0002) throw new Error('Erwartet successRate=0.5987, erhalten: ' + res.successRate);
  if (Math.abs(res.failureRate - 0.4013) > 0.0002) throw new Error('Erwartet failureRate=0.4013, erhalten: ' + res.failureRate);
  if (res.llmSteps !== 10) throw new Error('Erwartet llmSteps=10, erhalten: ' + res.llmSteps);
}`,
          hint: 'Multipliziere alle Einträge mit deterministicMask[i] === false auf.',
        },
        {
          name: 'Hybrid-Maske setzt deterministische Schritte auf 1.0',
          assertionCode: `{
  const res = chainSuccessRate([0.98, 0.90, 0.92, 0.98], [false, true, true, false]);
  if (res.llmSteps !== 2) throw new Error('Erwartet genau 2 LLM-Schritte, erhalten: ' + res.llmSteps);
  if (Math.abs(res.successRate - 0.9604) > 0.0002) throw new Error('Erwartet 0.9604 (0.98*0.98), erhalten: ' + res.successRate);
}`,
          hint: 'Wenn deterministicMask[i] === true, überspringe den Multiplikator (bzw. multipliziere mit 1).',
        },
        {
          name: 'Ungleiche Array-Längen oder Werte > 1 werfen einen Error',
          assertionCode: `{
  let threwLen = false;
  try { chainSuccessRate([0.9, 0.9], [false]); } catch (e) { threwLen = true; }
  if (!threwLen) throw new Error('Bei ungleicher Array-Länge muss ein Error geworfen werden.');
  let threwRange = false;
  try { chainSuccessRate([1.2], [false]); } catch (e) { threwRange = true; }
  if (!threwRange) throw new Error('Werte > 1 müssen einen Error auslösen.');
}`,
          hint: 'Prüfe Array-Längen und (p < 0 || p > 1) vor der Multiplikation und wirf new Error(...).',
        },
      ],
    },
  },
  {
    moduleId: 'F3',
    architectureSummary:
      'Enterprise-RAG scheitert selten am Sprachmodell, sondern an unsauberen Chunks, fehlender lexikalischer Präzision (z. B. exakte Artikel- oder Vertragsnummern) und gebrochenen Zugriffsrechten. Eine belastbare Architektur kombiniert daher vier Schichten: (1) Lifecycle- & Freshness-Filter gegen veraltete Entwürfe, (2) striktes Pre-Retrieval ACL/RBAC-Filtering anhand der Nutzer-Gruppen noch vor dem Ranking (damit vertrauliche Texte das Kontextfenster niemals erreichen), (3) Hybrid Search aus lexikalischem BM25-Abgleich und dichter Vektorsuche mit Reciprocal Rank Fusion (RRF: Σ 1 / (k + rank)), sowie (4) kontextangereicherte Chunks und Quellenzitate mit Stand-Datum.',
    primarySources: [
      {
        id: 'f3-rag',
        title: 'Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks',
        authorsOrOrg: 'Lewis et al.',
        year: '2020',
        kind: 'paper',
        url: 'https://arxiv.org/abs/2005.11401',
        relevance:
          'Architektur-Grundlage für die Trennung von Retrieval-Index und LLM-Generierung inkl. Quellenrückverfolgbarkeit.',
        keyTakeaway:
          'Nur sauber abgerufene Dokumente ermöglichen aktuelle, überprüfbare Unternehmensantworten.',
      },
      {
        id: 'f3-contextual-retrieval',
        title: 'Introducing Contextual Retrieval',
        authorsOrOrg: 'Anthropic',
        year: '2024',
        kind: 'guide',
        url: 'https://www.anthropic.com/research/contextual-retrieval',
        relevance:
          'Verbindet kontextuelle Chunk-Präfixe mit BM25 + Embeddings über Reciprocal Rank Fusion (RRF) und optionales Reranking.',
        keyTakeaway:
          'Hybrid Search (Keyword + Vektor) mit RRF reduziert fehlgeschlagene Treffer gegenüber reiner Vektorsuche deutlich.',
      },
      {
        id: 'f3-ai-system-design-guide',
        title: 'AI System Design Guide',
        authorsOrOrg: 'ombharatiya (GitHub)',
        year: '2026',
        kind: 'repo',
        url: 'https://github.com/ombharatiya/ai-system-design-guide/blob/main/README.md',
        relevance:
          'Praxisorientierter System-Design-Leitfaden zu produktiven RAG-Pipelines, Chunking, Freshness und Evaluation.',
        keyTakeaway:
          'Zugriffskontrolle, Index-Lebenszyklus und Retrieval-Evals gehören von Tag 1 in die Enterprise-Architektur.',
      },
    ],
    codeExamples: [
      {
        id: 'f3-py-rag-acl-rrf',
        title: 'Pre-Retrieval ACL-Filter & Hybrid Search mit RRF (Python)',
        language: 'python',
        filename: 'enterprise_rag_acl_rrf.py',
        summary:
          'Demonstriert ein Enterprise-RAG-Retrieval mit Freshness-/ACL-Gate vor dem Ranking sowie Reciprocal Rank Fusion (k=60) aus Keyword-Treffern und Vektor-Rang.',
        concepts: ['Pre-Retrieval RBAC', 'Hybrid Search', 'RRF (k=60)', 'Freshness-Gate'],
        code: `"""F3: Enterprise-RAG mit Pre-Retrieval ACL-Filter & RRF (Python stdlib)."""

from dataclasses import dataclass


@dataclass(frozen=True)
class Chunk:
    doc_id: str
    title: str
    text: str
    acl_groups: tuple[str, ...]
    status: str  # "approved" | "archived"
    vector_rank: int  # 1-basierter Rang aus simulierter Embedding-Suche


def retrieve_hybrid(
    chunks: list[Chunk],
    user_groups: set[str],
    query_terms: list[str],
    k: int = 60,
) -> list[tuple[str, str, float]]:
    """Filtert zuerst hart nach Status & ACL, fusioniert danach Keyword + Vektor per RRF."""
    # 1. Harte Sicherheits- und Hygiene-Schranke VOR dem Ranking
    accessible = [
        c
        for c in chunks
        if c.status == "approved" and (set(c.acl_groups) & user_groups or "*" in c.acl_groups)
    ]

    # 2. Lexikalisches Ranking (z. B. exakte Normen-/Artikelnummern)
    lower_terms = [t.lower() for t in query_terms]
    lex_scored: list[tuple[Chunk, int]] = []
    for chunk in accessible:
        haystack = f"{chunk.title} {chunk.text}".lower()
        hits = sum(1 for term in lower_terms if term in haystack)
        if hits > 0:
            lex_scored.append((chunk, hits))
    lex_scored.sort(key=lambda pair: (-pair[1], pair[0].doc_id))
    lex_ranks = {chunk.doc_id: rank for rank, (chunk, _) in enumerate(lex_scored, start=1)}

    # 3. Reciprocal Rank Fusion (BM25/Keyword + Dense Vector)
    fused: list[tuple[str, str, float]] = []
    for chunk in accessible:
        rrf = 1.0 / (k + chunk.vector_rank)
        if chunk.doc_id in lex_ranks:
            rrf += 1.0 / (k + lex_ranks[chunk.doc_id])
        fused.append((chunk.doc_id, chunk.title, round(rrf, 6)))

    fused.sort(key=lambda row: (-row[2], row[0]))
    return fused


def main() -> None:
    corpus = [
        Chunk("DOC-01", "Reisekostenrichtlinie 2026", "Pauschalen für Bahn und Hotel.", ("*",), "approved", 2),
        Chunk("DOC-02", "Vorstands-Sonderprämien", "Vertrauliche Restrukturierung & Boni.", ("hr_exec",), "approved", 1),
        Chunk("DOC-03", "ISO-27001-A9 Zugriffsregeln", "Passwort- und Rollenrichtlinie ISO-27001-A9.", ("it_sec", "all_staff"), "approved", 4),
        Chunk("DOC-04", "Reisekosten 2021 ALT", "Veraltete Sätze aus 2021.", ("*",), "archived", 3),
    ]

    for role_name, groups in [
        ("Vertrieb (all_staff)", {"all_staff"}),
        ("HR-Leitung (all_staff, hr_exec)", {"all_staff", "hr_exec"}),
    ]:
        print(f"=== Anfrage von {role_name} | Begriffe: ISO-27001-A9, Boni ===")
        results = retrieve_hybrid(corpus, groups, ["ISO-27001-A9", "Boni"])
        for doc_id, title, score in results:
            print(f"- {doc_id} | {title} | RRF={score:.6f}")


if __name__ == "__main__":
    main()
`,
        expectedOutput: `=== Anfrage von Vertrieb (all_staff) | Begriffe: ISO-27001-A9, Boni ===
- DOC-03 | ISO-27001-A9 Zugriffsregeln | RRF=0.032018
- DOC-01 | Reisekostenrichtlinie 2026 | RRF=0.016129
=== Anfrage von HR-Leitung (all_staff, hr_exec) | Begriffe: ISO-27001-A9, Boni ===
- DOC-02 | Vorstands-Sonderprämien | RRF=0.032787
- DOC-03 | ISO-27001-A9 Zugriffsregeln | RRF=0.031754
- DOC-01 | Reisekostenrichtlinie 2026 | RRF=0.016129`,
      },
      {
        id: 'f3-ts-rag-acl-rrf',
        title: 'RAG-Pförtner mit ACL-Pre-Filtering & RRF (TypeScript)',
        language: 'typescript',
        filename: 'enterpriseRagAclRrf.ts',
        summary:
          'Typsicheres Pre-Retrieval ACL-Gate kombiniert mit Hybrid Search und Reciprocal Rank Fusion — verhindert zuverlässig Datenabfluss über Prompt Injection.',
        concepts: ['ACL-Pre-Filtering', 'RRF-Fusion', 'Freshness', 'Enterprise-RAG'],
        code: `/**
 * F3: Enterprise-RAG Pre-Retrieval ACL-Filter & RRF (Node 22, ohne Pakete).
 * Startbar mit: npx tsx enterpriseRagAclRrf.ts
 */

interface Chunk {
  docId: string;
  title: string;
  text: string;
  aclGroups: string[];
  status: 'approved' | 'archived';
  vectorRank: number;
}

interface RankedHit {
  docId: string;
  title: string;
  rrfScore: number;
}

function retrieveHybrid(
  chunks: Chunk[],
  userGroups: string[],
  queryTerms: string[],
  k = 60,
): RankedHit[] {
  const groupSet = new Set(userGroups);
  // 1. Sicherheit & Aktualität strikt vor der Suche erzwingen
  const accessible = chunks.filter(
    (c) =>
      c.status === 'approved' &&
      c.aclGroups.some((g) => g === '*' || groupSet.has(g)),
  );

  // 2. Lexikalischer Rang (Keyword-Treffer für IDs, Normen, Artikelnummern)
  const lowerTerms = queryTerms.map((t) => t.toLowerCase());
  const lexScored = accessible
    .map((chunk) => {
      const haystack = \`\${chunk.title} \${chunk.text}\`.toLowerCase();
      const hits = lowerTerms.filter((t) => haystack.includes(t)).length;
      return { chunk, hits };
    })
    .filter((entry) => entry.hits > 0)
    .sort((a, b) => b.hits - a.hits || a.chunk.docId.localeCompare(b.chunk.docId));

  const lexRanks = new Map<string, number>();
  lexScored.forEach((entry, idx) => lexRanks.set(entry.chunk.docId, idx + 1));

  // 3. Reciprocal Rank Fusion
  return accessible
    .map((chunk) => {
      const lexRank = lexRanks.get(chunk.docId);
      const rrf = 1 / (k + chunk.vectorRank) + (lexRank ? 1 / (k + lexRank) : 0);
      return {
        docId: chunk.docId,
        title: chunk.title,
        rrfScore: Number(rrf.toFixed(6)),
      };
    })
    .sort((a, b) => b.rrfScore - a.rrfScore || a.docId.localeCompare(b.docId));
}

const corpus: Chunk[] = [
  { docId: 'DOC-01', title: 'Reisekostenrichtlinie 2026', text: 'Pauschalen für Bahn und Hotel.', aclGroups: ['*'], status: 'approved', vectorRank: 2 },
  { docId: 'DOC-02', title: 'Vorstands-Sonderprämien', text: 'Vertrauliche Restrukturierung & Boni.', aclGroups: ['hr_exec'], status: 'approved', vectorRank: 1 },
  { docId: 'DOC-03', title: 'ISO-27001-A9 Zugriffsregeln', text: 'Passwort- und Rollenrichtlinie ISO-27001-A9.', aclGroups: ['it_sec', 'all_staff'], status: 'approved', vectorRank: 4 },
  { docId: 'DOC-04', title: 'Reisekosten 2021 ALT', text: 'Veraltete Sätze aus 2021.', aclGroups: ['*'], status: 'archived', vectorRank: 3 },
];

for (const [role, groups] of [
  ['Vertrieb (all_staff)', ['all_staff']],
  ['HR-Leitung (all_staff, hr_exec)', ['all_staff', 'hr_exec']],
] as const) {
  console.log(\`=== Anfrage von \${role} | Begriffe: ISO-27001-A9, Boni ===\`);
  for (const hit of retrieveHybrid(corpus, [...groups], ['ISO-27001-A9', 'Boni'])) {
    console.log(\`- \${hit.docId} | \${hit.title} | RRF=\${hit.rrfScore.toFixed(6)}\`);
  }
}
`,
        expectedOutput: `=== Anfrage von Vertrieb (all_staff) | Begriffe: ISO-27001-A9, Boni ===
- DOC-03 | ISO-27001-A9 Zugriffsregeln | RRF=0.032018
- DOC-01 | Reisekostenrichtlinie 2026 | RRF=0.016129
=== Anfrage von HR-Leitung (all_staff, hr_exec) | Begriffe: ISO-27001-A9, Boni ===
- DOC-02 | Vorstands-Sonderprämien | RRF=0.032787
- DOC-03 | ISO-27001-A9 Zugriffsregeln | RRF=0.031754
- DOC-01 | Reisekostenrichtlinie 2026 | RRF=0.016129`,
      },
    ],
    sandbox: {
      title: 'Pre-Retrieval ACL-Filter & RRF-Ranking implementieren',
      description:
        'Implementiere filterByAclAndRrf(docs, userGroups, queryTerms). Schließe archivierte und unberechtigte Dokumente strikt vor dem Ranking aus und berechne den Hybrid-RRF-Score (k=60).',
      starterCode: `/**
 * Filtert Dokumente nach status/archived + ACL und rankt per Hybrid-RRF (k = 60).
 * @param {Array<{ id: string, title: string, content: string, aclGroups: string[], vectorRank?: number, archived?: boolean }>} docs
 * @param {string[]} userGroups
 * @param {string[]} queryTerms
 * @returns {Array<{ id: string, rrfScore: number }>}
 */
function filterByAclAndRrf(docs, userGroups, queryTerms) {
  // TODO:
  // 1. Nur Dokumente behalten, die !doc.archived sind UND mindestens eine Gruppe aus userGroups (oder '*') in aclGroups enthalten.
  // 2. Lexikalischen Rang (1-basiert) über Trefferanzahl der lowercased queryTerms in (title + ' ' + content) bilden (Tie-Break: id aufsteigend).
  // 3. RRF-Score mit k=60 summieren: (hits > 0 ? 1 / (60 + lexRank) : 0) + (typeof vectorRank === 'number' ? 1 / (60 + vectorRank) : 0).
  // 4. Auf 6 Nachkommastellen runden und absteigend nach rrfScore (Tie-Break: id asc) sortieren.
  return [];
}`,
      solutionCode: `function filterByAclAndRrf(docs, userGroups, queryTerms) {
  const k = 60;
  const userSet = new Set(userGroups || []);
  const terms = [...new Set((queryTerms || []).map((t) => String(t).toLowerCase()).filter(Boolean))];

  const accessible = (docs || []).filter((doc) => {
    if (doc.archived) return false;
    return Array.isArray(doc.aclGroups) && doc.aclGroups.some((g) => g === '*' || userSet.has(g));
  });

  const lexScored = accessible
    .map((doc) => {
      const text = ((doc.title || '') + ' ' + (doc.content || '')).toLowerCase();
      const hits = terms.filter((term) => text.includes(term)).length;
      return { id: doc.id, hits };
    })
    .filter((item) => item.hits > 0)
    .sort((a, b) => b.hits - a.hits || a.id.localeCompare(b.id));

  const lexRankMap = new Map();
  lexScored.forEach((item, index) => lexRankMap.set(item.id, index + 1));

  return accessible
    .map((doc) => {
      const lexRank = lexRankMap.get(doc.id);
      const lexPart = lexRank ? 1 / (k + lexRank) : 0;
      const vecPart = typeof doc.vectorRank === 'number' ? 1 / (k + doc.vectorRank) : 0;
      const rrfScore = Number((lexPart + vecPart).toFixed(6));
      return { id: doc.id, rrfScore };
    })
    .sort((a, b) => b.rrfScore - a.rrfScore || a.id.localeCompare(b.id));
}`,
      testCases: [
        {
          name: 'Unberechtigte und archivierte Dokumente erscheinen niemals im Ergebnis',
          assertionCode: `{
  const docs = [
    { id: 'pub', title: 'FAQ', content: 'Passwort Reset', aclGroups: ['*'], vectorRank: 2, archived: false },
    { id: 'secret', title: 'Boni', content: 'Passwort Vorstandsliste', aclGroups: ['exec'], vectorRank: 1, archived: false },
    { id: 'old', title: 'FAQ 2021', content: 'Passwort alt', aclGroups: ['*'], vectorRank: 1, archived: true },
  ];
  const res = filterByAclAndRrf(docs, ['sales'], ['Passwort']);
  if (res.length !== 1 || res[0].id !== 'pub') throw new Error('Es darf nur "pub" sichtbar sein, erhalten: ' + JSON.stringify(res));
}`,
          hint: 'Filtere zuerst alle Dokumente mit doc.archived === true oder ohne passende Gruppe in aclGroups heraus.',
        },
        {
          name: 'Hybrid-RRF kombiniert Keyword-Treffer und Vektor-Rang korrekt',
          assertionCode: `{
  const docs = [
    { id: 'A', title: 'Überblick', content: 'Allgemeine IT-Hilfe', aclGroups: ['staff'], vectorRank: 1 },
    { id: 'B', title: 'ISO-27001', content: 'Exakte Norm ISO-27001-A9', aclGroups: ['staff'], vectorRank: 3 },
  ];
  const res = filterByAclAndRrf(docs, ['staff'], ['ISO-27001-A9']);
  if (res[0].id !== 'B') throw new Error('Dokument B (Keyword-Rang 1 + Vektor-Rang 3) muss vor A (nur Vektor-Rang 1) liegen.');
  const expectedB = Number((1 / 61 + 1 / 63).toFixed(6));
  if (Math.abs(res[0].rrfScore - expectedB) > 0.00001) throw new Error('Erwartet RRF=' + expectedB + ', erhalten: ' + res[0].rrfScore);
}`,
          hint: 'Berechne 1/(60+lexRank) + 1/(60+vectorRank); für A fällt der Keyword-Anteil weg (0).',
        },
        {
          name: 'Wildcard "*" gewährt Zugriff und Sortierung nutzt rrfScore absteigend',
          assertionCode: `{
  const docs = [
    { id: 'X', title: 'Leitfaden', content: 'Onboarding', aclGroups: ['*'], vectorRank: 5 },
    { id: 'Y', title: 'HR-Start', content: 'Onboarding Checkliste', aclGroups: ['hr'], vectorRank: 1 },
  ];
  const res = filterByAclAndRrf(docs, ['hr'], ['Onboarding']);
  if (res.length !== 2 || res[0].id !== 'Y' || res[1].id !== 'X') throw new Error('Reihenfolge falsch: ' + JSON.stringify(res));
}`,
          hint: 'Prüfe g === "*" || userSet.has(g) in aclGroups.',
        },
      ],
    },
  },
  {
    moduleId: 'F2',
    architectureSummary:
      'Anstelle monolithischer „Gott-Prompts“ teilt Task-Dekomposition komplexe Arbeitsabläufe in wenige kognitiv getrennte Phasen — typischerweise Extraktion, Regelabgleich und Synthese. Jede Schnittstelle wird durch einen maschinenprüfbaren I/O-Kontrakt abgesichert (JSON-Schema mit Pflichtfeldern, Typen, Enums und expliziten null-Werten bei fehlenden Belegen). Native Structured Outputs erzwingen das Schema bereits auf API-Ebene; eine dünne Validierungs- und Fail-Fast-Schicht fängt Formatfehler, Markdown-Fences und unvollständige Antworten ab, bevor nachgelagerte Systeme überhaupt aufgerufen werden.',
    primarySources: [
      {
        id: 'f2-structured-output',
        title: 'Structured Outputs — Gemini API',
        authorsOrOrg: 'Google',
        year: '2026',
        kind: 'docs',
        url: 'https://ai.google.dev/gemini-api/docs/structured-output',
        relevance:
          'Technische Referenz für das Erzwingen strenger JSON-Schemas zwischen LLM-Aufrufen statt fragiler Prompt-Formatierung.',
        keyTakeaway:
          'Deterministische Output-Verträge verwandeln Einzelschritte in austauschbare, testbare Bausteine.',
      },
      {
        id: 'f2-openapi',
        title: 'OpenAPI Specification v3.1.1',
        authorsOrOrg: 'OpenAPI Initiative',
        year: '2024',
        kind: 'standard',
        url: 'https://spec.openapis.org/oas/v3.1.1.html',
        relevance:
          'Standard zur formalen Definition von Pflichtfeldern, Enums, Nullable-Feldern und Fehler-Envelopes.',
        keyTakeaway:
          'Klare Schnittstellenverträge senken Kopplung und erleichtern Unit-Tests einzelner Pipeline-Stufen.',
      },
      {
        id: 'f2-effective-agents',
        title: 'Building Effective Agents',
        authorsOrOrg: 'Anthropic',
        year: '2024',
        kind: 'guide',
        url: 'https://www.anthropic.com/research/building-effective-agents',
        relevance:
          'Beschreibt das Prompt-Chaining-Pattern mit programmatischen Gates zwischen fokussierten Teilaufgaben.',
        keyTakeaway:
          'Wenige sauber getrennte Schritte mit harten Code-Gates übertreffen komplexe All-in-One-Prompts deutlich.',
      },
    ],
    codeExamples: [
      {
        id: 'f2-py-io-contract',
        title: '3-stufige RFP-Pipeline mit I/O-Kontrakt-Gates (Python)',
        language: 'python',
        filename: 'io_contract_pipeline.py',
        summary:
          'Zerlegt eine Ausschreibungsprüfung in Extraktion, Compliance-Abgleich und Go/No-Go-Brief — jeder Übergang erzwingt Typen, Enums und Fail-Fast-Fehler.',
        concepts: ['Task-Dekomposition', 'I/O-Kontrakt', 'Fail-Fast-Gate', 'Enum-Prüfung'],
        code: `"""F2: Dekomponierte RFP-Analyse mit harten I/O-Kontrakten (Python stdlib)."""

import json
import re
from typing import Any


def parse_json_envelope(raw: str) -> tuple[dict[str, Any] | None, str | None]:
    """Entfernt optionale Markdown-Code-Fences und parst sicher als JSON-Objekt."""
    cleaned = re.sub(r"^\`\`\`(?:json)?\\s*|\\s*\`\`\`$", "", raw.strip(), flags=re.IGNORECASE)
    try:
        parsed = json.loads(cleaned)
    except json.JSONDecodeError as exc:
        return None, f"parse_error: {exc.msg}"
    if not isinstance(parsed, dict):
        return None, "parse_error: Wurzelwert muss ein Objekt sein"
    return parsed, None


def validate_contract(
    data: dict[str, Any],
    required: list[str],
    enums: dict[str, set[str]],
) -> list[str]:
    """Prüft Pflichtfelder und erlaubte Enum-Werte."""
    errors: list[str] = []
    for key in required:
        if key not in data or data[key] is None:
            errors.append(f"Pflichtfeld fehlt oder ist null: {key}")
    for key, allowed in enums.items():
        if key in data and data[key] not in allowed:
            errors.append(f"{key}={data[key]!r} nicht in {sorted(allowed)}")
    return errors


def stage_b_match(extracted: dict[str, Any], matrix: dict[str, bool]) -> dict[str, str]:
    """Schritt B: Deterministischer Abgleich gegen Produktmatrix."""
    criterion = extracted["criterion"]
    if criterion not in matrix:
        return {"criterion": criterion, "status": "offen"}
    return {"criterion": criterion, "status": "erfüllt" if matrix[criterion] else "nicht_erfüllt"}


def main() -> None:
    product_matrix = {"ISO-27001": True, "EU-Hosting": True, "On-Prem": False}
    raw_outputs = [
        '\`\`\`json\\n{"criterion": "EU-Hosting", "sourcePage": 12, "severity": "ko"}\\n\`\`\`',
        '{"criterion": "On-Prem", "severity": "mega_kritisch"}',
    ]

    for idx, raw in enumerate(raw_outputs, start=1):
        print(f"=== RFP-Kriterium {idx} ===")
        data, parse_err = parse_json_envelope(raw)
        if parse_err or data is None:
            print(f"STOP -> {parse_err}")
            continue
        errors = validate_contract(
            data,
            required=["criterion", "sourcePage", "severity"],
            enums={"severity": {"ko", "soll"}},
        )
        if errors:
            print(f"CONTRACT_ERROR -> {errors}")
            continue
        match = stage_b_match(data, product_matrix)
        print(f"VALID -> Weiter an Schritt B: {match}")


if __name__ == "__main__":
    main()
`,
        expectedOutput: `=== RFP-Kriterium 1 ===
VALID -> Weiter an Schritt B: {'criterion': 'EU-Hosting', 'status': 'erfüllt'}
=== RFP-Kriterium 2 ===
CONTRACT_ERROR -> ['Pflichtfeld fehlt oder ist null: sourcePage', "severity='mega_kritisch' nicht in ['ko', 'soll']"]`,
      },
      {
        id: 'f2-ts-io-contract',
        title: 'Vertragsprüfende Pipeline-Schritte mit Envelopes (TypeScript)',
        language: 'typescript',
        filename: 'ioContractPipeline.ts',
        summary:
          'Zeigt ein wiederverwendbares executeContractStep-Pattern mit Markdown-Fence-Stripping, Runtime-Schema-Prüfung und strukturiertem Fehler-Envelope.',
        concepts: ['Contract Envelope', 'Runtime-Validierung', 'Pipeline-Stages', 'Fail-Fast'],
        code: `/**
 * F2: Dekomponierte RFP-Pipeline mit I/O-Kontrakt-Prüfung (Node 22, ohne Pakete).
 * Startbar mit: npx tsx ioContractPipeline.ts
 */

interface SchemaRules {
  required: string[];
  enums?: Record<string, string[]>;
}

interface StepEnvelope<T = Record<string, unknown>> {
  ok: boolean;
  status: 'valid' | 'parse_error' | 'schema_error';
  data: T | null;
  errors: string[];
}

function executeContractStep(rawOutput: string, rules: SchemaRules): StepEnvelope {
  const cleaned = rawOutput.trim().replace(/^\`\`\`(?:json)?\\s*/i, '').replace(/\\s*\`\`\`$/i, '');
  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch (err) {
    return { ok: false, status: 'parse_error', data: null, errors: [(err as Error).message] };
  }

  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    return { ok: false, status: 'schema_error', data: null, errors: ['Wurzelwert muss ein Objekt sein.'] };
  }

  const record = parsed as Record<string, unknown>;
  const errors: string[] = [];

  for (const key of rules.required) {
    if (!(key in record) || record[key] === null || record[key] === undefined) {
      errors.push(\`Pflichtfeld fehlt oder ist null: \${key}\`);
    }
  }
  for (const [key, allowed] of Object.entries(rules.enums ?? {})) {
    if (key in record && !allowed.includes(String(record[key]))) {
      errors.push(\`\${key}=\${JSON.stringify(record[key])} nicht in \${JSON.stringify(allowed)}\`);
    }
  }

  if (errors.length > 0) {
    return { ok: false, status: 'schema_error', data: null, errors };
  }
  return { ok: true, status: 'valid', data: record, errors: [] };
}

const productMatrix: Record<string, boolean> = {
  'ISO-27001': true,
  'EU-Hosting': true,
  'On-Prem': false,
};

const rawOutputs = [
  '\`\`\`json\\n{"criterion": "EU-Hosting", "sourcePage": 12, "severity": "ko"}\\n\`\`\`',
  '{"criterion": "On-Prem", "severity": "mega_kritisch"}',
];

const rules: SchemaRules = {
  required: ['criterion', 'sourcePage', 'severity'],
  enums: { severity: ['ko', 'soll'] },
};

rawOutputs.forEach((raw, idx) => {
  console.log(\`=== RFP-Kriterium \${idx + 1} ===\`);
  const stepA = executeContractStep(raw, rules);
  if (!stepA.ok || !stepA.data) {
    console.log(\`STOP (\${stepA.status}) -> \${JSON.stringify(stepA.errors)}\`);
    return;
  }
  const criterion = String(stepA.data.criterion);
  const status = criterion in productMatrix ? (productMatrix[criterion] ? 'erfüllt' : 'nicht_erfüllt') : 'offen';
  console.log(\`VALID -> Weiter an Schritt B: \${JSON.stringify({ criterion, status })}\`);
});
`,
        expectedOutput: `=== RFP-Kriterium 1 ===
VALID -> Weiter an Schritt B: {"criterion":"EU-Hosting","status":"erfüllt"}
=== RFP-Kriterium 2 ===
STOP (schema_error) -> ["Pflichtfeld fehlt oder ist null: sourcePage","severity=\\"mega_kritisch\\" nicht in [\\"ko\\",\\"soll\\"]"]`,
      },
    ],
    sandbox: {
      title: 'I/O-Kontrakt-Prüfer executeContractStep implementieren',
      description:
        'Implementiere executeContractStep(rawOutput, schemaRules), der JSON (inkl. optionaler Markdown-Code-Fences) parst, Pflichtfelder, Nullable-Erlaubnis, Typen und Enums prüft.',
      starterCode: `/**
 * Parst und validiert den rohen Output eines LLM-Schritts gegen einen I/O-Kontrakt.
 * @param {string} rawOutput
 * @param {{ required: string[], enums?: Record<string, string[]>, types?: Record<string, 'string'|'number'|'boolean'|'array'>, nullable?: string[] }} schemaRules
 * @returns {{ ok: boolean, status: 'valid' | 'parse_error' | 'schema_error', data: object | null, errors: string[] }}
 */
function executeContractStep(rawOutput, schemaRules) {
  // TODO:
  // 1. Optionale Markdown-Fences entfernen und JSON.parse ausführen (bei Fehler status: 'parse_error').
  // 2. Prüfen, dass parsed ein plain Object (kein null, kein Array) ist.
  // 3. Pflichtfelder, nullable-Regel, types und enums prüfen.
  return { ok: false, status: 'parse_error', data: null, errors: ['Noch nicht implementiert'] };
}`,
      solutionCode: `function executeContractStep(rawOutput, schemaRules) {
  if (typeof rawOutput !== 'string') {
    return { ok: false, status: 'parse_error', data: null, errors: ['Output muss ein String sein.'] };
  }
  const cleaned = rawOutput.trim().replace(/^\`\`\`(?:json)?\\s*/i, '').replace(/\\s*\`\`\`$/i, '');
  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch (err) {
    return { ok: false, status: 'parse_error', data: null, errors: ['Ungültiges JSON: ' + err.message] };
  }

  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    return { ok: false, status: 'schema_error', data: null, errors: ['Wurzelwert muss ein JSON-Objekt sein.'] };
  }

  const errors = [];
  const rules = schemaRules || { required: [] };
  const nullableSet = new Set(rules.nullable || []);

  for (const key of rules.required || []) {
    if (!Object.prototype.hasOwnProperty.call(parsed, key) || parsed[key] === undefined) {
      errors.push('Pflichtfeld fehlt: ' + key);
    } else if (parsed[key] === null && !nullableSet.has(key)) {
      errors.push('Pflichtfeld darf nicht null sein: ' + key);
    }
  }

  for (const [key, expectedType] of Object.entries(rules.types || {})) {
    const val = parsed[key];
    if (val === undefined || (val === null && nullableSet.has(key))) continue;
    if (expectedType === 'array') {
      if (!Array.isArray(val)) errors.push(key + ' muss ein Array sein');
    } else if (expectedType === 'number') {
      if (typeof val !== 'number' || !Number.isFinite(val)) errors.push(key + ' muss eine Zahl sein');
    } else if (typeof val !== expectedType) {
      errors.push(key + ' muss vom Typ ' + expectedType + ' sein');
    }
  }

  for (const [key, allowed] of Object.entries(rules.enums || {})) {
    const val = parsed[key];
    if (val === undefined || (val === null && nullableSet.has(key))) continue;
    if (!allowed.includes(val)) {
      errors.push(key + ' muss einer der Werte sein: ' + allowed.join(', '));
    }
  }

  if (errors.length > 0) {
    return { ok: false, status: 'schema_error', data: null, errors };
  }
  return { ok: true, status: 'valid', data: parsed, errors: [] };
}`,
      testCases: [
        {
          name: 'Markdown-Fence-JSON wird sauber geparst und akzeptiert',
          assertionCode: `{
  const raw = '\`\`\`json\\n{"kriterium":"ISO","status":"belegt","beleg":null}\\n\`\`\`';
  const rules = { required: ['kriterium', 'status', 'beleg'], enums: { status: ['belegt', 'offen'] }, nullable: ['beleg'], types: { kriterium: 'string' } };
  const res = executeContractStep(raw, rules);
  if (!res.ok || res.status !== 'valid' || res.data.kriterium !== 'ISO') throw new Error('Gültiger Output wurde abgelehnt: ' + JSON.stringify(res));
}`,
          hint: 'Entferne führende/abschließende ```json-Zeilen und beachte die nullable-Liste bei Pflichtfeldern.',
        },
        {
          name: 'Defektes JSON liefert status="parse_error" und data=null',
          assertionCode: `{
  const res = executeContractStep('Hier meine Antwort: {kaputt', { required: ['kriterium'] });
  if (res.ok !== false || res.status !== 'parse_error' || res.data !== null) throw new Error('Erwartet parse_error mit data=null, erhalten: ' + JSON.stringify(res));
}`,
          hint: 'Fange SyntaxError aus JSON.parse in try/catch ab und gib status: "parse_error" zurück.',
        },
        {
          name: 'Enum- und Typverletzungen liefern status="schema_error"',
          assertionCode: `{
  const rules = { required: ['score', 'status'], types: { score: 'number' }, enums: { status: ['belegt', 'offen'] } };
  const res = executeContractStep('{"score":"hoch","status":"vielleicht"}', rules);
  if (res.ok !== false || res.status !== 'schema_error' || res.errors.length < 2) throw new Error('Beide Schema-Verstöße müssen erkannt werden: ' + JSON.stringify(res));
}`,
          hint: 'Prüfe typeof val !== expectedType und !allowed.includes(val) und sammle alle Fehler in errors.',
        },
      ],
    },
  },
];

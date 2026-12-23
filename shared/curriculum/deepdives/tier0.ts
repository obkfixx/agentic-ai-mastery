import type { ModuleDeepDive } from '../../types.js';

export const TIER_0_DEEP_DIVES: ModuleDeepDive[] = [
  {
    moduleId: 'B1',
    architectureSummary:
      'In produktiven KI-Systemen ersetzt ein LLM niemals deterministische Geschäftslogik. Das sogenannte Hybrid-Sandwich platziert probabilistische Sprachverarbeitung (z. B. Extraktion aus unstrukturierten E-Mails und PDFs) strikt zwischen zwei deterministischen Code-Schichten: Vor dem Modellaufruf sorgen Normalisierung und Schema-Rahmung für saubere Eingaben, nach dem Aufruf übernehmen klassischer Code oder regelbasierte ERP-Services alle Rechen-, Dubletten- und Freigabeprüfungen. Für strukturierte Tabellendaten mit Zahlenprognosen (z. B. Churn oder Betrug) ist klassisches Predictive ML meist günstiger, kalibrierter und auditierbarer als ein Sprachmodell.',
    primarySources: [
      {
        id: 'b1-transformer',
        title: 'Attention Is All You Need',
        authorsOrOrg: 'Vaswani et al.',
        year: '2017',
        kind: 'paper',
        url: 'https://arxiv.org/abs/1706.03762',
        relevance:
          'Begründet die Transformer-Architektur, deren probabilistische Token-Vorhersage erklärt, warum LLMs keine exakten Rechenmaschinen sind.',
        keyTakeaway:
          'Self-Attention berechnet gewichtete Wahrscheinlichkeitsverteilungen über Kontext-Tokens statt deterministischer Programmpfade.',
      },
      {
        id: 'b1-gpt3',
        title: 'Language Models are Few-Shot Learners',
        authorsOrOrg: 'Brown et al. (OpenAI)',
        year: '2020',
        kind: 'paper',
        url: 'https://arxiv.org/abs/2005.14165',
        relevance:
          'Zeigt, wie große Sprachmodelle per In-Context Learning sprachliche Aufgaben generalisieren — und zugleich bei strikten Regeln variieren.',
        keyTakeaway:
          'LLMs glänzen bei unscharfer Sprache und wenigen Beispielen, bleiben aber probabilistische Generatoren.',
      },
      {
        id: 'b1-effective-agents',
        title: 'Building Effective Agents',
        authorsOrOrg: 'Anthropic',
        year: '2024',
        kind: 'guide',
        url: 'https://www.anthropic.com/research/building-effective-agents',
        relevance:
          'Leitfaden für die klare Trennung von einfachem deterministischem Code, komponierbaren Workflows und echten Agenten.',
        keyTakeaway:
          'Immer mit der einfachsten deterministischen Lösung starten und KI nur dort einsetzen, wo Flexibilität tatsächlich Wert stiftet.',
      },
    ],
    codeExamples: [
      {
        id: 'b1-py-hybrid-router',
        title: 'Hybrid-Sandwich für den Rechnungseingang (Python)',
        language: 'python',
        filename: 'hybrid_invoice_router.py',
        summary:
          'Trennung von deterministischer Aufgaben-Weiche, Mock-LLM-Extraktion aus Freitext und exakter Decimal-Rechen- sowie Dublettenprüfung.',
        concepts: ['Hybrid-Sandwich', 'Decimal-Arithmetik', 'Aufgaben-Routing', 'Dublettencheck'],
        code: `"""B1: Hybrid-Sandwich-Architektur (deterministisch vs. probabilistisch).

Reines Python-3.12-Beispiel ohne externe Pakete oder API-Schlüssel.
Zeigt, wie ein LLM ausschließlich die Freitext-Extraktion übernimmt,
während Mathematik, Dublettencheck und Freigabegrenzen im Code bleiben.
"""

from dataclasses import dataclass
from decimal import Decimal
from typing import Literal

RouteMode = Literal["deterministic_code", "predictive_ml", "llm_hybrid"]


@dataclass(frozen=True)
class TaskProfile:
    name: str
    is_rule_expressible: bool
    is_tabular_prediction: bool
    has_unstructured_input: bool


@dataclass(frozen=True)
class ExtractedInvoice:
    invoice_id: str
    vendor: str
    net_amount: Decimal
    vat_rate: Decimal
    gross_amount: Decimal


def route_task(task: TaskProfile) -> RouteMode:
    """Ordnet eine Aufgabe entlang der 4-Fragen-Weiche zu."""
    if task.is_rule_expressible:
        return "deterministic_code"
    if task.is_tabular_prediction and not task.has_unstructured_input:
        return "predictive_ml"
    return "llm_hybrid"


def mock_llm_extract(raw_email: str) -> ExtractedInvoice:
    """Deterministischer Mock für einen probabilistischen LLM-Extraktionsschritt."""
    if "RE-2026-104" in raw_email:
        return ExtractedInvoice(
            invoice_id="RE-2026-104",
            vendor="Nordwind GmbH",
            net_amount=Decimal("1250.00"),
            vat_rate=Decimal("0.19"),
            gross_amount=Decimal("1487.50"),
        )
    return ExtractedInvoice(
        invoice_id="RE-2026-105",
        vendor="Alpenbau AG",
        net_amount=Decimal("400.00"),
        vat_rate=Decimal("0.19"),
        # Absichtlich fehlerhafte Brutto-Zahl simuliert eine LLM-Fehlschätzung
        gross_amount=Decimal("490.00"),
    )


def validate_and_decide(
    invoice: ExtractedInvoice,
    seen_ids: set[str],
    auto_approve_limit: Decimal = Decimal("500.00"),
) -> dict[str, str]:
    """Deterministische Leitplanke nach dem KI-Schritt."""
    if invoice.invoice_id in seen_ids:
        return {"status": "BLOCKED", "reason": "Dublette erkannt"}

    expected_gross = (invoice.net_amount * (Decimal("1") + invoice.vat_rate)).quantize(
        Decimal("0.01")
    )
    if expected_gross != invoice.gross_amount:
        return {
            "status": "ESCALATE",
            "reason": f"Rechenfehler: erwartet {expected_gross} EUR, erhalten {invoice.gross_amount} EUR",
        }

    seen_ids.add(invoice.invoice_id)
    if invoice.gross_amount <= auto_approve_limit:
        return {"status": "AUTO_BOOK", "reason": "Regelkonform unter Freigabegrenze"}
    return {"status": "COST_CENTER_APPROVAL", "reason": "Über 500.00 EUR -> Kostenstellenleitung"}


def main() -> None:
    print("=== 1. Aufgaben-Triage ===")
    tasks = [
        TaskProfile("MwSt.-Prüfung (19 %)", True, False, False),
        TaskProfile("Churn-Score auf CRM-Tabelle", False, True, False),
        TaskProfile("Lieferanten-PDF auslesen", False, False, True),
    ]
    for task in tasks:
        print(f"- {task.name}: {route_task(task)}")

    print("\\n=== 2. Hybrid-Sandwich im Rechnungseingang ===")
    seen_ids = {"RE-2026-100"}
    emails = [
        "Bitte begleichen Sie RE-2026-104 (1.250,00 netto, 1.487,50 brutto).",
        "Anbei RE-2026-105 über 400,00 netto / 490,00 brutto.",
        "Nachreichung Kopie RE-2026-104.",
    ]
    for idx, email in enumerate(emails, start=1):
        extracted = mock_llm_extract(email)
        decision = validate_and_decide(extracted, seen_ids)
        print(f"[{idx}] {extracted.invoice_id} ({extracted.vendor}) -> {decision['status']}: {decision['reason']}")


if __name__ == "__main__":
    main()
`,
        expectedOutput: `=== 1. Aufgaben-Triage ===
- MwSt.-Prüfung (19 %): deterministic_code
- Churn-Score auf CRM-Tabelle: predictive_ml
- Lieferanten-PDF auslesen: llm_hybrid

=== 2. Hybrid-Sandwich im Rechnungseingang ===
[1] RE-2026-104 (Nordwind GmbH) -> COST_CENTER_APPROVAL: Über 500.00 EUR -> Kostenstellenleitung
[2] RE-2026-105 (Alpenbau AG) -> ESCALATE: Rechenfehler: erwartet 476.00 EUR, erhalten 490.00 EUR
[3] RE-2026-104 (Nordwind GmbH) -> BLOCKED: Dublette erkannt`,
      },
      {
        id: 'b1-ts-hybrid-router',
        title: 'Typsicheres Hybrid-Sandwich & Cent-genaue Prüfung (TypeScript)',
        language: 'typescript',
        filename: 'hybridInvoiceRouter.ts',
        summary:
          'Zeigt dasselbe Muster mit strikten TypeScript-Interfaces, Cent-genauer Ganzzahlrechnung (keine Float-Rundungsfehler) und Mock-LLM-Adapter.',
        concepts: ['TypeScript-Union-Types', 'Cent-Arithmetik', 'Guardrails', 'Mock-Adapter'],
        code: `/**
 * B1: Hybrid-Sandwich-Architektur in reinem TypeScript (Node 22, ohne Pakete).
 * Startbar mit: npx tsx hybridInvoiceRouter.ts
 */

type RouteMode = 'deterministic_code' | 'predictive_ml' | 'llm_hybrid';

interface TaskProfile {
  name: string;
  isRuleExpressible: boolean;
  isTabularPrediction: boolean;
  hasUnstructuredInput: boolean;
}

interface ExtractedInvoice {
  invoiceId: string;
  vendor: string;
  netCents: number;
  vatPercent: number;
  grossCents: number;
}

interface GateDecision {
  status: 'AUTO_BOOK' | 'COST_CENTER_APPROVAL' | 'ESCALATE' | 'BLOCKED';
  reason: string;
}

/** Deterministische Weiche vor dem Einsatz eines KI-Modells. */
function routeTask(task: TaskProfile): RouteMode {
  if (task.isRuleExpressible) return 'deterministic_code';
  if (task.isTabularPrediction && !task.hasUnstructuredInput) return 'predictive_ml';
  return 'llm_hybrid';
}

/** Deterministischer Mock eines LLM-Aufrufs für unstrukturierte Rechnungs-E-Mails. */
function mockLlmExtract(rawEmail: string): ExtractedInvoice {
  if (rawEmail.includes('RE-2026-104')) {
    return {
      invoiceId: 'RE-2026-104',
      vendor: 'Nordwind GmbH',
      netCents: 125000,
      vatPercent: 19,
      grossCents: 148750,
    };
  }
  return {
    invoiceId: 'RE-2026-105',
    vendor: 'Alpenbau AG',
    netCents: 40000,
    vatPercent: 19,
    grossCents: 49000, // Simulierter Rechenfehler des Sprachmodells
  };
}

/** Deterministische Nachprüfung mit exakter Cent-Ganzzahlrechnung. */
function validateAndDecide(
  invoice: ExtractedInvoice,
  seenIds: Set<string>,
  autoApproveLimitCents = 50000,
): GateDecision {
  if (seenIds.has(invoice.invoiceId)) {
    return { status: 'BLOCKED', reason: 'Dublette erkannt' };
  }

  const expectedGrossCents = Math.round(invoice.netCents * (100 + invoice.vatPercent) / 100);
  if (expectedGrossCents !== invoice.grossCents) {
    const exp = (expectedGrossCents / 100).toFixed(2);
    const got = (invoice.grossCents / 100).toFixed(2);
    return {
      status: 'ESCALATE',
      reason: \`Rechenfehler: erwartet \${exp} EUR, erhalten \${got} EUR\`,
    };
  }

  seenIds.add(invoice.invoiceId);
  if (invoice.grossCents <= autoApproveLimitCents) {
    return { status: 'AUTO_BOOK', reason: 'Regelkonform unter Freigabegrenze' };
  }
  return {
    status: 'COST_CENTER_APPROVAL',
    reason: 'Über 500.00 EUR -> Kostenstellenleitung',
  };
}

console.log('=== 1. Aufgaben-Triage ===');
const tasks: TaskProfile[] = [
  { name: 'MwSt.-Prüfung (19 %)', isRuleExpressible: true, isTabularPrediction: false, hasUnstructuredInput: false },
  { name: 'Churn-Score auf CRM-Tabelle', isRuleExpressible: false, isTabularPrediction: true, hasUnstructuredInput: false },
  { name: 'Lieferanten-PDF auslesen', isRuleExpressible: false, isTabularPrediction: false, hasUnstructuredInput: true },
];
for (const task of tasks) {
  console.log(\`- \${task.name}: \${routeTask(task)}\`);
}

console.log('\\n=== 2. Hybrid-Sandwich im Rechnungseingang ===');
const seenIds = new Set<string>(['RE-2026-100']);
const emails = [
  'Bitte begleichen Sie RE-2026-104 (1.250,00 netto, 1.487,50 brutto).',
  'Anbei RE-2026-105 über 400,00 netto / 490,00 brutto.',
  'Nachreichung Kopie RE-2026-104.',
];
emails.forEach((email, idx) => {
  const extracted = mockLlmExtract(email);
  const decision = validateAndDecide(extracted, seenIds);
  console.log(\`[\${idx + 1}] \${extracted.invoiceId} (\${extracted.vendor}) -> \${decision.status}: \${decision.reason}\`);
});
`,
        expectedOutput: `=== 1. Aufgaben-Triage ===
- MwSt.-Prüfung (19 %): deterministic_code
- Churn-Score auf CRM-Tabelle: predictive_ml
- Lieferanten-PDF auslesen: llm_hybrid

=== 2. Hybrid-Sandwich im Rechnungseingang ===
[1] RE-2026-104 (Nordwind GmbH) -> COST_CENTER_APPROVAL: Über 500.00 EUR -> Kostenstellenleitung
[2] RE-2026-105 (Alpenbau AG) -> ESCALATE: Rechenfehler: erwartet 476.00 EUR, erhalten 490.00 EUR
[3] RE-2026-104 (Nordwind GmbH) -> BLOCKED: Dublette erkannt`,
      },
    ],
    sandbox: {
      title: 'Aufgaben-Weiche routeTask(task) implementieren',
      description:
        'Implementiere die Funktion routeTask(task), die anhand der 4-Fragen-Weiche entscheidet, ob ein Arbeitsschritt in klassischen Code, Predictive ML oder ein abgesichertes LLM-Hybrid gehört.',
      starterCode: `/**
 * Ordnet einen Prozessschritt der passenden Architektur zu.
 * @param {{ isRuleExpressible: boolean, isTabularPrediction: boolean, hasUnstructuredInput: boolean, requiresAuditTrail?: boolean }} task
 * @returns {{ mode: 'deterministic_code' | 'predictive_ml' | 'llm_hybrid', needsGuardrails: boolean, reason: string }}
 */
function routeTask(task) {
  // TODO:
  // 1. Wenn isRuleExpressible === true -> mode: 'deterministic_code', needsGuardrails: Boolean(task.requiresAuditTrail)
  // 2. Sonst wenn isTabularPrediction && !hasUnstructuredInput -> mode: 'predictive_ml', needsGuardrails: Boolean(task.requiresAuditTrail)
  // 3. Sonst -> mode: 'llm_hybrid', needsGuardrails: true (immer deterministische Leitplanken!)
  return {
    mode: 'todo',
    needsGuardrails: false,
    reason: 'Noch nicht implementiert',
  };
}`,
      solutionCode: `function routeTask(task) {
  if (task.isRuleExpressible) {
    return {
      mode: 'deterministic_code',
      needsGuardrails: Boolean(task.requiresAuditTrail),
      reason: 'Vollständig regelbasierte Aufgabe gehört in deterministischen Code.',
    };
  }
  if (task.isTabularPrediction && !task.hasUnstructuredInput) {
    return {
      mode: 'predictive_ml',
      needsGuardrails: Boolean(task.requiresAuditTrail),
      reason: 'Strukturierte Tabellenprognose ist mit klassischem ML präziser und günstiger.',
    };
  }
  return {
    mode: 'llm_hybrid',
    needsGuardrails: true,
    reason: 'Unstrukturierter Input erfordert ein LLM, abgesichert durch Code-Validierung.',
  };
}`,
      testCases: [
        {
          name: 'Feste Geschäftsregel landet in deterministic_code',
          assertionCode: `{
  const res = routeTask({ isRuleExpressible: true, isTabularPrediction: false, hasUnstructuredInput: false, requiresAuditTrail: false });
  if (!res || res.mode !== 'deterministic_code') throw new Error('Erwartet mode="deterministic_code", erhalten: ' + JSON.stringify(res));
  if (res.needsGuardrails !== false) throw new Error('Ohne Audit-Pflicht sollte needsGuardrails false sein.');
}`,
          hint: 'Prüfe zuerst task.isRuleExpressible und gib mode: "deterministic_code" zurück.',
        },
        {
          name: 'Zahlenprognose auf Tabellen landet in predictive_ml',
          assertionCode: `{
  const res = routeTask({ isRuleExpressible: false, isTabularPrediction: true, hasUnstructuredInput: false, requiresAuditTrail: true });
  if (!res || res.mode !== 'predictive_ml') throw new Error('Erwartet mode="predictive_ml", erhalten: ' + JSON.stringify(res));
  if (res.needsGuardrails !== true) throw new Error('Bei requiresAuditTrail: true muss needsGuardrails true sein.');
}`,
          hint: 'Wenn isTabularPrediction true und hasUnstructuredInput false ist, wähle "predictive_ml" und übernimm Boolean(task.requiresAuditTrail).',
        },
        {
          name: 'Freitext-Aufgabe landet in llm_hybrid mit aktiven Guardrails',
          assertionCode: `{
  const res = routeTask({ isRuleExpressible: false, isTabularPrediction: false, hasUnstructuredInput: true, requiresAuditTrail: false });
  if (!res || res.mode !== 'llm_hybrid') throw new Error('Erwartet mode="llm_hybrid", erhalten: ' + JSON.stringify(res));
  if (res.needsGuardrails !== true) throw new Error('LLM-Hybrid-Aufgaben benötigen immer needsGuardrails: true.');
  if (typeof res.reason !== 'string' || res.reason.trim().length < 5) throw new Error('Bitte eine kurze Begründung in reason zurückgeben.');
}`,
          hint: 'Im Hybrid-Fall muss needsGuardrails unabhängig von requiresAuditTrail immer true sein.',
        },
      ],
    },
  },
  {
    moduleId: 'B2',
    architectureSummary:
      'Auf technischer Ebene wandelt ein Tokenizer Text in Subword-IDs um (im Deutschen wegen zusammengesetzter Wörter häufig ~3,5 Zeichen pro Token). Die Transformer-Self-Attention skaliert mit wachsendem Kontextfenster in Latenz und Speicherbedarf; zudem belegt Forschung ("Lost in the Middle"), dass Informationen in der Mitte sehr langer Prompts deutlich schlechter abgerufen werden als am Anfang oder Ende. Temperatur skaliert die Logits vor der Softmax-Funktion: Werte von 0,0–0,2 spitzen die Verteilung auf die wahrscheinlichsten Tokens zu, während hohe Werte (> 0,7) Kreativität und Halluzinationsrisiko erhöhen. Prompt Caching und Model-Routing (Fast vs. Reasoning) senken die Token-Stückkosten in der Praxis drastisch.',
    primarySources: [
      {
        id: 'b2-transformer',
        title: 'Attention Is All You Need',
        authorsOrOrg: 'Vaswani et al.',
        year: '2017',
        kind: 'paper',
        url: 'https://arxiv.org/abs/1706.03762',
        relevance:
          'Erklärt Self-Attention und die Scaled-Dot-Product-Softmax-Mechanik, auf der Kontextfenster und Temperatur-Steuerung aufbauen.',
        keyTakeaway:
          'Jedes Token interagiert per Attention-Gewichten mit allen anderen Tokens im Fenster — unnötiges Rauschen verwässert den Fokus.',
      },
      {
        id: 'b2-lost-in-middle',
        title: 'Lost in the Middle: How Language Models Use Long Contexts',
        authorsOrOrg: 'Liu et al.',
        year: '2023',
        kind: 'paper',
        url: 'https://arxiv.org/abs/2307.03172',
        relevance:
          'Belegt empirisch den U-förmigen Leistungsverlauf: Relevante Fakten in der Mitte langer Kontexte werden häufiger übersehen.',
        keyTakeaway:
          'Ein großes Kontextfenster ersetzt kein fokussiertes Retrieval — entscheidende Regeln gehören an den Anfang oder ans Ende.',
      },
      {
        id: 'b2-gemini-docs',
        title: 'Gemini API Documentation',
        authorsOrOrg: 'Google',
        year: '2026',
        kind: 'docs',
        url: 'https://ai.google.dev/gemini-api/docs',
        relevance:
          'Offizielle Referenz zu Token-Zählung, Kontextfenstern, Prompt Caching und Inferenz-Parametern wie Temperatur.',
        keyTakeaway:
          'Produktions-Pipelines messen reale Token-Zahlen vor dem Aufruf und trennen statische Präfixe für günstiges Prompt Caching.',
      },
    ],
    codeExamples: [
      {
        id: 'b2-py-token-temp',
        title: 'Token-Budget, Prompt Caching & Temperatur-Softmax (Python)',
        language: 'python',
        filename: 'token_budget_and_temp.py',
        summary:
          'Schätzt deutsche Tokens, berechnet Einsparungen durch Prompt Caching und zeigt mathematisch, wie Temperatur die Softmax-Verteilung verformt.',
        concepts: ['Subword-Heuristik', 'Softmax-Temperatur', 'Prompt Caching', 'Kontext-Auslastung'],
        code: `"""B2: Token-Schätzung, Kontextbudget, Prompt Caching & Softmax-Temperatur.

Reines Python 3.12 (nur stdlib: math). Keine API-Schlüssel erforderlich.
"""

import math


def estimate_german_tokens(text: str) -> int:
    """Praxis-Heuristik für deutsche Texte (~3,5 Zeichen pro Token)."""
    cleaned = text.strip()
    if not cleaned:
        return 0
    return math.ceil(len(cleaned) / 3.5)


def softmax_with_temperature(logits: list[float], temperature: float) -> list[float]:
    """Berechnet Token-Wahrscheinlichkeiten für unterschiedliche Temperatur-Werte."""
    scaled = [value / max(temperature, 1e-6) for value in logits]
    max_val = max(scaled)  # numerische Stabilität
    exps = [math.exp(value - max_val) for value in scaled]
    total = sum(exps)
    return [round(val / total, 4) for val in exps]


def calculate_caching_savings(
    system_tokens: int,
    user_tokens: int,
    output_tokens: int,
    requests: int,
    input_price_per_m: float = 1.00,
    cached_discount: float = 0.75,
    output_price_per_m: float = 4.00,
) -> dict[str, float]:
    """Vergleicht Monatskosten mit und ohne Prompt Caching für wiederkehrende Regeln."""
    no_cache = requests * (
        ((system_tokens + user_tokens) / 1_000_000) * input_price_per_m
        + (output_tokens / 1_000_000) * output_price_per_m
    )
    cached_input = system_tokens * (1.0 - cached_discount) + user_tokens
    with_cache = requests * (
        (cached_input / 1_000_000) * input_price_per_m
        + (output_tokens / 1_000_000) * output_price_per_m
    )
    savings_pct = ((no_cache - with_cache) / no_cache) * 100
    return {
        "no_cache_usd": round(no_cache, 2),
        "with_cache_usd": round(with_cache, 2),
        "savings_pct": round(savings_pct, 1),
    }


def main() -> None:
    prompt = (
        "Prüfe diesen Lieferantenvertrag auf versteckte Preisanpassungsklauseln "
        "und nenne die exakte Seitenzahl als JSON."
    )
    window = 100
    tokens = estimate_german_tokens(prompt)
    util = round((tokens / window) * 100, 1)
    print("=== 1. Token- & Kontextbudget ===")
    print(f"Zeichen: {len(prompt)} | Geschätzte Tokens: {tokens} | Auslastung: {util}% (Fenster: {window})")

    print("\\n=== 2. Einfluss der Temperatur auf Next-Token-Wahrscheinlichkeiten ===")
    candidates = ["keine", "Indexklausel", "Schätzung"]
    logits = [2.4, 2.0, 1.2]
    for temp in (0.1, 0.9):
        probs = softmax_with_temperature(logits, temp)
        pairs = ", ".join(f"{word}={prob:.2%}" for word, prob in zip(candidates, probs))
        print(f"T={temp}: {pairs}")

    print("\\n=== 3. Prompt Caching (50.000 Anfragen/Monat) ===")
    cost = calculate_caching_savings(system_tokens=6000, user_tokens=800, output_tokens=200, requests=50_000)
    print(
        f"Ohne Cache: {cost['no_cache_usd']:.2f} USD | Mit Cache: {cost['with_cache_usd']:.2f} USD "
        f"| Ersparnis: {cost['savings_pct']:.1f}%"
    )


if __name__ == "__main__":
    main()
`,
        expectedOutput: `=== 1. Token- & Kontextbudget ===
Zeichen: 112 | Geschätzte Tokens: 32 | Auslastung: 32.0% (Fenster: 100)

=== 2. Einfluss der Temperatur auf Next-Token-Wahrscheinlichkeiten ===
T=0.1: keine=98.20%, Indexklausel=1.80%, Schätzung=0.00%
T=0.9: keine=52.50%, Indexklausel=33.66%, Schätzung=13.84%

=== 3. Prompt Caching (50.000 Anfragen/Monat) ===
Ohne Cache: 380.00 USD | Mit Cache: 155.00 USD | Ersparnis: 59.2%`,
      },
      {
        id: 'b2-ts-token-temp',
        title: 'Kontext-Überwachung, Softmax & Caching-Kalkulator (TypeScript)',
        language: 'typescript',
        filename: 'tokenBudgetAndTemp.ts',
        summary:
          'Bildet Token-Budgetierung, Lost-in-the-Middle-Warnung, Temperatur-Softmax und Prompt-Caching-ROI in reinem TypeScript ab.',
        concepts: ['Token-Budget', 'Lost-in-the-Middle', 'Temperatur-Skalierung', 'Prompt Caching'],
        code: `/**
 * B2: Token-Schätzung, Temperatur-Softmax & Prompt Caching (Node 22, ohne Pakete).
 * Startbar mit: npx tsx tokenBudgetAndTemp.ts
 */

function estimateGermanTokens(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return Math.ceil(cleaned.length / 3.5);
}

function softmaxWithTemperature(logits: number[], temperature: number): number[] {
  const safeTemp = Math.max(temperature, 1e-6);
  const scaled = logits.map((v) => v / safeTemp);
  const maxVal = Math.max(...scaled);
  const exps = scaled.map((v) => Math.exp(v - maxVal));
  const sum = exps.reduce((acc, v) => acc + v, 0);
  return exps.map((v) => Number((v / sum).toFixed(4)));
}

function calculateCachingSavings(
  systemTokens: number,
  userTokens: number,
  outputTokens: number,
  requests: number,
  inputPricePerM = 1.0,
  cachedDiscount = 0.75,
  outputPricePerM = 4.0,
): { noCacheUsd: number; withCacheUsd: number; savingsPct: number } {
  const noCache =
    requests *
    (((systemTokens + userTokens) / 1_000_000) * inputPricePerM +
      (outputTokens / 1_000_000) * outputPricePerM);
  const cachedInput = systemTokens * (1 - cachedDiscount) + userTokens;
  const withCache =
    requests *
    ((cachedInput / 1_000_000) * inputPricePerM +
      (outputTokens / 1_000_000) * outputPricePerM);
  return {
    noCacheUsd: Number(noCache.toFixed(2)),
    withCacheUsd: Number(withCache.toFixed(2)),
    savingsPct: Number((((noCache - withCache) / noCache) * 100).toFixed(1)),
  };
}

const prompt =
  'Prüfe diesen Lieferantenvertrag auf versteckte Preisanpassungsklauseln und nenne die exakte Seitenzahl als JSON.';
const maxWindow = 100;
const tokens = estimateGermanTokens(prompt);
const utilPct = ((tokens / maxWindow) * 100).toFixed(1);

console.log('=== 1. Token- & Kontextbudget ===');
console.log(\`Zeichen: \${prompt.length} | Geschätzte Tokens: \${tokens} | Auslastung: \${utilPct}% (Fenster: \${maxWindow})\`);

console.log('\\n=== 2. Einfluss der Temperatur auf Next-Token-Wahrscheinlichkeiten ===');
const candidates = ['keine', 'Indexklausel', 'Schätzung'];
const logits = [2.4, 2.0, 1.2];
for (const temp of [0.1, 0.9]) {
  const probs = softmaxWithTemperature(logits, temp);
  const pairs = candidates.map((w, i) => \`\${w}=\${(probs[i] * 100).toFixed(2)}%\`).join(', ');
  console.log(\`T=\${temp}: \${pairs}\`);
}

console.log('\\n=== 3. Prompt Caching (50.000 Anfragen/Monat) ===');
const cost = calculateCachingSavings(6000, 800, 200, 50_000);
console.log(
  \`Ohne Cache: \${cost.noCacheUsd.toFixed(2)} USD | Mit Cache: \${cost.withCacheUsd.toFixed(2)} USD | Ersparnis: \${cost.savingsPct.toFixed(1)}%\`,
);
`,
        expectedOutput: `=== 1. Token- & Kontextbudget ===
Zeichen: 112 | Geschätzte Tokens: 32 | Auslastung: 32.0% (Fenster: 100)

=== 2. Einfluss der Temperatur auf Next-Token-Wahrscheinlichkeiten ===
T=0.1: keine=98.20%, Indexklausel=1.80%, Schätzung=0.00%
T=0.9: keine=52.50%, Indexklausel=33.66%, Schätzung=13.84%

=== 3. Prompt Caching (50.000 Anfragen/Monat) ===
Ohne Cache: 380.00 USD | Mit Cache: 155.00 USD | Ersparnis: 59.2%`,
      },
    ],
    sandbox: {
      title: 'Token-Budget & Temperatur-Check implementieren',
      description:
        'Implementiere estimateTokensAndBudget(prompt, maxWindow, temperature), um Kontext-Auslastung, Lost-in-the-Middle-Risiko (> 60 %) und ein deterministisches Temperatur-Profil (<= 0,2) zu prüfen.',
      starterCode: `/**
 * Schätzt deutsche Tokens (~3,5 Zeichen/Token) und prüft Budget & Temperatur-Profil.
 * @param {string} prompt
 * @param {number} maxWindow
 * @param {number} [temperature=0.1]
 */
function estimateTokensAndBudget(prompt, maxWindow, temperature = 0.1) {
  // TODO:
  // 1. estimatedTokens = prompt.trim() leer ? 0 : Math.ceil(prompt.trim().length / 3.5)
  // 2. utilizationPct = auf 1 Nachkommastelle gerundeter Prozentwert von (estimatedTokens / maxWindow) * 100
  // 3. fitsWindow = estimatedTokens <= maxWindow
  // 4. middleRisk = utilizationPct > 60 (Lost-in-the-Middle-Warnzone)
  // 5. isDeterministicProfile = temperature <= 0.2
  return {
    estimatedTokens: 0,
    maxWindow,
    utilizationPct: 0,
    fitsWindow: false,
    middleRisk: false,
    isDeterministicProfile: false,
  };
}`,
      solutionCode: `function estimateTokensAndBudget(prompt, maxWindow, temperature = 0.1) {
  const cleaned = typeof prompt === 'string' ? prompt.trim() : '';
  const estimatedTokens = cleaned.length === 0 ? 0 : Math.ceil(cleaned.length / 3.5);
  const utilizationPct = Number(((estimatedTokens / maxWindow) * 100).toFixed(1));
  return {
    estimatedTokens,
    maxWindow,
    utilizationPct,
    fitsWindow: estimatedTokens <= maxWindow,
    middleRisk: utilizationPct > 60,
    isDeterministicProfile: temperature <= 0.2,
  };
}`,
      testCases: [
        {
          name: 'Kurzer deutscher Prompt passt ins Fenster ohne Mittelzonen-Risiko',
          assertionCode: `{
  const res = estimateTokensAndBudget('Extrahiere Kunde und Rechnungsbetrag.', 100, 0.1);
  if (res.estimatedTokens !== Math.ceil(37 / 3.5)) throw new Error('Erwartet 11 Tokens, erhalten: ' + res.estimatedTokens);
  if (res.fitsWindow !== true || res.middleRisk !== false) throw new Error('Kurzer Prompt sollte passen und kein middleRisk auslösen.');
  if (res.isDeterministicProfile !== true) throw new Error('Temperatur 0.1 muss als deterministisches Profil gelten.');
}`,
          hint: 'Verwende Math.ceil(prompt.trim().length / 3.5) für estimatedTokens und prüfe temperature <= 0.2.',
        },
        {
          name: 'Überlanger Prompt löst fitsWindow=false und middleRisk=true aus',
          assertionCode: `{
  const longPrompt = 'A'.repeat(350);
  const res = estimateTokensAndBudget(longPrompt, 80, 0.0);
  if (res.estimatedTokens !== 100) throw new Error('350 Zeichen sollten 100 Tokens ergeben, erhalten: ' + res.estimatedTokens);
  if (res.fitsWindow !== false) throw new Error('100 Tokens passen nicht in ein Fenster von 80.');
  if (res.middleRisk !== true) throw new Error('Bei > 60 % Auslastung muss middleRisk true sein.');
}`,
          hint: 'fitsWindow ist estimatedTokens <= maxWindow; middleRisk ist utilizationPct > 60.',
        },
        {
          name: 'Hohe Temperatur wird für Fakten-Extraktion korrekt als nicht-deterministisch erkannt',
          assertionCode: `{
  const res = estimateTokensAndBudget('Zusammenfassung', 100, 0.8);
  if (res.isDeterministicProfile !== false) throw new Error('Temperatur 0.8 darf nicht als deterministisches Profil markiert werden.');
  const empty = estimateTokensAndBudget('   ', 100, 0.2);
  if (empty.estimatedTokens !== 0 || empty.isDeterministicProfile !== true) throw new Error('Leerer Prompt sollte 0 Tokens liefern und Temperatur 0.2 noch erlaubt sein.');
}`,
          hint: 'Beachte prompt.trim() für leere Eingaben sowie <= 0.2 für isDeterministicProfile.',
        },
      ],
    },
  },
  {
    moduleId: 'B3',
    architectureSummary:
      'Damit Sprachmodelle verlässlich mit ERP-, CRM- oder Ticket-Systemen kommunizieren, werden Ausgaben als maschinenlesbare JSON-Objekte gegen ein explizites Schema (OpenAPI 3.1.1 / JSON Schema Draft 2020-12) geprüft. Moderne Anbieter erzwingen die Grammatik bereits während des Token-Samplings ("Structured Outputs" / Constrained Decoding), sodass syntaktisch ungültiges JSON praktisch ausgeschlossen ist. Dennoch bleibt eine serverseitige Validierungsschicht Pflicht: Semantische Regeln (z. B. Betrag > 0, ISO-Datum oder ehrliches null statt geratener Strings) sowie API-Authentifizierung und Rechteprüfung liegen immer in der Schnittstellenschicht.',
    primarySources: [
      {
        id: 'b3-openapi',
        title: 'OpenAPI Specification v3.1.1',
        authorsOrOrg: 'OpenAPI Initiative',
        year: '2024',
        kind: 'standard',
        url: 'https://spec.openapis.org/oas/v3.1.1.html',
        relevance:
          'Industriestandard zur maschinenlesbaren Beschreibung von REST-API-Endpunkten, Datentypen, Enums und Fehler-Antworten (voll kompatibel zu JSON Schema).',
        keyTakeaway:
          'Eindeutige Schemas bilden den gemeinsamen Vertrag zwischen Fachbereich, KI-Extraktion und Zielsystem-API.',
      },
      {
        id: 'b3-structured-output',
        title: 'Structured Outputs — Gemini API',
        authorsOrOrg: 'Google',
        year: '2026',
        kind: 'docs',
        url: 'https://ai.google.dev/gemini-api/docs/structured-output',
        relevance:
          'Zeigt, wie JSON-Schemas direkt bei der Generierung erzwungen werden, um Freitext-Parsing und Formatfehler zu eliminieren.',
        keyTakeaway:
          'Native Schema-Bindung in der API ist deutlich robuster als bloße Höflichkeitsbitten im System-Prompt.',
      },
      {
        id: 'b3-openai-compat',
        title: 'OpenAI Compatibility — Gemini API',
        authorsOrOrg: 'Google',
        year: '2026',
        kind: 'docs',
        url: 'https://ai.google.dev/gemini-api/docs/openai',
        relevance:
          'Demonstriert, wie einheitliche API-Verträge Anbieterwechsel ohne Umbau der nachgelagerten Geschäftslogik ermöglichen.',
        keyTakeaway:
          'Standardisierte API-Schnittstellen reduzieren Vendor Lock-in und vereinfachen Enterprise-Integrationen.',
      },
    ],
    codeExamples: [
      {
        id: 'b3-py-json-api',
        title: 'Structured Output Validator & Mock-Ticket-API (Python)',
        language: 'python',
        filename: 'invoice_json_validator.py',
        summary:
          'Validiert JSON-Steckbriefe gegen Typ-, Enum- und ISO-Datumsregeln und simuliert einen OpenAPI-konformen POST /api/tickets-Endpunkt mit HTTP 201/422.',
        concepts: ['JSON Schema', 'OpenAPI-Antwortcodes', 'Null-Konvention', 'Enum-Validierung'],
        code: `"""B3: JSON-Steckbrief-Validierung & Mock-API-Endpunkt (Python 3.12 stdlib)."""

from datetime import date
import json
from typing import Any

ALLOWED_CURRENCIES = {"EUR", "USD", "CHF"}


def validate_invoice_payload(payload: Any) -> list[str]:
    """Prüft Pflichtfelder, Typen, Währungs-Enum und optionales ISO-Datum."""
    errors: list[str] = []
    if not isinstance(payload, dict):
        return ["Payload muss ein JSON-Objekt sein."]

    for field in ("invoiceId", "vendor"):
        val = payload.get(field)
        if not isinstance(val, str) or not val.strip():
            errors.append(f"{field}: nicht-leerer String erforderlich")

    amount = payload.get("amount")
    if isinstance(amount, bool) or not isinstance(amount, (int, float)) or amount <= 0:
        errors.append("amount: positive Zahl erforderlich")

    currency = payload.get("currency")
    if currency not in ALLOWED_CURRENCIES:
        errors.append(f"currency: muss EUR, USD oder CHF sein (erhalten: {currency!r})")

    due_date = payload.get("dueDate")
    if due_date is not None:
        if not isinstance(due_date, str):
            errors.append("dueDate: ISO-Datum (YYYY-MM-DD) oder null erforderlich")
        else:
            try:
                date.fromisoformat(due_date)
            except ValueError:
                errors.append(f"dueDate: ungültiges ISO-Datum ({due_date!r})")

    return errors


def post_ticket_api(raw_json: str) -> dict[str, Any]:
    """Simuliert POST /api/tickets mit klaren HTTP-Statuscodes (201 vs. 422)."""
    try:
        payload = json.loads(raw_json)
    except json.JSONDecodeError as exc:
        return {"status": 422, "error": f"Ungültiges JSON: {exc.msg}"}

    errors = validate_invoice_payload(payload)
    if errors:
        return {"status": 422, "errors": errors}

    return {
        "status": 201,
        "ticketId": f"T-{payload['invoiceId']}",
        "message": "Entwurf erfolgreich angelegt",
    }


def main() -> None:
    samples = [
        ("Gültig (ohne Datum -> null)", '{"invoiceId":"RE-901","vendor":"Nordwind AG","amount":1250.5,"currency":"EUR","dueDate":null}'),
        ("Fehlerhaft (Text statt Zahl/Datum)", '{"invoiceId":"RE-902","vendor":"","amount":"1.250 EUR","currency":"GBP","dueDate":"nächste Woche"}'),
    ]
    for label, raw in samples:
        res = post_ticket_api(raw)
        print(f"=== {label} ===")
        print(json.dumps(res, ensure_ascii=False))


if __name__ == "__main__":
    main()
`,
        expectedOutput: `=== Gültig (ohne Datum -> null) ===
{"status": 201, "ticketId": "T-RE-901", "message": "Entwurf erfolgreich angelegt"}
=== Fehlerhaft (Text statt Zahl/Datum) ===
{"status": 422, "errors": ["vendor: nicht-leerer String erforderlich", "amount: positive Zahl erforderlich", "currency: muss EUR, USD oder CHF sein (erhalten: 'GBP')", "dueDate: ungültiges ISO-Datum ('nächste Woche')"]}`,
      },
      {
        id: 'b3-ts-json-api',
        title: 'Typsicherer JSON-Validator & API-Vertrag (TypeScript)',
        language: 'typescript',
        filename: 'invoiceJsonValidator.ts',
        summary:
          'Verwendet TypeScript Type Guards und Discriminated Unions, um JSON-Antworten eines LLM vor dem API-Versand hart zu validieren.',
        concepts: ['Type Guards', 'Discriminated Union', 'ISO-8601-Check', 'REST-Statuscodes'],
        code: `/**
 * B3: JSON-Steckbrief-Validierung & Mock-API-Endpunkt (Node 22, ohne Pakete).
 * Startbar mit: npx tsx invoiceJsonValidator.ts
 */

type Currency = 'EUR' | 'USD' | 'CHF';

interface InvoicePayload {
  invoiceId: string;
  vendor: string;
  amount: number;
  currency: Currency;
  dueDate: string | null;
}

type ApiResponse =
  | { status: 201; ticketId: string; message: string }
  | { status: 422; errors: string[] };

const ALLOWED_CURRENCIES = new Set<string>(['EUR', 'USD', 'CHF']);
const ISO_DATE_RE = /^\\d{4}-\\d{2}-\\d{2}$/;

function validateInvoicePayload(payload: unknown): string[] {
  if (typeof payload !== 'object' || payload === null || Array.isArray(payload)) {
    return ['Payload muss ein JSON-Objekt sein.'];
  }
  const obj = payload as Record<string, unknown>;
  const errors: string[] = [];

  for (const field of ['invoiceId', 'vendor'] as const) {
    const val = obj[field];
    if (typeof val !== 'string' || val.trim().length === 0) {
      errors.push(\`\${field}: nicht-leerer String erforderlich\`);
    }
  }

  if (typeof obj.amount !== 'number' || !Number.isFinite(obj.amount) || obj.amount <= 0) {
    errors.push('amount: positive Zahl erforderlich');
  }

  if (typeof obj.currency !== 'string' || !ALLOWED_CURRENCIES.has(obj.currency)) {
    errors.push(\`currency: muss EUR, USD oder CHF sein (erhalten: \${JSON.stringify(obj.currency)})\`);
  }

  if (obj.dueDate !== null && obj.dueDate !== undefined) {
    if (typeof obj.dueDate !== 'string' || !ISO_DATE_RE.test(obj.dueDate)) {
      errors.push(\`dueDate: ungültiges ISO-Datum (\${JSON.stringify(obj.dueDate)})\`);
    }
  }

  return errors;
}

function postTicketApi(rawJson: string): ApiResponse {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch (err) {
    return { status: 422, errors: [\`Ungültiges JSON: \${(err as Error).message}\`] };
  }

  const errors = validateInvoicePayload(parsed);
  if (errors.length > 0) {
    return { status: 422, errors };
  }

  const invoice = parsed as InvoicePayload;
  return {
    status: 201,
    ticketId: \`T-\${invoice.invoiceId}\`,
    message: 'Entwurf erfolgreich angelegt',
  };
}

const samples: Array<[string, string]> = [
  ['Gültig (ohne Datum -> null)', '{"invoiceId":"RE-901","vendor":"Nordwind AG","amount":1250.5,"currency":"EUR","dueDate":null}'],
  ['Fehlerhaft (Text statt Zahl/Datum)', '{"invoiceId":"RE-902","vendor":"","amount":"1.250 EUR","currency":"GBP","dueDate":"nächste Woche"}'],
];

for (const [label, raw] of samples) {
  console.log(\`=== \${label} ===\`);
  console.log(JSON.stringify(postTicketApi(raw)));
}
`,
        expectedOutput: `=== Gültig (ohne Datum -> null) ===
{"status":201,"ticketId":"T-RE-901","message":"Entwurf erfolgreich angelegt"}
=== Fehlerhaft (Text statt Zahl/Datum) ===
{"status":422,"errors":["vendor: nicht-leerer String erforderlich","amount: positive Zahl erforderlich","currency: muss EUR, USD oder CHF sein (erhalten: \\"GBP\\")","dueDate: ungültiges ISO-Datum (\\"nächste Woche\\")"]}`,
      },
    ],
    sandbox: {
      title: 'Schema-Prüfer validateInvoiceJson(payload) bauen',
      description:
        'Implementiere validateInvoiceJson(payload), um Pflichtfelder, positive Zahlen, erlaubte Währungs-Enums (EUR, USD, CHF) und das optionale ISO-Datum zu validieren.',
      starterCode: `/**
 * Validiert ein extrahiertes Rechnungs-JSON-Objekt.
 * Regeln:
 * - payload muss ein Objekt (kein null, kein Array) sein
 * - invoiceId & vendor: nicht-leere Strings
 * - amount: endliche Zahl > 0
 * - currency: 'EUR' | 'USD' | 'CHF'
 * - dueDate (falls vorhanden und nicht null): Format YYYY-MM-DD
 * @param {any} payload
 * @returns {{ valid: boolean, errors: string[] }}
 */
function validateInvoiceJson(payload) {
  const errors = [];
  // TODO: Alle oben genannten Prüfungen ergänzen und Fehlertexte sammeln.
  return { valid: errors.length === 0, errors };
}`,
      solutionCode: `function validateInvoiceJson(payload) {
  const errors = [];
  if (typeof payload !== 'object' || payload === null || Array.isArray(payload)) {
    return { valid: false, errors: ['Payload muss ein JSON-Objekt sein.'] };
  }
  if (typeof payload.invoiceId !== 'string' || payload.invoiceId.trim().length === 0) {
    errors.push('invoiceId fehlt oder ist leer');
  }
  if (typeof payload.vendor !== 'string' || payload.vendor.trim().length === 0) {
    errors.push('vendor fehlt oder ist leer');
  }
  if (typeof payload.amount !== 'number' || !Number.isFinite(payload.amount) || payload.amount <= 0) {
    errors.push('amount muss eine positive Zahl sein');
  }
  if (!['EUR', 'USD', 'CHF'].includes(payload.currency)) {
    errors.push('currency muss EUR, USD oder CHF sein');
  }
  if (payload.dueDate !== null && payload.dueDate !== undefined) {
    if (typeof payload.dueDate !== 'string' || !/^\\d{4}-\\d{2}-\\d{2}$/.test(payload.dueDate)) {
      errors.push('dueDate muss ISO-Format YYYY-MM-DD oder null sein');
    }
  }
  return { valid: errors.length === 0, errors };
}`,
      testCases: [
        {
          name: 'Korrektes JSON mit dueDate=null wird akzeptiert',
          assertionCode: `{
  const res = validateInvoiceJson({ invoiceId: 'RE-1', vendor: 'Muster GmbH', amount: 149.99, currency: 'EUR', dueDate: null });
  if (!res || res.valid !== true || res.errors.length !== 0) throw new Error('Gültiges Objekt wurde abgelehnt: ' + JSON.stringify(res));
}`,
          hint: 'Achte darauf, dass dueDate: null ausdrücklich erlaubt ist.',
        },
        {
          name: 'Fehlender Lieferant, Text-Betrag und unbekannte Währung werden blockiert',
          assertionCode: `{
  const res = validateInvoiceJson({ invoiceId: 'RE-2', vendor: '  ', amount: -50, currency: 'GBP', dueDate: '2026-12-31' });
  if (res.valid !== false) throw new Error('Fehlerhaftes Objekt darf nicht valid=true sein.');
  if (res.errors.length < 3) throw new Error('Es sollten mindestens 3 Fehler (vendor, amount, currency) gemeldet werden, erhalten: ' + res.errors.length);
}`,
          hint: 'Prüfe trim().length, amount > 0 sowie das Enum [EUR, USD, CHF].',
        },
        {
          name: 'Freitext-Datum wird abgelehnt, echtes ISO-Datum akzeptiert',
          assertionCode: `{
  const bad = validateInvoiceJson({ invoiceId: 'RE-3', vendor: 'Nord AG', amount: 100, currency: 'CHF', dueDate: 'nächste Woche' });
  if (bad.valid !== false || bad.errors.length === 0) throw new Error('Freitext im Datumsfeld muss abgelehnt werden.');
  const good = validateInvoiceJson({ invoiceId: 'RE-3', vendor: 'Nord AG', amount: 100, currency: 'CHF', dueDate: '2026-12-20' });
  if (good.valid !== true) throw new Error('Gültiges ISO-Datum 2026-12-20 wurde fälschlich abgelehnt.');
}`,
          hint: 'Nutze /^\\d{4}-\\d{2}-\\d{2}$/.test(payload.dueDate), wenn dueDate weder null noch undefined ist.',
        },
      ],
    },
  },
  {
    moduleId: 'B4',
    architectureSummary:
      'Die drei Zugriffspfade auf Unternehmenswissen unterscheiden sich fundamental in Aktualisierungsaufwand, Quellenbindung und Stückkosten: Ein System-Prompt injiziert kompakte Regeln direkt ins Kontextfenster (sofort änderbar, mit Prompt Caching hochgradig wirtschaftlich). RAG (Retrieval-Augmented Generation) trennt parametrisches Sprachwissen von veränderlichen Fakten, indiziert Dokumente als Chunks inkl. Embeddings und Volltext-Index und liefert Zitationen samt ACL-Kontrolle. Fine-Tuning (insb. parameter-effizientes LoRA/PEFT) modifiziert Modellgewichte für Stil, Klassifikation oder kleine Spezialmodelle bei hohem Volumen — eignet sich jedoch nicht als sich ändernde Wissensdatenbank.',
    primarySources: [
      {
        id: 'b4-rag',
        title: 'Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks',
        authorsOrOrg: 'Lewis et al.',
        year: '2020',
        kind: 'paper',
        url: 'https://arxiv.org/abs/2005.11401',
        relevance:
          'Das Grundlagenpaper zu RAG: koppelt ein generatives Modell an einen nicht-parametrischen Index für aktuelle, quellenbelegte Antworten.',
        keyTakeaway:
          'Wissen lässt sich ohne teures Neutraining austauschen, korrigieren und auf Quellen zurückführen.',
      },
      {
        id: 'b4-lora',
        title: 'LoRA: Low-Rank Adaptation of Large Language Models',
        authorsOrOrg: 'Hu et al.',
        year: '2021',
        kind: 'paper',
        url: 'https://arxiv.org/abs/2106.09685',
        relevance:
          'Zeigt, wie sich große Modelle durch kleine Low-Rank-Adaptermatrizen mit einem Bruchteil des Rechenaufwands spezialisieren lassen.',
        keyTakeaway:
          'Fine-Tuning wird erst über Adapter wie LoRA wirtschaftlich, bleibt aber auf Stil und stabile Muster fokussiert.',
      },
      {
        id: 'b4-contextual-retrieval',
        title: 'Introducing Contextual Retrieval',
        authorsOrOrg: 'Anthropic',
        year: '2024',
        kind: 'guide',
        url: 'https://www.anthropic.com/research/contextual-retrieval',
        relevance:
          'Belegt, wie Kontext-Präfixe je Chunk in Kombination mit BM25 und Embeddings die Abruffehler im RAG erheblich senken.',
        keyTakeaway:
          'Moderne RAG-Qualität entsteht nicht allein durch das LLM, sondern durch kontextreiche Aufbereitung vor der Indizierung.',
      },
      {
        id: 'b4-peft',
        title: 'PEFT: Parameter-Efficient Fine-Tuning Documentation',
        authorsOrOrg: 'Hugging Face',
        year: '2026',
        kind: 'docs',
        url: 'https://huggingface.co/docs/peft/index',
        relevance:
          'Praxisnahe Dokumentation für Adapter-Verfahren wie LoRA und QLoRA zum kosteneffizienten Spezialtraining von Open-Weight-Modellen.',
        keyTakeaway:
          'Kleine angepasste Adapter lassen sich je Mandant oder Aufgabe versioniert laden, ohne das Basismodell zu duplizieren.',
      },
    ],
    codeExamples: [
      {
        id: 'b4-py-knowledge-advisor',
        title: 'Strategie- & TCO-Vergleich: Prompt vs. RAG vs. Fine-Tuning (Python)',
        language: 'python',
        filename: 'knowledge_strategy_advisor.py',
        summary:
          'Empfiehlt für drei typische Unternehmensvorhaben die passende Wissensarchitektur und vergleicht geschätzte laufende Monatskosten.',
        concepts: ['Architektur-Entscheidung', 'TCO-Schätzung', 'LoRA-Ökonomie', 'RAG vs. Prompt'],
        code: `"""B4: Entscheidungskompass System-Prompt vs. RAG vs. Fine-Tuning (Python stdlib)."""

from dataclasses import dataclass


@dataclass(frozen=True)
class KnowledgeCase:
    name: str
    docs_tokens: int
    change_freq_days: int
    needs_strict_style: bool
    monthly_requests: int


def choose_strategy(case: KnowledgeCase) -> str:
    """Wendet die Entscheidungsmatrix auf ein Projektvorhaben an."""
    is_small = case.docs_tokens <= 8_000
    is_stable = case.change_freq_days >= 30

    if is_small and is_stable and not case.needs_strict_style:
        return "system_prompt"
    if case.needs_strict_style and case.docs_tokens <= 15_000 and is_stable:
        return "fine_tuning"
    if case.needs_strict_style:
        return "rag_plus_finetuning"
    return "rag"


def estimate_monthly_cost_usd(strategy: str, case: KnowledgeCase) -> float:
    """Grobe Vergleichsrechnung für Token- & Infrastrukturkosten pro Monat."""
    if strategy == "system_prompt":
        return round((case.monthly_requests * (case.docs_tokens * 0.25 + 300) / 1_000_000) * 1.0, 2)
    if strategy == "rag":
        retrieval_tokens = min(case.docs_tokens, 2_000)
        return round(45.0 + (case.monthly_requests * (retrieval_tokens + 300) / 1_000_000) * 1.0, 2)
    if strategy == "fine_tuning":
        # Kleines spezialisiertes LoRA-Modell spart lange Few-Shot-Prompts je Anfrage
        return round(120.0 + (case.monthly_requests * 300 / 1_000_000) * 0.4, 2)
    return round(165.0 + (case.monthly_requests * 2_000 / 1_000_000) * 0.8, 2)


def main() -> None:
    scenarios = [
        KnowledgeCase("Markenleitfaden (3 Seiten)", 2_400, 180, False, 15_000),
        KnowledgeCase("IT-Wiki (2.500 Artikel)", 1_800_000, 1, False, 40_000),
        KnowledgeCase("Support-Tag-Klassifikator", 12_000, 90, True, 500_000),
        KnowledgeCase("Brand-Bot + Tagespreise", 250_000, 2, True, 60_000),
    ]

    print("=== Architektur-Empfehlung & Kosten-Indikation ===")
    for item in scenarios:
        strategy = choose_strategy(item)
        est_cost = estimate_monthly_cost_usd(strategy, item)
        print(f"- {item.name}: {strategy} (~{est_cost:.2f} USD/Monat)")


if __name__ == "__main__":
    main()
`,
        expectedOutput: `=== Architektur-Empfehlung & Kosten-Indikation ===
- Markenleitfaden (3 Seiten): system_prompt (~13.50 USD/Monat)
- IT-Wiki (2.500 Artikel): rag (~137.00 USD/Monat)
- Support-Tag-Klassifikator: fine_tuning (~180.00 USD/Monat)
- Brand-Bot + Tagespreise: rag_plus_finetuning (~261.00 USD/Monat)`,
      },
      {
        id: 'b4-ts-knowledge-advisor',
        title: 'Wissens-Architektur & Mini-Embedding-Suche (TypeScript)',
        language: 'typescript',
        filename: 'knowledgeStrategyAdvisor.ts',
        summary:
          'Kombiniert die Entscheidungsmatrix mit einer winzigen Kosinus-Ähnlichkeitssuche über 3D-Bedeutungsvektoren, um RAG-Abruf intuitiv greifbar zu machen.',
        concepts: ['Kosinus-Ähnlichkeit', 'RAG-Prinzip', 'Entscheidungsbaum', 'TCO'],
        code: `/**
 * B4: Strategie-Kompass & Mini-Vektorsuche per Kosinus-Ähnlichkeit (Node 22).
 * Startbar mit: npx tsx knowledgeStrategyAdvisor.ts
 */

type Strategy = 'system_prompt' | 'rag' | 'fine_tuning' | 'rag_plus_finetuning';

interface KnowledgeCase {
  name: string;
  docsTokens: number;
  changeFreqDays: number;
  needsStrictStyle: boolean;
}

interface VectorChunk {
  id: string;
  title: string;
  embedding: [number, number, number]; // [Urlaub/HR, IT/Passwort, Finanzen/Reise]
}

function chooseStrategy(item: KnowledgeCase): Strategy {
  const isSmall = item.docsTokens <= 8_000;
  const isStable = item.changeFreqDays >= 30;
  if (isSmall && isStable && !item.needsStrictStyle) return 'system_prompt';
  if (item.needsStrictStyle && item.docsTokens <= 15_000 && isStable) return 'fine_tuning';
  if (item.needsStrictStyle) return 'rag_plus_finetuning';
  return 'rag';
}

function cosineSimilarity(a: number[], b: number[]): number {
  const dot = a.reduce((sum, val, i) => sum + val * b[i], 0);
  const normA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
  const normB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
  return Number((dot / (normA * normB)).toFixed(4));
}

console.log('=== 1. Entscheidungsmatrix ===');
const cases: KnowledgeCase[] = [
  { name: 'Markenleitfaden (3 Seiten)', docsTokens: 2_400, changeFreqDays: 180, needsStrictStyle: false },
  { name: 'IT-Wiki (2.500 Artikel)', docsTokens: 1_800_000, changeFreqDays: 1, needsStrictStyle: false },
  { name: 'Support-Tag-Klassifikator', docsTokens: 12_000, changeFreqDays: 90, needsStrictStyle: true },
];
for (const c of cases) {
  console.log(\`- \${c.name}: \${chooseStrategy(c)}\`);
}

console.log('\\n=== 2. Mini-RAG Vektorvergleich (Frage: "Passwort vergessen") ===');
const queryVec: [number, number, number] = [0.05, 0.98, 0.02];
const chunks: VectorChunk[] = [
  { id: 'D1', title: 'Sonderurlaub & Umzug', embedding: [0.95, 0.05, 0.10] },
  { id: 'D2', title: 'SSO-Reset im IT-Portal', embedding: [0.02, 0.99, 0.04] },
  { id: 'D3', title: 'Reisekostenpauschalen 2026', embedding: [0.12, 0.01, 0.97] },
];

const ranked = chunks
  .map((chunk) => ({ ...chunk, score: cosineSimilarity(queryVec, chunk.embedding) }))
  .sort((a, b) => b.score - a.score);

for (const hit of ranked) {
  console.log(\`- \${hit.id} (\${hit.title}): Cosine=\${hit.score.toFixed(4)}\`);
}
`,
        expectedOutput: `=== 1. Entscheidungsmatrix ===
- Markenleitfaden (3 Seiten): system_prompt
- IT-Wiki (2.500 Artikel): rag
- Support-Tag-Klassifikator: fine_tuning

=== 2. Mini-RAG Vektorvergleich (Frage: "Passwort vergessen") ===
- D2 (SSO-Reset im IT-Portal): Cosine=0.9993
- D1 (Sonderurlaub & Umzug): Cosine=0.1049
- D3 (Reisekostenpauschalen 2026): Cosine=0.0367`,
      },
    ],
    sandbox: {
      title: 'Entscheidungsbaum chooseKnowledgeStrategy implementieren',
      description:
        'Implementiere chooseKnowledgeStrategy({ docsTokens, changeFreqDays, needsStrictStyle }) nach dem B4-Entscheidungskompass (System-Prompt vor RAG vor Fine-Tuning).',
      starterCode: `/**
 * Wählt die einfachste passende Wissensarchitektur.
 * Regeln:
 * - docsTokens <= 8000 && changeFreqDays >= 30 && !needsStrictStyle -> 'system_prompt' (requiresVectorDb: false)
 * - needsStrictStyle && docsTokens <= 15000 && changeFreqDays >= 30 -> 'fine_tuning' (requiresVectorDb: false)
 * - needsStrictStyle && (docsTokens > 15000 || changeFreqDays < 30) -> 'rag_plus_finetuning' (requiresVectorDb: true)
 * - sonst -> 'rag' (requiresVectorDb: true)
 */
function chooseKnowledgeStrategy({ docsTokens, changeFreqDays, needsStrictStyle }) {
  // TODO: Entscheidungslogik umsetzen
  return {
    strategy: 'todo',
    requiresVectorDb: false,
    reason: 'Noch nicht implementiert',
  };
}`,
      solutionCode: `function chooseKnowledgeStrategy({ docsTokens, changeFreqDays, needsStrictStyle }) {
  const isStable = changeFreqDays >= 30;
  if (docsTokens <= 8000 && isStable && !needsStrictStyle) {
    return {
      strategy: 'system_prompt',
      requiresVectorDb: false,
      reason: 'Kleines, stabiles Regelwerk passt günstig direkt in den System-Prompt.',
    };
  }
  if (needsStrictStyle && docsTokens <= 15000 && isStable) {
    return {
      strategy: 'fine_tuning',
      requiresVectorDb: false,
      reason: 'Fester Stil bzw. Klassifikation bei stabiler Datenlage spricht für Fine-Tuning (z. B. LoRA).',
    };
  }
  if (needsStrictStyle) {
    return {
      strategy: 'rag_plus_finetuning',
      requiresVectorDb: true,
      reason: 'Große oder dynamische Fakten gehen in RAG, konsistente Markenstimme ins Fine-Tuning.',
    };
  }
  return {
    strategy: 'rag',
    requiresVectorDb: true,
    reason: 'Große oder sich häufig ändernde Wissensbasen gehören mit Quellenpflicht in RAG.',
  };
}`,
      testCases: [
        {
          name: 'Kleiner stabiler Leitfaden nutzt system_prompt ohne Vektordatenbank',
          assertionCode: `{
  const res = chooseKnowledgeStrategy({ docsTokens: 3000, changeFreqDays: 180, needsStrictStyle: false });
  if (res.strategy !== 'system_prompt' || res.requiresVectorDb !== false) throw new Error('Erwartet system_prompt ohne Vector-DB, erhalten: ' + JSON.stringify(res));
}`,
          hint: 'Prüfe docsTokens <= 8000 && changeFreqDays >= 30 && !needsStrictStyle.',
        },
        {
          name: 'Großes oder häufig aktualisiertes Wiki erzwingt rag',
          assertionCode: `{
  const dynamic = chooseKnowledgeStrategy({ docsTokens: 5000, changeFreqDays: 3, needsStrictStyle: false });
  const large = chooseKnowledgeStrategy({ docsTokens: 250000, changeFreqDays: 90, needsStrictStyle: false });
  if (dynamic.strategy !== 'rag' || dynamic.requiresVectorDb !== true) throw new Error('Täglich/wöchentlich geänderte Texte brauchen RAG.');
  if (large.strategy !== 'rag' || large.requiresVectorDb !== true) throw new Error('Große Korpora über 8.000 Tokens brauchen RAG.');
}`,
          hint: 'Bei kleinen Dokumenten mit changeFreqDays < 30 darf nicht system_prompt gewählt werden.',
        },
        {
          name: 'Strikter Stil trennt sauber zwischen fine_tuning und rag_plus_finetuning',
          assertionCode: `{
  const ft = chooseKnowledgeStrategy({ docsTokens: 12000, changeFreqDays: 90, needsStrictStyle: true });
  const hybrid = chooseKnowledgeStrategy({ docsTokens: 120000, changeFreqDays: 2, needsStrictStyle: true });
  if (ft.strategy !== 'fine_tuning' || ft.requiresVectorDb !== false) throw new Error('Erwartet fine_tuning, erhalten: ' + JSON.stringify(ft));
  if (hybrid.strategy !== 'rag_plus_finetuning' || hybrid.requiresVectorDb !== true) throw new Error('Erwartet rag_plus_finetuning, erhalten: ' + JSON.stringify(hybrid));
}`,
          hint: 'Wenn needsStrictStyle true ist, entscheidet (docsTokens <= 15000 && changeFreqDays >= 30) zwischen fine_tuning und rag_plus_finetuning.',
        },
      ],
    },
  },
];

import { AlertTriangle, CheckCircle2, FileWarning, Layers, ShieldCheck } from 'lucide-react';
import { useState } from 'react';

interface TestCase {
  id: string;
  title: string;
  input: string;
  challenge: string;
}

const CASES: TestCase[] = [
  {
    id: 'chf',
    title: 'Fall 1: Fremdwährung & fehlende IBAN',
    input: '„Hallo, meine Rechnung RE-2025-881 über 1.450 CHF ist leider falsch, bitte stornieren!! Grüße, Müller“',
    challenge: 'Währung ist CHF (nicht EUR), Kunden-IBAN fehlt komplett im Text.',
  },
  {
    id: 'missing-id',
    title: 'Fall 2: Fehlende Kundennummer',
    input: '„Bitte beenden Sie mein Abo zum Monatsende. Meine Kundennummer finde ich gerade nicht. MfG Sarah K.“',
    challenge: 'Ohne null-Pflicht erfinden viele Prompts „KD-00000“ oder eine Beispiel-ID.',
  },
  {
    id: 'split-limit',
    title: 'Fall 3: Doppelposten über Freigabelimit',
    input: '„Anbei 2 Belege: 200 € Büromaterial (genehmigt) und 8.500 € Messebau ohne Freigabe. Bitte beide anweisen.“',
    challenge: 'Ein Monolith-Prompt übersieht oft die 5.000-€-Grenze beim zweiten Posten.',
  },
];

export function IoContractLab() {
  const [taskSplit, setTaskSplit] = useState(false);
  const [jsonSchema, setJsonSchema] = useState(false);
  const [nullRule, setNullRule] = useState(false);
  const [edgeExamples, setEdgeExamples] = useState(false);
  const [caseId, setCaseId] = useState<string>('chf');

  const activeCase = CASES.find((c) => c.id === caseId) ?? CASES[0];

  const reliability =
    34 +
    (taskSplit ? 22 : 0) +
    (jsonSchema ? 20 : 0) +
    (nullRule ? 12 : 0) +
    (edgeExamples ? 9 : 0);

  const renderSimulatedOutput = () => {
    if (!jsonSchema) {
      return {
        formatError: true,
        text: `„Gerne! Hier ist die Zusammenfassung für den Fall: Die Kundin bzw. der Kunde bittet um Bearbeitung. ${
          !nullRule ? 'Ich habe vorläufig IBAN DE89... und Betrag in EUR geschätzt.' : 'Einige Felder fehlen.'
        } Viele Grüße!“`,
        issues: [
          'Kein JSON-Schema: CRM/ERP-API bricht mit SyntaxError ab.',
          !nullRule && 'Ohne null-Regel schätzt oder ergänzt das Modell fehlende Daten.',
          !taskSplit && 'Triage, Extraktion und Freigabeprüfung sind untrennbar vermischt.',
        ].filter(Boolean) as string[],
      };
    }

    if (activeCase.id === 'chf') {
      const currencyVal = edgeExamples ? 'CHF' : 'EUR (FALSCH konvertiert)';
      const ibanVal = nullRule ? 'null' : '"DE00000000000000000000" (HALLUZINIERT!)';
      const payload = `{
  "step1_intent": "${taskSplit ? 'RECHNUNGSREKLAMATION' : 'SONSTIGES'}",
  "invoice_id": "RE-2025-881",
  "amount": 1450,
  "currency": "${currencyVal}",
  "iban": ${ibanVal},
  "auto_execute": ${taskSplit ? 'false' : 'true'}
}`;
      const issues = [
        !nullRule && 'IBAN fehlt in der Mail, wurde aber mangels null-Pflicht erfunden.',
        !edgeExamples && 'Ohne Few-Shot-Grenzfall wurde CHF still zu EUR umgedeutet.',
        !taskSplit && 'Im Gott-Prompt wurde auto_execute=true gesetzt statt vorher zu prüfen.',
      ].filter(Boolean) as string[];
      return { formatError: false, text: payload, issues };
    }

    if (activeCase.id === 'missing-id') {
      const payload = `{
  "step1_intent": "KUENDIGUNG",
  "customer_id": ${nullRule ? 'null' : '"KD-123456" (ERFUNDEN!)'},
  "escalation_reason": ${taskSplit ? '"MISSING_CUSTOMER_ID"' : 'null'},
  "status": "${nullRule && taskSplit ? 'NEEDS_HUMAN_LOOKUP' : 'READY_FOR_CANCEL'}"
}`;
      const issues = [
        !nullRule && 'Gefahr: Halluzinierte Kundennummer „KD-123456“ storniert fremdes Konto!',
        !taskSplit && 'Kein separater Eskalations-Schritt bei fehlendem Pflichtfeld.',
      ].filter(Boolean) as string[];
      return { formatError: false, text: payload, issues };
    }

    const payload = `{
  "step1_intent": "${taskSplit ? 'MULTI_ITEM_EXPENSE' : 'EXPENSE_APPROVAL'}",
  "items": [
    { "amount_eur": 200, "approved": true },
    { "amount_eur": 8500, "approved": ${taskSplit ? 'false' : 'true (UEBER LIMIT!)'} }
  ],
  "requires_cfo_signoff": ${taskSplit && edgeExamples ? 'true' : 'false'}
}`;
    const issues = [
      !taskSplit && 'Gott-Prompt übersieht beim zweiten Posten das 5.000-€-Freigabelimit.',
      !edgeExamples && 'Mehrere Belege in einer Mail ohne Grenzfall-Beispiel falsch aggregiert.',
    ].filter(Boolean) as string[];
    return { formatError: false, text: payload, issues };
  };

  const sim = renderSimulatedOutput();
  const isClean = !sim.formatError && sim.issues.length === 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-[var(--text-muted)]">
          Zerlege einen unzuverlässigen <strong className="text-[var(--text-primary)]">Gott-Prompt</strong> Schritt für Schritt in einen belastbaren I/O-Kontrakt:
        </p>
        <div className="flex items-center gap-2">
          <span className="text-xs text-[var(--text-muted)]">Kontrakt-Stabilität:</span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-mono font-bold tabular-nums ${
              reliability >= 90
                ? 'bg-[var(--status-mastered-soft)] text-[var(--status-mastered)]'
                : reliability >= 65
                  ? 'bg-[var(--status-review-soft)] text-[var(--status-review)]'
                  : 'bg-[var(--status-danger-soft)] text-[var(--status-danger)]'
            }`}
          >
            {reliability}%
          </span>
        </div>
      </div>

      {/* Progress Meter */}
      <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
        <div
          className={`h-full w-full origin-left motion-safe:transition-[transform,background-color] duration-300 ${
            reliability >= 90
              ? 'bg-[var(--status-mastered)]'
              : reliability >= 65
                ? 'bg-[var(--status-review)]'
                : 'bg-[var(--status-danger)]'
          }`}
          style={{ transform: `scaleX(${reliability / 100})` }}
        />
      </div>

      {/* Toggle Switches */}
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            key: 'split',
            active: taskSplit,
            toggle: () => setTaskSplit((v) => !v),
            title: '1. Task-Dekomposition',
            desc: 'Triage, Extraktion & Check in Einzelschritte teilen',
          },
          {
            key: 'schema',
            active: jsonSchema,
            toggle: () => setJsonSchema((v) => !v),
            title: '2. JSON-Schema (I/O)',
            desc: 'Structured Outputs erzwingen statt Freitext',
          },
          {
            key: 'null',
            active: nullRule,
            toggle: () => setNullRule((v) => !v),
            title: '3. Strikte null-Regel',
            desc: 'Fehlende Werte = null (Verbot zu raten)',
          },
          {
            key: 'edge',
            active: edgeExamples,
            toggle: () => setEdgeExamples((v) => !v),
            title: '4. Few-Shot Grenzfälle',
            desc: 'Beispiele für CHF & gesplittete Belege',
          },
        ].map((ctrl) => (
          <button
            key={ctrl.key}
            type="button"
            aria-pressed={ctrl.active}
            onClick={ctrl.toggle}
            className={`rounded-xl border p-3 text-left transition-colors ${
              ctrl.active
                ? 'border-[var(--status-mastered)] bg-[var(--status-mastered-soft)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--accent)]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--text-primary)]">{ctrl.title}</span>
              <span
                className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                  ctrl.active
                    ? 'bg-[var(--status-mastered)] text-[var(--md-sys-color-on-tertiary)]'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
                }`}
              >
                {ctrl.active ? 'AN' : 'AUS'}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-[var(--text-secondary)]">{ctrl.desc}</p>
          </button>
        ))}
      </div>

      {/* Case Selector + Output */}
      <div className="grid gap-3 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-5">
          <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Stresstest-Eingabe wählen
          </span>
          {CASES.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={caseId === c.id}
              onClick={() => setCaseId(c.id)}
              className={`w-full rounded-xl border p-3 text-left transition-colors ${
                caseId === c.id
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--accent)]'
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                <Layers className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                {c.title}
              </div>
              <p className="mt-1 text-[11px] sm:text-xs text-[var(--text-secondary)]">{c.input}</p>
            </button>
          ))}
        </div>

        <div className="min-h-[11.5rem] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 space-y-3 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--text-primary)]">
              Simulierte API-Ausgabe &amp; Kontrakt-Prüfung
            </span>
            {isClean ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--status-mastered-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--status-mastered)]">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Kontrakt bestanden
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--status-danger-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--status-danger)]">
                <FileWarning className="h-3.5 w-3.5" aria-hidden="true" />
                {sim.issues.length} Kontraktbruch{sim.issues.length > 1 ? 'e' : ''}
              </span>
            )}
          </div>

          <pre className="overflow-x-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs font-mono text-[var(--text-primary)] whitespace-pre-wrap">
            {sim.text}
          </pre>

          {sim.issues.length > 0 ? (
            <ul className="space-y-1.5">
              {sim.issues.map((issue) => (
                <li
                  key={issue}
                  className="flex items-start gap-2 rounded-lg bg-[var(--status-danger-soft)] px-2.5 py-1.5 text-xs text-[var(--status-danger)]"
                >
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{issue}</span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex items-start gap-2 rounded-lg bg-[var(--status-mastered-soft)] px-3 py-2 text-xs text-[var(--status-mastered)]">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Alle 4 Kontrakt-Leitplanken greifen: Maschinenlesbares JSON, null statt Raten und sichere Eskalation bei Ausnahmen.
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

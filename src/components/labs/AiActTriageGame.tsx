import { CheckCircle2, RotateCcw, Scale, XCircle } from 'lucide-react';
import { useState } from 'react';

type RiskClass = 'unacceptable' | 'high' | 'limited' | 'minimal';

interface ComplianceCase {
  id: string;
  title: string;
  scenario: string;
  expected: RiskClass;
  dachAddon: string;
  explanation: string;
}

const RISK_LABELS: Record<RiskClass, string> = {
  unacceptable: 'Verboten (Art. 5)',
  high: 'Hochrisiko (Anhang III)',
  limited: 'Begrenzt (Transparenz Art. 50)',
  minimal: 'Minimales Risiko',
};

const CASES: ComplianceCase[] = [
  {
    id: 'g1-emotion',
    title: 'Fall 1: Kamera-Stimmungsscan im Callcenter',
    scenario: 'Eine KI analysiert per Webcam Mimik und Tonfall von Support-Mitarbeitenden im Großraumbüro, um Stress-Peaks im Teamdashboard anzuzeigen.',
    expected: 'unacceptable',
    dachAddon: 'Art. 5 Abs. 1 lit. f EU AI Act + § 87 Abs. 1 Nr. 6 BetrVG',
    explanation: 'Emotionserkennung am Arbeitsplatz ist seit 2025 ausdrücklich verboten (außer für strikt medizinische/Sicherheitszwecke) — sofortiges Projektaus!',
  },
  {
    id: 'g1-hr',
    title: 'Fall 2: Bewerber-Screening & CV-Ranking',
    scenario: 'Ein HR-Agent liest 400 Bewerbungen je Stelle, vergibt Eignungs-Scores (0–100) und lädt die Top-15 automatisch zum Erstgespräch.',
    expected: 'high',
    dachAddon: 'Anhang III Nr. 4 (ab 02.12.2027, Digital Omnibus) + Betriebsrat + DSGVO Art. 22',
    explanation: 'Recruiting & Arbeitsplatzzugang sind Hochrisiko nach Anhang III (durch das Digital Omnibus on AI vom 27.07.2026 auf den 02.12.2027 terminiert): Konformitätsbewertung, Human Oversight, Bias-Logs und volle Betriebsrats-Mitbestimmung planen.',
  },
  {
    id: 'g1-chatbot',
    title: 'Fall 3: Öffentlicher Kundenservice-Chatbot',
    scenario: 'Ein Web-Assistent beantwortet Produktfragen auf der Unternehmensseite und leitet komplexe Reklamationen per Ticket weiter.',
    expected: 'limited',
    dachAddon: 'Transparenzpflicht Art. 50 (seit 02.08.2026) + AVV für Chatdaten',
    explanation: 'Kunden müssen klar erkennen, dass sie mit einer KI kommunizieren („Du chattest mit unserem KI-Assistenten“). Diese Art.-50-Pflicht gilt seit 02.08.2026; kein Hochrisiko-Anhang.',
  },
  {
    id: 'g1-typo',
    title: 'Fall 4: Rechtschreib- & Tonalitäts-Politur im Katalog',
    scenario: 'Ein Batch-Skript korrigiert Rechtschreibfehler und fehlende Satzzeichen in 3.000 technischen Ersatzteil-Beschreibungen (keine Kundendaten).',
    expected: 'minimal',
    dachAddon: 'Kein Personenbezug · Standard-IT-Freigabe genügt',
    explanation: 'Reine Textpolitur ohne Personenbezug oder Rechtewirkung fällt unter minimales Risiko — schlanke Umsetzung ohne Hochrisiko-Bürokratie!',
  },
  {
    id: 'g1-credit',
    title: 'Fall 5: Automatisiertes Ratenkauf-Scoring (B2C)',
    scenario: 'Ein KI-Modell bewertet im Checkout, ob Privatkunden auf Rechnung/Raten kaufen dürfen, und lehnt riskante Käufer vollautomatisch ab.',
    expected: 'high',
    dachAddon: 'Anhang III Nr. 5b (ab 02.12.2027, Digital Omnibus) + DSGVO Art. 22',
    explanation: 'Kreditwürdigkeitsprüfung für Privatpersonen ist Hochrisiko (Anhang III, verpflichtend ab 02.12.2027) — erfordert nachvollziehbare Begründbarkeit, Qualitätsmanagement und Einspruchsmöglichkeit für Menschen.',
  },
];

export function AiActTriageGame() {
  const [answers, setAnswers] = useState<Record<string, RiskClass>>({});
  const answered = Object.keys(answers).length;
  const score = CASES.filter((c) => answers[c.id] === c.expected).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-medium text-[var(--text-primary)]">
            EU AI Act &amp; DACH-Compliance-Triage: Ordne 5 reale KI-Vorhaben korrekt ein
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            Schütze das Unternehmen vor verbotenen Praktiken und zeige gleich, wann Bürokratie wirklich nötig ist.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1 text-xs font-mono font-semibold tabular-nums">
            <Scale className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
            {score}/{CASES.length}
          </span>
          <button
            type="button"
            disabled={answered === 0}
            onClick={() => setAnswers({})}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {CASES.map((item) => {
          const picked = answers[item.id];
          const isCorrect = picked === item.expected;

          return (
            <div
              key={item.id}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 space-y-2.5"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-semibold text-[var(--text-primary)]">{item.title}</span>
                  <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">{item.scenario}</p>
                </div>
                {picked && (
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      isCorrect
                        ? 'bg-[var(--status-mastered-soft)] text-[var(--status-mastered)]'
                        : 'bg-[var(--status-danger-soft)] text-[var(--status-danger)]'
                    }`}
                  >
                    {isCorrect ? <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> : <XCircle className="h-3.5 w-3.5" aria-hidden="true" />}
                    {isCorrect ? 'Richtig eingestuft' : RISK_LABELS[item.expected]}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {(['unacceptable', 'high', 'limited', 'minimal'] as const).map((opt) => {
                  const selected = picked === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setAnswers((p) => ({ ...p, [item.id]: opt }))}
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        selected
                          ? opt === item.expected
                            ? 'border-[var(--status-mastered)] bg-[var(--status-mastered-soft)] text-[var(--status-mastered)]'
                            : 'border-[var(--status-danger)] bg-[var(--status-danger-soft)] text-[var(--status-danger)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent)]'
                      }`}
                    >
                      {RISK_LABELS[opt]}
                    </button>
                  );
                })}
              </div>

              {picked && (
                <div className="rounded-lg bg-[var(--bg-surface)] p-2.5 text-xs space-y-1 border border-[var(--border-subtle)]">
                  <div className="font-mono text-[11px] font-semibold text-[var(--accent)]">
                    DACH-Checkliste: {item.dachAddon}
                  </div>
                  <p className="text-[var(--text-secondary)]">{item.explanation}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

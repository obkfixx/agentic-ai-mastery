import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { useState } from 'react';

type StrategyOption = 'buy' | 'orchestrate' | 'ml' | 'reject';

interface PitchCase {
  id: string;
  department: string;
  pitch: string;
  volume: string;
  dataState: string;
  expected: StrategyOption;
  rationale: string;
}

const LABELS: Record<StrategyOption, string> = {
  buy: 'Buy (Standard-SaaS)',
  orchestrate: 'Orchestrate (KI + Workflow)',
  ml: 'Klassisches ML / Code',
  reject: 'Stoppen / Daten fixen',
};

const PITCHES: PitchCase[] = [
  {
    id: 'erp-ocr',
    department: 'Buchhaltung',
    pitch: 'Wir wollen ein eigenes Multi-Agent-System bauen, um Eingangsrechnungen aus PDFs auszulesen und 3-Way-Match im ERP zu machen.',
    volume: '1.800 Belege/Monat',
    dataState: 'Bestehendes ERP bietet DATEV/OCR-Modul per Klick für 290 €/Monat.',
    expected: 'buy',
    rationale: 'Commodity-Standard! Ein eigener KI-Bau verbrennt Entwicklungsbudget ohne Wettbewerbsvorteil — aktivierbares SaaS-Feature gewinnt sofort.',
  },
  {
    id: 'support-routing',
    department: 'B2B-Kundenservice',
    pitch: 'Eingehende Reklamations-Mails kategorisieren, Vertragsstatus aus CRM holen und Antwortentwurf für Agenten vorbereiten.',
    volume: '4.500 Tickets/Monat · Ø 9 Min. Copy-Paste',
    dataState: 'Gepflegtes CRM + aktuelle PDF-SLAs vorhanden.',
    expected: 'orchestrate',
    rationale: 'Klassischer Workflow-Bottleneck: Unstrukturierter Text trifft auf saubere Systemdaten. Mit HITL-Entwurf entsteht sofort messbarer Zeithebel.',
  },
  {
    id: 'sales-forecast',
    department: 'Vertriebscontrolling',
    pitch: 'Ein großes Sprachmodell soll aus 5 Jahre alten SAP-Umsatzspalten den Quartals-Forecast berechnen.',
    volume: '1x monatlich · 120.000 Tabellenzeilen',
    dataState: 'Saubere numerische Zeitreihen in Snowflake/SAP.',
    expected: 'ml',
    rationale: 'Reine Zahlen-Zeitreihen sind kein LLM-Fall: Klassisches Tabular-ML (z. B. XGBoost) ist genauer, günstiger und reproduzierbar.',
  },
  {
    id: 'dirty-sharepoint',
    department: 'Wissensmanagement',
    pitch: 'Chatbot für den Außendienst auf 3 alten SharePoint-Laufwerken mit 15.000 unsortierten PDFs (ohne Berechtigungskonzept).',
    volume: '350 Außendienstler',
    dataState: '40 % veraltete Preislisten + geheime Kalkulationen im selben Ordner.',
    expected: 'reject',
    rationale: 'Garbage In, Garbage Out & ACL-Risiko! Ohne vorherige Datenbereinigung und RBAC-Tagging produziert der Bot teure Falschauskünfte.',
  },
  {
    id: 'rfp-precheck',
    department: 'Einkauf & Recht',
    pitch: 'Pflichtklauseln in Lieferanten-Angeboten gegen unsere 12 Prüffragen abgleichen und Abweichungen für den Juristen markieren.',
    volume: '90 Verträge/Monat · Ø 35 Min. Vorprüfung',
    dataState: 'Klare Checkliste + historische Vergleichsverträge liegen vor.',
    expected: 'orchestrate',
    rationale: 'Hohe Lesezeit, klarer Kriterienkatalog und Mensch behält die Freigabe (HITL) — perfektes Orchestrate-Szenario.',
  },
];

export function UseCaseTriageLab() {
  const [picks, setPicks] = useState<Record<string, StrategyOption>>({});
  const answered = Object.keys(picks).length;
  const score = PITCHES.filter((p) => picks[p.id] === p.expected).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-medium text-[var(--text-primary)]">
            Q1-Budget-Board: Entscheide als Portfolio-Lead über 5 Fachbereichs-Pitches
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            Trenne echte Bottlenecks von Hype, SaaS-Commodities und mangelnder Daten-Readiness.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1 text-xs font-mono font-semibold tabular-nums">
            Score: {score}/{PITCHES.length}
          </span>
          <button
            type="button"
            disabled={answered === 0}
            onClick={() => setPicks({})}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {PITCHES.map((item, idx) => {
          const picked = picks[item.id];
          const isCorrect = picked === item.expected;

          return (
            <div
              key={item.id}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 space-y-2.5"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-mono text-[var(--text-muted)]">
                    Pitch {idx + 1} · {item.department} · {item.volume}
                  </span>
                  <p className="mt-0.5 text-sm font-semibold text-[var(--text-primary)]">{item.pitch}</p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    <strong>Datenlage:</strong> {item.dataState}
                  </p>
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
                    {isCorrect ? 'Richtige Board-Wahl' : `Optimal: ${LABELS[item.expected]}`}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {(['buy', 'orchestrate', 'ml', 'reject'] as const).map((opt) => {
                  const selected = picked === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setPicks((prev) => ({ ...prev, [item.id]: opt }))}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                        selected
                          ? opt === item.expected
                            ? 'border-[var(--status-mastered)] bg-[var(--status-mastered-soft)] text-[var(--status-mastered)]'
                            : 'border-[var(--status-danger)] bg-[var(--status-danger-soft)] text-[var(--status-danger)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent)]'
                      }`}
                    >
                      {LABELS[opt]}
                    </button>
                  );
                })}
              </div>

              {picked && (
                <p className="text-xs leading-relaxed text-[var(--text-secondary)] border-t border-[var(--border-subtle)] pt-2">
                  {item.rationale}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {answered === PITCHES.length && (
        <div className="rounded-xl border border-[var(--accent)] bg-[var(--accent-soft)] p-3 text-xs text-[var(--accent)]">
          <strong>Lenkungsausschuss-Fazit ({score}/5):</strong>{' '}
          {score >= 4
            ? 'Exzellentes Portfolio-Gespür — du vermeidest teuren Eigenbau bei Commodities und schützt Budgets vor unfertigen Daten.'
            : 'Tipp: Prüfe zuerst immer (1) Gibt es das schon als SaaS-Feature? (2) Ist die Datenbasis sauber? Erst dann lohnt KI-Orchestrierung.'}
        </div>
      )}
    </div>
  );
}

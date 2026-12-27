import { BarChart3, CheckCircle2, RotateCcw, Sparkles, Terminal, XCircle } from 'lucide-react';
import { useState } from 'react';

interface TaskItem {
  id: string;
  task: string;
  context: string;
  expected: 'code' | 'ml' | 'ai' | 'hybrid';
  explanation: string;
}

const TASKS: TaskItem[] = [
  {
    id: 't1',
    task: '19 % Mehrwertsteuer auf 1.420,00 € Netto berechnen',
    context: 'Eingangsrechnung im ERP verbuchen',
    expected: 'code',
    explanation:
      'Eindeutige Formel ohne Sprach-Unsicherheit. Klassischer Code rechnet immer auf den Cent genau und kostet praktisch null.',
  },
  {
    id: 't2',
    task: '400 unstrukturierte Kunden-E-Mails nach Thema & Dringlichkeit vorsortieren',
    context: 'Support-Postfach mit Tippfehlern und freiem Text',
    expected: 'ai',
    explanation:
      'Freie Alltagssprache voller Varianten lässt sich nicht sinnvoll mit starren Stichwort-Regeln erfassen — typische LLM-Stärke.',
  },
  {
    id: 't3',
    task: 'Vertrags-PDFs auslesen, Kündigungsfristen finden und Frist-Kalender prüfen',
    context: '120 Lieferantenverträge mit abweichenden Layouts',
    expected: 'hybrid',
    explanation:
      'Ideal im Hybrid-Sandwich: KI liest die Textpassage ins JSON-Format, klassischer Code berechnet daraus das genaue Stichtagsdatum und prüft Alarme.',
  },
  {
    id: 't4',
    task: 'Prüfen, ob eine Rechnungsnummer schon in der Buchhaltung existiert',
    context: 'Dublettenschutz vor Auszahlung',
    expected: 'code',
    explanation:
      'Eine harte Ja/Nein-Datenbankabfrage muss zu 100 % deterministisch sein — hier hat Probabilistik nichts verloren.',
  },
  {
    id: 't5',
    task: 'Aus 3 Seiten Meeting-Protokoll 4 konkrete Action-Items für den Lenkungsausschuss formulieren',
    context: 'Projektmanagement nach Wochen-Jour-fixe',
    expected: 'ai',
    explanation:
      'Verdichten und strukturieren von unordentlichem Gesprächsstoff ist eine Kernkompetenz moderner Sprachmodelle.',
  },
  {
    id: 't6',
    task: 'Aus 24 historischen Kunden-Kennzahlen (Nutzung, Tickets, Laufzeit) die Kündigungswahrscheinlichkeit vorhersagen',
    context: 'Vertriebs-Analytics & Bestandskundenpflege',
    expected: 'ml',
    explanation:
      'Tabellen voller historischer Zahlen gehören ins klassische Machine Learning (z. B. Churn-Score) — nicht ins teure Sprachmodell.',
  },
];

const CHOICE_LABELS: Record<TaskItem['expected'], string> = {
  code: 'Klassischer Code',
  ml: 'Klassisches ML',
  ai: 'Sprachmodell (KI)',
  hybrid: 'Hybrid (KI + Code)',
};

export function CodeOrAiLab() {
  const [answers, setAnswers] = useState<Record<string, TaskItem['expected']>>({});

  const answeredCount = Object.keys(answers).length;
  const score = TASKS.filter((t) => answers[t.id] === t.expected).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-medium text-[var(--text-primary)]">
            Ordne 6 echte Projekt-Aufgaben der passenden Technik zu:
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            Sofort-Feedback zeigt dir, wo feste Regeln oder Sprachverständnis gewinnen.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1 text-xs font-semibold font-mono tabular-nums">
            Score: {score}/{TASKS.length}
          </span>
          <button
            type="button"
            disabled={answeredCount === 0}
            onClick={() => setAnswers({})}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Neu starten
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {TASKS.map((item, idx) => {
          const picked = answers[item.id];
          const isCorrect = picked === item.expected;

          return (
            <div
              key={item.id}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-mono text-[var(--text-muted)]">
                    Aufgabe {idx + 1} · {item.context}
                  </span>
                  <p className="mt-0.5 text-sm font-semibold text-[var(--text-primary)]">
                    {item.task}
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
                    {isCorrect ? (
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {isCorrect ? 'Treffer' : `Besser: ${CHOICE_LABELS[item.expected]}`}
                  </span>
                )}
              </div>

              <div className="mt-2.5 flex flex-wrap gap-2">
                {(['code', 'ml', 'ai', 'hybrid'] as const).map((opt) => {
                  const selected = picked === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setAnswers((prev) => ({ ...prev, [item.id]: opt }))}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                        selected
                          ? opt === item.expected
                            ? 'border-[var(--status-mastered)] bg-[var(--status-mastered-soft)] text-[var(--status-mastered)]'
                            : 'border-[var(--status-danger)] bg-[var(--status-danger-soft)] text-[var(--status-danger)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent)]'
                      }`}
                    >
                      {opt === 'code' ? (
                        <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : opt === 'ml' ? (
                        <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      {CHOICE_LABELS[opt]}
                    </button>
                  );
                })}
              </div>

              {picked && (
                <p className="mt-2.5 text-xs leading-relaxed text-[var(--text-secondary)] border-t border-[var(--border-subtle)] pt-2">
                  {item.explanation}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

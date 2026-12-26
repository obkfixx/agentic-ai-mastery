import { CheckCircle2, XCircle } from 'lucide-react';
import { useState } from 'react';

type Method = 'prompt' | 'rag' | 'finetuning';

interface Scenario {
  id: string;
  title: string;
  situation: string;
  best: Method;
  analogyNote: string;
  reason: string;
}

const SCENARIOS: Scenario[] = [
  {
    id: 's1',
    title: 'Szenario 1: Einseitiger Kommunikations-Leitfaden',
    situation:
      'Euer Team möchte, dass jede E-Mail-Zusammenfassung exakt 3 Bulletpoints, höfliche „Sie“-Ansprache und einen Eskalations-Hinweis enthält. Die Regeln ändern sich fast nie.',
    best: 'prompt',
    analogyNote: 'Alltagsbild: Spickzettel am Schreibtisch',
    reason:
      'Für wenige stabile Verhaltensregeln ist der System-Prompt sofort einsatzbereit, kostenlos in der Einrichtung und in 2 Minuten anpassbar.',
  },
  {
    id: 's2',
    title: 'Szenario 2: 3.500 aktuelle Produkt- und Preisblätter',
    situation:
      'Außendienstler fragen im Chat nach Rabatt- und Sicherheitsdatenblättern. Preise ändern sich wöchentlich, und jede Antwort muss die konkrete Datei mit Stand-Datum verlinken.',
    best: 'rag',
    analogyNote: 'Alltagsbild: Open-Book-Prüfung mit aktuellem Ordner',
    reason:
      'RAG sucht gezielt die aktuellsten Dokumente heraus, passt ins Kontextfenster und liefert echte Quellennachweise.',
  },
  {
    id: 's3',
    title: 'Szenario 3: 250.000 kurze Fehlercodes im Spezial-Jargon klassifizieren',
    situation:
      'Ein Werk hat 25.000 geprüfte Wartungsprotokolle aus 5 Jahren und möchte einen ultraschnellen, günstigen Spezial-Klassifikator im einheitlichen Werks-Format.',
    best: 'finetuning',
    analogyNote: 'Alltagsbild: Mehrmonatiges Fachstudium',
    reason:
      'Bei tausenden geprüften Beispielen und hohem Volumen lohnt Fine-Tuning eines kompakten Modells für Konsistenz und niedrige Laufzeitkosten — nicht für aktuelle Fakten.',
  },
];

const LABELS: Record<Method, { name: string; hint: string }> = {
  prompt: { name: 'System-Prompt', hint: 'Spickzettel' },
  rag: { name: 'RAG', hint: 'Open-Book-Bibliothek' },
  finetuning: { name: 'Fine-Tuning', hint: 'Fachstudium' },
};

export function KnowledgeCompassLab() {
  const [picks, setPicks] = useState<Record<string, Method>>({});
  const score = SCENARIOS.filter((s) => picks[s.id] === s.best).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-[var(--text-secondary)]">
          Wähle für alle 3 Unternehmensfälle die treffende Methode — prüfe danach das Alltagsbild:
        </p>
        <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1 font-mono text-xs font-semibold tabular-nums">
          Treffer: {score}/{SCENARIOS.length}
        </span>
      </div>

      <div className="space-y-3">
        {SCENARIOS.map((sc) => {
          const picked = picks[sc.id];
          const ok = picked === sc.best;
          return (
            <div
              key={sc.id}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-[var(--text-primary)]">{sc.title}</h4>
                {picked && (
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      ok
                        ? 'bg-[var(--status-mastered-soft)] text-[var(--status-mastered)]'
                        : 'bg-[var(--status-danger-soft)] text-[var(--status-danger)]'
                    }`}
                  >
                    {ok ? (
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {ok ? 'Passend gewählt' : `Empfohlen: ${LABELS[sc.best].name}`}
                  </span>
                )}
              </div>

              <p className="text-sm text-[var(--text-secondary)]">{sc.situation}</p>

              <div className="flex flex-wrap gap-2">
                {(['prompt', 'rag', 'finetuning'] as const).map((method) => {
                  const active = picked === method;
                  return (
                    <button
                      key={method}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setPicks((prev) => ({ ...prev, [sc.id]: method }))}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? method === sc.best
                            ? 'border-[var(--status-mastered)] bg-[var(--status-mastered-soft)] text-[var(--status-mastered)]'
                            : 'border-[var(--status-danger)] bg-[var(--status-danger-soft)] text-[var(--status-danger)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent)]'
                      }`}
                    >
                      <span className="font-semibold">{LABELS[method].name}</span>{' '}
                      <span className="text-[var(--text-muted)]">({LABELS[method].hint})</span>
                    </button>
                  );
                })}
              </div>

              {picked && (
                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-xs">
                  <span className="font-semibold text-[var(--accent)]">{sc.analogyNote}: </span>
                  <span className="text-[var(--text-secondary)]">{sc.reason}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

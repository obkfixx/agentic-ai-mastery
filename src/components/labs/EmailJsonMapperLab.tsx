import { RotateCcw, Send, Sparkles } from 'lucide-react';
import { useState } from 'react';

type FieldKey = 'kunde' | 'bestellnummer' | 'betrag_eur' | 'dringlichkeit' | 'thema';

interface EmailSpan {
  id: string;
  text: string;
  field?: FieldKey;
  mappedValue?: string | number;
}

const EMAIL_SPANS: EmailSpan[] = [
  { id: 's1', text: 'Hallo Support-Team, hier schreibt ' },
  {
    id: 's2',
    text: 'Alpenblick Logistik GmbH',
    field: 'kunde',
    mappedValue: 'Alpenblick Logistik GmbH',
  },
  { id: 's3', text: '. Zu unserer Bestellung ' },
  {
    id: 's4',
    text: 'ORD-2026-8841',
    field: 'bestellnummer',
    mappedValue: 'ORD-2026-8841',
  },
  { id: 's5', text: ' gab es eine ' },
  {
    id: 's6',
    text: 'Falschlieferung von 3 Scannern',
    field: 'thema',
    mappedValue: 'Falschlieferung',
  },
  { id: 's7', text: ' im Wert von ' },
  {
    id: 's8',
    text: '2.490 €',
    field: 'betrag_eur',
    mappedValue: 2490,
  },
  { id: 's9', text: '. Da unsere Lagerinventur morgen startet, ist das leider ' },
  {
    id: 's10',
    text: 'sehr dringend',
    field: 'dringlichkeit',
    mappedValue: 'hoch',
  },
  { id: 's11', text: '. Viele Grüße, M. Weber' },
];

export function EmailJsonMapperLab() {
  const [mapped, setMapped] = useState<Partial<Record<FieldKey, string | number>>>({});
  const [apiResponse, setApiResponse] = useState<string | null>(null);

  const toggleField = (field: FieldKey, value: string | number) => {
    setApiResponse(null);
    setMapped((prev) => {
      if (prev[field] === value) {
        const next = { ...prev };
        delete next[field];
        return next;
      }
      return { ...prev, [field]: value };
    });
  };

  const fillAll = () => {
    setApiResponse(null);
    setMapped({
      kunde: 'Alpenblick Logistik GmbH',
      bestellnummer: 'ORD-2026-8841',
      thema: 'Falschlieferung',
      betrag_eur: 2490,
      dringlichkeit: 'hoch',
    });
  };

  const jsonPreview = {
    kunde: mapped.kunde ?? null,
    bestellnummer: mapped.bestellnummer ?? null,
    thema: mapped.thema ?? null,
    betrag_eur: mapped.betrag_eur ?? null,
    dringlichkeit: mapped.dringlichkeit ?? null,
  };

  const filledCount = Object.values(jsonPreview).filter((v) => v !== null).length;

  const simulateApiCall = () => {
    if (filledCount < 5) {
      setApiResponse(
        `422 Validation Error: ${5 - filledCount} Pflichtfeld(er) noch null — bitte klicke alle markierten Textstellen an.`
      );
      return;
    }
    setApiResponse(
      '201 Created · API POST /api/tickets erfolgreich -> Ticket #T-4092 im CRM angelegt (Route: Priority-Support).'
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-[var(--text-secondary)]">
          Klicke die markierten Textstellen in der E-Mail an, um den digitalen Steckbrief (JSON) für die CRM-API zu befüllen:
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fillAll}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
            KI-Extraktion simulieren
          </button>
          <button
            type="button"
            onClick={() => {
              setMapped({});
              setApiResponse(null);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Leeren
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Email view */}
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
          <div className="mb-2 flex items-center justify-between border-b border-[var(--border-subtle)] pb-2 text-xs text-[var(--text-muted)]">
            <span>Posteingang: support@firma.de</span>
            <span className="font-mono tabular-nums">{filledCount}/5 Felder erkannt</span>
          </div>
          <p className="text-sm leading-loose text-[var(--text-primary)]">
            {EMAIL_SPANS.map((span) => {
              if (!span.field || span.mappedValue === undefined) {
                return <span key={span.id}>{span.text}</span>;
              }
              const active = mapped[span.field] === span.mappedValue;
              return (
                <button
                  key={span.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleField(span.field!, span.mappedValue!)}
                  className={`mx-0.5 inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-sm font-medium transition-colors ${
                    active
                      ? 'border-[var(--status-mastered)] bg-[var(--status-mastered-soft)] text-[var(--status-mastered)]'
                      : 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] hover:bg-[var(--accent)]/20'
                  }`}
                >
                  {span.text}
                </button>
              );
            })}
          </p>
        </div>

        {/* JSON Output + API Test */}
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 flex flex-col justify-between gap-3">
          <div>
            <div className="mb-2 flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              <span>Digitaler Steckbrief (JSON)</span>
              <span className="font-mono text-[var(--accent)]">POST /api/tickets</span>
            </div>
            <pre className="overflow-x-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 font-mono text-xs leading-relaxed text-[var(--text-primary)]">
              {JSON.stringify(jsonPreview, null, 2)}
            </pre>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              onClick={simulateApiCall}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-[var(--accent-fg)] hover:bg-[var(--accent-hover)]"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              Steckbrief per API ans CRM senden
            </button>

            <div className="min-h-10 flex items-stretch">
              {apiResponse ? (
                <div
                  role="status"
                  className={`w-full flex items-center rounded-lg border px-3 py-2 text-xs font-medium ${
                    apiResponse.startsWith('201')
                      ? 'border-[var(--status-mastered)] bg-[var(--status-mastered-soft)] text-[var(--status-mastered)]'
                      : 'border-[var(--status-review)] bg-[var(--status-review-soft)] text-[var(--status-review)]'
                  }`}
                >
                  {apiResponse}
                </div>
              ) : (
                <div className="w-full flex items-center rounded-lg border border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-muted)]">
                  API-Antwort erscheint hier nach dem Absenden.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

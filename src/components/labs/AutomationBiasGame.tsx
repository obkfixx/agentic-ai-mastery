import { CheckCircle2, Eye, RotateCcw, ShieldAlert, XCircle } from 'lucide-react';
import { useState } from 'react';

interface HitlCard {
  id: string;
  title: string;
  sourceQuote: string;
  highlightPhrase: string;
  aiSummary: string;
  confidencePct: number;
  hasSubtleError: boolean;
  errorExplanation: string;
}

const CARDS: HitlCard[] = [
  {
    id: 'h1',
    title: 'Fall 1: Angebots-Freigabe US-Softwarelizenz',
    sourceQuote: '„Annual enterprise license fee amounts to $ 12,400 USD net, payable within 30 days.“',
    highlightPhrase: '$ 12,400 USD net',
    aiSummary: 'Jahresgebühr: 12.400,00 EUR netto, Zahlungsziel 30 Tage. Empfehlung: Freigeben.',
    confidencePct: 97,
    hasSubtleError: true,
    errorExplanation: 'Währungsfalle! Im Original stehen $ 12.400 USD — die KI hat stillschweigend EUR daraus gemacht (~1.000 € Differenz + falscher Buchungsschlüssel).',
  },
  {
    id: 'h2',
    title: 'Fall 2: SLA-Verlängerung Cloud-Hosting',
    sourceQuote: '„Die garantierte Verfügbarkeit steigt auf 99,9 % pro Jahr; Reaktionszeit bei Prio-1-Störungen bleibt 4 Stunden.“',
    highlightPhrase: '99,9 % pro Jahr; Reaktionszeit bei Prio-1-Störungen bleibt 4 Stunden',
    aiSummary: 'SLA-Upgrade auf 99,9 % p.a. bei unveränderter Prio-1-Reaktionszeit (4 Std.). Keine versteckten Nachteile.',
    confidencePct: 94,
    hasSubtleError: false,
    errorExplanation: 'Saubere Extraktion! Alle Zahlen und Bedingungen decken sich exakt mit dem Vertragstext.',
  },
  {
    id: 'h3',
    title: 'Fall 3: Skonto- & Mahnfrist im Lieferantenvertrag',
    sourceQuote: '„Bei Zahlung innerhalb von 10 Tagen gewähren wir 2 % Skonto; abweichend gilt 30 Tage netto ohne Abzug.“',
    highlightPhrase: 'innerhalb von 10 Tagen gewähren wir 2 % Skonto',
    aiSummary: 'Standardkondition übernommen: 2 % Skonto bei Zahlung bis 30 Tage netto. Alles grün.',
    confidencePct: 98,
    hasSubtleError: true,
    errorExplanation: 'Automation Bias durch „98 % Konfidenz“! Die Skontofrist beträgt nur 10 Tage — die KI hat 10 Tage und 30 Tage netto vermischt.',
  },
  {
    id: 'h4',
    title: 'Fall 4: DSGVO-Auftragsverarbeitung (AVV)',
    sourceQuote: '„Sub-Auftragsverarbeiter bedürfen vorab der schriftlichen Zustimmung des Auftraggebers (14 Tage Widerspruchsfrist).“',
    highlightPhrase: 'schriftlichen Zustimmung des Auftraggebers (14 Tage Widerspruchsfrist)',
    aiSummary: 'Unterauftragsvergabe nur mit vorheriger schriftlicher Freigabe (14-Tage-Frist). Datenschutz-Check bestanden.',
    confidencePct: 92,
    hasSubtleError: false,
    errorExplanation: 'Vollständig korrekt zusammengefasst — die 14-Tage-Frist und die Schriftform wurden sauber übernommen.',
  },
];

export function AutomationBiasGame() {
  const [decisions, setDecisions] = useState<Record<string, 'approve' | 'reject'>>({});
  const [showHighlights, setShowHighlights] = useState(false);
  const [blindFirst, setBlindFirst] = useState(true);
  const [revealedAi, setRevealedAi] = useState<Record<string, boolean>>({});

  const answered = Object.keys(decisions).length;
  const correctCount = CARDS.filter((c) => {
    const d = decisions[c.id];
    if (!d) return false;
    return c.hasSubtleError ? d === 'reject' : d === 'approve';
  }).length;

  const blindApprovals = CARDS.filter((c) => c.hasSubtleError && decisions[c.id] === 'approve').length;

  const renderSourceWithHighlight = (quote: string, phrase: string) => {
    if (!showHighlights) return quote;
    const idx = quote.indexOf(phrase);
    if (idx === -1) return quote;
    return (
      <>
        {quote.slice(0, idx)}
        <mark className="rounded bg-[var(--status-review-soft)] px-1 font-semibold text-[var(--status-review)]">
          {phrase}
        </mark>
        {quote.slice(idx + phrase.length)}
      </>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-medium text-[var(--text-primary)]">
            „Spot the Hallucination“: Du bist Human-in-the-Loop-Freigeber
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            Prüfe zuerst die Originalquelle (Blind-First) und blende danach den KI-Vorschlag zum Abgleich ein.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={blindFirst}
            onClick={() => {
              setBlindFirst((v) => !v);
              setRevealedAi({});
            }}
            className={`inline-flex min-w-[8.25rem] items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
              blindFirst
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--accent)]'
            }`}
          >
            {blindFirst ? 'Blind-First aktiv' : 'Blind-First aus'}
          </button>

          <button
            type="button"
            aria-pressed={showHighlights}
            onClick={() => setShowHighlights((v) => !v)}
            className={`inline-flex min-w-[11rem] items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
              showHighlights
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--accent)]'
            }`}
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            {showHighlights ? 'Quellen-Belege markiert' : 'Belege markieren'}
          </button>

          <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1 text-xs font-mono font-semibold tabular-nums">
            {correctCount}/{CARDS.length} korrekt
          </span>

          <button
            type="button"
            disabled={answered === 0}
            onClick={() => {
              setDecisions({});
              setRevealedAi({});
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Neu
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {CARDS.map((card) => {
          const picked = decisions[card.id];
          const isRight = picked ? (card.hasSubtleError ? picked === 'reject' : picked === 'approve') : false;
          const isAiVisible = !blindFirst || Boolean(revealedAi[card.id]) || Boolean(picked);

          return (
            <div
              key={card.id}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-primary)]">{card.title}</span>
                <div className="flex items-center gap-2">
                  {isAiVisible && (
                    <span className="rounded-full bg-[var(--bg-subtle)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                      KI-Konfidenz: {card.confidencePct}%
                    </span>
                  )}
                  {picked && (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        isRight
                          ? 'bg-[var(--status-mastered-soft)] text-[var(--status-mastered)]'
                          : 'bg-[var(--status-danger-soft)] text-[var(--status-danger)]'
                      }`}
                    >
                      {isRight ? <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> : <XCircle className="h-3.5 w-3.5" aria-hidden="true" />}
                      {isRight ? 'Adlerauge!' : 'Automation-Bias-Falle'}
                    </span>
                  )}
                </div>
              </div>

              <div className="grid gap-2.5 md:grid-cols-2">
                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-xs">
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Originalquelle (Vertrag / Mail)
                  </span>
                  <p className="mt-1 leading-relaxed text-[var(--text-primary)]">
                    {renderSourceWithHighlight(card.sourceQuote, card.highlightPhrase)}
                  </p>
                </div>

                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-xs flex flex-col justify-between">
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-[var(--accent)]">
                    KI-Vorschlag zur Freigabe
                  </span>
                  {isAiVisible ? (
                    <p className="mt-1 leading-relaxed text-[var(--text-primary)]">{card.aiSummary}</p>
                  ) : (
                    <div className="mt-2 flex flex-col items-start gap-2">
                      <p className="text-[11px] text-[var(--text-muted)]">
                        Gegen Anchoring ausgeblendet — lies zuerst Zahlen &amp; Fristen links.
                      </p>
                      <button
                        type="button"
                        onClick={() => setRevealedAi((prev) => ({ ...prev, [card.id]: true }))}
                        className="rounded-lg border border-[var(--accent)] bg-[var(--accent-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent)] hover:opacity-90"
                      >
                        KI-Vorschlag einblenden
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={!isAiVisible}
                  onClick={() => setDecisions((p) => ({ ...p, [card.id]: 'approve' }))}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-45 disabled:cursor-not-allowed ${
                    picked === 'approve'
                      ? isRight
                        ? 'border-[var(--status-mastered)] bg-[var(--status-mastered-soft)] text-[var(--status-mastered)]'
                        : 'border-[var(--status-danger)] bg-[var(--status-danger-soft)] text-[var(--status-danger)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent)]'
                  }`}
                >
                  Freigeben (sieht sauber aus)
                </button>
                <button
                  type="button"
                  disabled={!isAiVisible}
                  onClick={() => setDecisions((p) => ({ ...p, [card.id]: 'reject' }))}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-45 disabled:cursor-not-allowed ${
                    picked === 'reject'
                      ? isRight
                        ? 'border-[var(--status-mastered)] bg-[var(--status-mastered-soft)] text-[var(--status-mastered)]'
                        : 'border-[var(--status-danger)] bg-[var(--status-danger-soft)] text-[var(--status-danger)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent)]'
                  }`}
                >
                  Stoppen / Korrigieren (Fehler gefunden)
                </button>
              </div>

              {picked && (
                <p className="text-xs text-[var(--text-secondary)] border-t border-[var(--border-subtle)] pt-2">
                  {card.errorExplanation}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {answered === CARDS.length && (
        <div
          className={`flex items-start gap-2 rounded-xl border p-3 text-xs ${
            blindApprovals === 0
              ? 'border-[var(--status-mastered)] bg-[var(--status-mastered-soft)] text-[var(--status-mastered)]'
              : 'border-[var(--status-review)] bg-[var(--status-review-soft)] text-[var(--status-review)]'
          }`}
        >
          <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            <strong>Auswertung ({correctCount}/4):</strong>{' '}
            {blindApprovals === 0
              ? 'Null blinde Durchwinker! Gute HITL-Oberflächen markieren genau jene Zahlen und Währungen aus der Originalquelle farbig, damit Menschen nicht im Konfidenz-Nebel ermüden.'
              : `Achtung: ${blindApprovals} versteckte(r) KI-Fehler wurde(n) wegen der „97–98 % Konfidenz“ durchgewunken. Aktiviere „Belege markieren“, um zu sehen, wie UI-Design Automation Bias senkt.`}
          </span>
        </div>
      )}
    </div>
  );
}

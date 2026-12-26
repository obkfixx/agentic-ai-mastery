import { useId, useMemo, useState, type CSSProperties } from 'react';

const SAMPLE_PROMPTS = [
  'Bitte prüfe die Lieferantenrechnung #4082 auf Skontofrist und Zahlungsziel.',
  'Kundin meldet Transportschaden bei Bestellung 9912 — dringende Kulanzprüfung nötig!',
  'Zusammenfassung für den Vorstand: Projektstatus gelb wegen fehlender DSGVO-Freigabe.',
];

const TOKEN_COLORS = [
  'bg-sky-500/15 border-sky-500/35 text-sky-900 dark:text-sky-200',
  'bg-emerald-500/15 border-emerald-500/35 text-emerald-900 dark:text-emerald-200',
  'bg-amber-500/15 border-amber-500/35 text-amber-900 dark:text-amber-200',
  'bg-indigo-500/15 border-indigo-500/35 text-indigo-900 dark:text-indigo-200',
  'bg-rose-500/15 border-rose-500/35 text-rose-900 dark:text-rose-200',
];

function tokenizeGermanPreview(text: string): string[] {
  if (!text.trim()) return [];
  const rawParts = text.match(/(\s+|\p{L}+|\d+|[.,!?;:#€%/\-–()]+)/gu) ?? [];
  const tokens: string[] = [];

  for (const part of rawParts) {
    if (/^\s+$/.test(part)) continue;
    if (/^\p{L}+$/u.test(part) && part.length > 6) {
      // Simulate subword BPE splitting on long German compound words
      let i = 0;
      while (i < part.length) {
        const chunkLen = i === 0 ? 4 : Math.min(4, part.length - i);
        tokens.push(part.slice(i, i + chunkLen));
        i += chunkLen;
      }
    } else {
      tokens.push(part);
    }
  }
  return tokens;
}

interface CandidateToken {
  word: string;
  baseLogit: number;
  note: string;
}

const NEXT_TOKEN_CANDIDATES: CandidateToken[] = [
  { word: 'geprüft', baseLogit: 4.4, note: 'Sachlich, erwartbar (Standard-Prozess)' },
  { word: 'eskaliert', baseLogit: 3.1, note: 'Präzise, aber etwas strenger' },
  { word: 'zurückgestellt', baseLogit: 2.3, note: 'Möglich bei fehlenden Angaben' },
  { word: 'umformuliert', baseLogit: 1.5, note: 'Kreative Deutung' },
  { word: 'automatisiert', baseLogit: 0.9, note: 'Gewagter Sprung bei hoher Temperatur' },
];

export function TokenTempLab() {
  const [text, setText] = useState(SAMPLE_PROMPTS[0]);
  const [temperature, setTemperature] = useState(0.2);
  const textId = useId();
  const sliderId = useId();

  const tokens = useMemo(() => tokenizeGermanPreview(text), [text]);

  const probabilities = useMemo(() => {
    const temp = Math.max(0.05, temperature);
    const exps = NEXT_TOKEN_CANDIDATES.map((c) => Math.exp(c.baseLogit / (temp * 1.45)));
    const sum = exps.reduce((a, b) => a + b, 0);
    return NEXT_TOKEN_CANDIDATES.map((c, idx) => ({
      ...c,
      prob: Math.round((exps[idx] / sum) * 1000) / 10,
    }));
  }, [temperature]);

  const tempProfile =
    temperature <= 0.25
      ? {
          label: 'Faktentreu & konsistent (Extraktion / JSON)',
          color: 'text-[var(--status-mastered)]',
        }
      : temperature <= 0.7
        ? {
            label: 'Ausgewogen (Assistenz & Zusammenfassung)',
            color: 'text-[var(--status-open)]',
          }
        : {
            label: 'Kreativ / Streuend (Brainstorming — höheres Halluzinationsrisiko)',
            color: 'text-[var(--status-review)]',
          };

  const sliderStyle = {
    '--attr-min': 0,
    '--attr-max': 1.5,
    '--control-value': temperature,
  } as CSSProperties;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Left: Live Tokenizer */}
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor={textId} className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              1. Text in Token-Bausteine zerlegen
            </label>
            <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-xs font-semibold text-[var(--accent)]">
              {tokens.length} Tokens · ~{text.length} Zeichen
            </span>
          </div>

          <textarea
            id={textId}
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={3}
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)]"
          />

          <div className="flex flex-wrap gap-1.5">
            {SAMPLE_PROMPTS.map((sample, i) => (
              <button
                key={sample}
                type="button"
                onClick={() => setText(sample)}
                className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1 text-xs text-[var(--text-secondary)] hover:border-[var(--accent)]"
              >
                Beispiel {i + 1}
              </button>
            ))}
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 min-h-[4.25rem]">
            <p className="text-[11px] font-medium text-[var(--text-muted)] mb-1.5">
              Heuristische 4-Zeichen-Subword-Vorschau (zeigt, wie LLMs lange Zusammensetzungen aufteilen):
            </p>
            <div className="flex flex-wrap gap-1">
              {tokens.length > 0 ? (
                tokens.map((tok, i) => (
                  <span
                    key={`${tok}-${i}`}
                    className={`inline-block rounded border px-1.5 py-0.5 font-mono text-xs ${
                      TOKEN_COLORS[i % TOKEN_COLORS.length]
                    }`}
                  >
                    {tok}
                  </span>
                ))
              ) : (
                <span className="text-xs text-[var(--text-muted)]">Gib oben einen Satz ein.</span>
              )}
            </div>
          </div>
        </div>

        {/* Right: Temperature Simulator */}
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor={sliderId} className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              2. Temperatur-Regler (Wortwahl-Streuung)
            </label>
            <span className="font-mono text-sm font-bold text-[var(--accent)]">
              T = {temperature.toFixed(2)}
            </span>
          </div>

          <input
            id={sliderId}
            type="range"
            min={0}
            max={1.5}
            step={0.05}
            value={temperature}
            style={sliderStyle}
            onChange={(e) => setTemperature(Number(e.target.value))}
            className="studio-slider"
            aria-valuetext={`Temperatur ${temperature.toFixed(2)}`}
          />

          <p className={`text-xs font-semibold ${tempProfile.color}`}>{tempProfile.label}</p>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-2">
            <p className="text-xs text-[var(--text-secondary)]">
              Satzanfang: <span className="font-medium text-[var(--text-primary)]">„Der Vertrag wird jetzt …“</span>
            </p>
            {probabilities.map((cand) => (
              <div key={cand.word} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-semibold text-[var(--text-primary)]">
                    {cand.word}
                    <span className="ml-2 font-sans font-normal text-[var(--text-muted)]">
                      {cand.note}
                    </span>
                  </span>
                  <span className="font-mono font-semibold text-[var(--text-primary)]">
                    {cand.prob.toFixed(1)}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                  <div
                    className="h-full rounded-full bg-[var(--accent)] transition-[width] duration-200"
                    style={{ width: `${Math.min(100, cand.prob)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">
            Hinweis 2026: Moderne Reasoning-Modelle (Gemini 3.5+/4, Claude 4.7+/5.x, GPT-6.x) schränken{' '}
            <code>temperature</code> ein oder streichen ihn — Konstanz steuerst du dort über Reasoning-Effort und strenge JSON-Schemas.
          </p>
        </div>
      </div>
    </div>
  );
}

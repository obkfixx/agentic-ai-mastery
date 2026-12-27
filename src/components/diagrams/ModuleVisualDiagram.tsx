import { Layers } from 'lucide-react';
import { lazy, Suspense } from 'react';
import type { ModuleId } from '../../../shared/types.ts';
import { ChunkErrorBoundary } from '../ChunkErrorBoundary.tsx';

const DIAGRAM_META: Record<
  ModuleId,
  { title: string; caption: string; aspectRatio: string }
> = {
  B1: {
    title: 'KI-Landkarte & Hybrid-Sandwich im Prozess',
    caption: 'Feste Regeln in Code, Tabellen-Vorhersagen ins klassische ML und Spracharbeit ins LLM — eingerahmt von deterministischen Kontrollen.',
    aspectRatio: '760 / 285',
  },
  B2: {
    title: 'Im LLM-Maschinenraum: Kontext, Routing, Cache & Halluzination',
    caption: 'Sauberer Schreibtisch (Kontext), niedrigere Temperatur für Fakten, Prompt Caching und Model-Routing sichern Kosten & Treue.',
    aspectRatio: '760 / 275',
  },
  B3: {
    title: 'Vom Freitext über JSON („Digitaler Steckbrief“) zur API',
    caption: 'Native Structured Outputs erzwingen das vereinbarte Schema, sodass nachgelagerte APIs jeden Fall ohne Raten verbuchen.',
    aspectRatio: '760 / 250',
  },
  B4: {
    title: 'Entscheidungskompass: System-Prompt vs. RAG vs. Fine-Tuning',
    caption: 'Immer so einfach wie möglich starten: Spickzettel (Prompt) vor Open-Book-Suche (RAG) vor teurem Fachstudium (Fine-Tuning).',
    aspectRatio: '760 / 270',
  },
  F1: {
    title: 'Warum ungesicherte Ketten pⁿ verlieren — und Code-Gates retten',
    caption: 'Weniger KI-Schritte (kleineres n) und harte Prüf-Gates zwischen den Schritten verwandeln 60 % Labor-Quoten in 96 %+ Produktion.',
    aspectRatio: '760 / 265',
  },
  F3: {
    title: 'Enterprise-RAG mit Pre-Retrieval RBAC/ACL & Hybrid Search',
    caption: 'Berechtigungsfilter laufen technisch VOR dem Abruf; Vektor-Embeddings + Keyword-Suche + Reranking verhindern verpasste Fachcodes.',
    aspectRatio: '760 / 275',
  },
  F2: {
    title: 'Fragiler Gott-Prompt vs. Saubere Task-Dekomposition',
    caption: 'Faktenextraktion, Regelabgleich und Formulierung sauber trennen und jede Schnittstelle durch ein JSON-Schema + Few-Shot absichern.',
    aspectRatio: '760 / 270',
  },
  W1: {
    title: '4-Filter-Discovery & Buy / Orchestrate / ML / Ablehnen',
    caption: 'Standard-Produktivität einkaufen (Buy), Engpass-Kernprozesse orchestrieren (EU-API oder Open-Weight) und Tabellen-Prognosen an ML geben.',
    aspectRatio: '760 / 275',
  },
  W3: {
    title: 'Asymmetrische Fehlerkosten & 3-Stufen-Eval-Gate',
    caption: 'Ein übersehenes Haftungsrisiko (False Negative) wiegt tausendmal schwerer als ein kurzer Fehlalarm — daher gezielte Schwellen & Code-Checks zuerst.',
    aspectRatio: '760 / 270',
  },
  W2: {
    title: 'Risiko-Weiche: HOTL-Routine vs. HITL-Belegansicht',
    caption: 'Routinefälle laufen per Stichprobe im HOTL; riskante Fälle erzwingen Side-by-Side-Zitate ohne Vorab-Häkchen gegen Automation Bias.',
    aspectRatio: '760 / 270',
  },
  A1: {
    title: 'MCP („USB-C“) vs. A2A & die 3 Least-Privilege-Rechtezonen',
    caption: 'Standardisierte Tools mit Nutzer-Token statt Super-Admin-Keys: Lesen automatisch, Schreiben als HITL-Entwurf, Löschen/SQL gesperrt.',
    aspectRatio: '760 / 275',
  },
  G2: {
    title: 'CFO Unit-Economics-Gleichung & Wave-1-Payback',
    caption: 'Echte Baseline × Realisierungsfaktor abzüglich aller variablen (Tokens, Cache, HITL) & fixen Kosten (Hosting, Eval-Pflege) ergibt den Netto-Hebel.',
    aspectRatio: '760 / 265',
  },
  A2: {
    title: 'Single-Agent Loop, State vs. Memory & Code-Stop-Rules',
    caption: 'Kompakter State hält das Kontextfenster sauber; Long-Term Memory bleibt DSGVO-getrennt; Code erzwingt Schritt-, Budget- & Fehlerlimits.',
    aspectRatio: '760 / 275',
  },
  G1: {
    title: 'EU AI Act Fristen (2025–2027) & DACH-Compliance-Anker',
    caption: 'Wave 1 fokussiert auf minimales/begrenztes Risiko; Art. 4 AI Literacy gilt seit 2025; ZDR, Betriebsrat und sichere Alternativen stoppen Shadow AI.',
    aspectRatio: '760 / 275',
  },
  A3: {
    title: 'Die 5 Multi-Agent Orchestrierungs-Patterns im Überblick',
    caption: 'Chaining, Routing und Parallelization lösen rund 70 % aller Fälle günstig — Agenten übergeben nur kompakte Handoff-JSONs.',
    aspectRatio: '760 / 280',
  },
  A4: {
    title: 'Defense-in-Depth (4 Schichten) & Circuit Breaker',
    caption: 'Prompt-Injection-Texte prallen spätestens an harten Tool-Limits im Code ab; bei API-Störungen schaltet der Circuit Breaker sauber in den Degraded Mode.',
    aspectRatio: '760 / 270',
  },
  T1: {
    title: 'Change-Kurve: Top-Down-Launch vs. Peer-Champions',
    caption: 'Ohne Zukunfts-Deal und geschützte Fehlerkultur versandet die Nutzung — Peer-Champions (1 : 18) treiben nachhaltige Adoption.',
    aspectRatio: '760 / 270',
  },
  T2: {
    title: 'Hub-and-Spoke CoE & 3-Stufen-Enablement (Art. 4 EU AI Act)',
    caption: 'Zentraler Hub liefert sichere Schienen (Gateway, MCP, Evals, Recht), während dezentrale Spokes in den Fachbereichen Business Value liefern.',
    aspectRatio: '760 / 275',
  },
  T3: {
    title: '70/20/10 Executive Portfolio & 30/60/90-Tage-Roadmap',
    caption: '70 % schnelle Core-Gewinne und 20 % Kern-Workflows sichern den ROI, damit 10 % Agenten-Experimente kontrolliert lernen können.',
    aspectRatio: '760 / 275',
  },
};

const DiagramB1 = lazy(() => import('./Tier0Diagrams.tsx').then((m) => ({ default: m.DiagramB1 })));
const DiagramB2 = lazy(() => import('./Tier0Diagrams.tsx').then((m) => ({ default: m.DiagramB2 })));
const DiagramB3 = lazy(() => import('./Tier0Diagrams.tsx').then((m) => ({ default: m.DiagramB3 })));
const DiagramB4 = lazy(() => import('./Tier0Diagrams.tsx').then((m) => ({ default: m.DiagramB4 })));

const DiagramF1 = lazy(() => import('./Tier1Diagrams.tsx').then((m) => ({ default: m.DiagramF1 })));
const DiagramF3 = lazy(() => import('./Tier1Diagrams.tsx').then((m) => ({ default: m.DiagramF3 })));
const DiagramF2 = lazy(() => import('./Tier1Diagrams.tsx').then((m) => ({ default: m.DiagramF2 })));

const DiagramW1 = lazy(() => import('./Tier2Diagrams.tsx').then((m) => ({ default: m.DiagramW1 })));
const DiagramW3 = lazy(() => import('./Tier2Diagrams.tsx').then((m) => ({ default: m.DiagramW3 })));
const DiagramW2 = lazy(() => import('./Tier2Diagrams.tsx').then((m) => ({ default: m.DiagramW2 })));

const DiagramA1 = lazy(() => import('./Tier3_4Diagrams.tsx').then((m) => ({ default: m.DiagramA1 })));
const DiagramG2 = lazy(() => import('./Tier3_4Diagrams.tsx').then((m) => ({ default: m.DiagramG2 })));
const DiagramA2 = lazy(() => import('./Tier3_4Diagrams.tsx').then((m) => ({ default: m.DiagramA2 })));
const DiagramG1 = lazy(() => import('./Tier3_4Diagrams.tsx').then((m) => ({ default: m.DiagramG1 })));
const DiagramA3 = lazy(() => import('./Tier3_4Diagrams.tsx').then((m) => ({ default: m.DiagramA3 })));
const DiagramA4 = lazy(() => import('./Tier3_4Diagrams.tsx').then((m) => ({ default: m.DiagramA4 })));

const DiagramT1 = lazy(() => import('./Tier5Diagrams.tsx').then((m) => ({ default: m.DiagramT1 })));
const DiagramT2 = lazy(() => import('./Tier5Diagrams.tsx').then((m) => ({ default: m.DiagramT2 })));
const DiagramT3 = lazy(() => import('./Tier5Diagrams.tsx').then((m) => ({ default: m.DiagramT3 })));

const DIAGRAM_MAP: Record<ModuleId, React.ComponentType> = {
  B1: DiagramB1,
  B2: DiagramB2,
  B3: DiagramB3,
  B4: DiagramB4,
  F1: DiagramF1,
  F3: DiagramF3,
  F2: DiagramF2,
  W1: DiagramW1,
  W3: DiagramW3,
  W2: DiagramW2,
  A1: DiagramA1,
  G2: DiagramG2,
  A2: DiagramA2,
  G1: DiagramG1,
  A3: DiagramA3,
  A4: DiagramA4,
  T1: DiagramT1,
  T2: DiagramT2,
  T3: DiagramT3,
};

export function ModuleVisualDiagram({ moduleId }: { moduleId: ModuleId }) {
  const meta = DIAGRAM_META[moduleId];
  const DiagramComponent = DIAGRAM_MAP[moduleId];

  return (
    <section
      aria-label={`Konzeptgrafik ${moduleId}: ${meta.title}`}
      className="lms-card p-5 sm:p-6 space-y-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
            <Layers className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
              Visuelles Konzept-Schema · {moduleId}
            </span>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">{meta.title}</h2>
          </div>
        </div>
      </div>

      <div
        tabIndex={0}
        role="region"
        aria-label={`Scrollbare Konzeptgrafik ${moduleId}`}
        className="overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/40 p-2 sm:p-3 focus-visible:outline-offset-2"
      >
        <div className="min-w-[540px]">
          <ChunkErrorBoundary resetKey={moduleId} label={`Grafik ${moduleId}`}>
            <Suspense
              fallback={
                <div
                  className="w-full motion-safe:animate-pulse rounded-lg bg-[var(--bg-subtle)]"
                  style={{ aspectRatio: meta.aspectRatio }}
                />
              }
            >
              <DiagramComponent />
            </Suspense>
          </ChunkErrorBoundary>
        </div>
      </div>

      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
        <strong className="text-[var(--text-primary)]">Auf einen Blick:</strong> {meta.caption}
      </p>
    </section>
  );
}

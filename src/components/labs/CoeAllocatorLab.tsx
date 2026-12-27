import { AlertTriangle, Building2, CheckCircle2, Network } from 'lucide-react';
import { useState } from 'react';

type Owner = 'hub' | 'spoke';

interface TaskAllocation {
  id: string;
  task: string;
  area: string;
  expected: Owner;
  rationale: string;
}

const TASKS: TaskAllocation[] = [
  {
    id: 'coe-1',
    task: 'LLM-Gateway, Zero-Data-Retention & Kosten-Monitoring betreiben',
    area: 'Plattform & Security',
    expected: 'hub',
    rationale: 'Infrastruktur, API-Verträge und ZDR-Datenschutz einmal sauber zentral im Hub — sonst verhandelt jedes Team einzeln.',
  },
  {
    id: 'coe-2',
    task: 'Fachliche Use Cases im Vertrieb & Support priorisieren und testen',
    area: 'Business Value',
    expected: 'spoke',
    rationale: 'Nur die Fachabteilung (Spoke) kennt die wahren Kundenprobleme und Bottlenecks im Arbeitsalltag.',
  },
  {
    id: 'coe-3',
    task: 'EU-AI-Act-Register, AVV-Muster & Risiko-Leitplanken pflegen',
    area: 'Governance',
    expected: 'hub',
    rationale: 'Einheitliche Leitplanken kommen wiederverwendbar aus dem Hub-and-Spoke-Zentrum, damit Teams schnell starten können.',
  },
  {
    id: 'coe-4',
    task: 'Golden Datasets erstellen & KI-Antworten fachlich abnehmen',
    area: 'Qualität & Evals',
    expected: 'spoke',
    rationale: 'Was eine „gute juristische oder Vertriebs-Antwort“ ist, können nur Fachexperten in den Spokes beurteilen.',
  },
  {
    id: 'coe-5',
    task: 'Unternehmensweites 3-Stufen-Training & Peer-Champion-Netzwerk steuern',
    area: 'Enablement',
    expected: 'hub',
    rationale: 'Der Hub kuratiert Lernpfade, Templates und organisiert den abteilungsübergreifenden Erfahrungsaustausch.',
  },
  {
    id: 'coe-6',
    task: 'Kolleginnen im Tagesgeschäft coachen & Team-Prozesse umbauen',
    area: 'Tages-Adoption',
    expected: 'spoke',
    rationale: 'Peer-Champions sitzen direkt in den Fach-Spokes und begleiten den Wandel am konkreten Ticket/Dokument.',
  },
];

export function CoeAllocatorLab() {
  const [owners, setOwners] = useState<Record<string, Owner>>({
    'coe-1': 'hub',
    'coe-2': 'hub',
    'coe-3': 'hub',
    'coe-4': 'hub',
    'coe-5': 'hub',
    'coe-6': 'spoke',
  });

  const hubCount = Object.values(owners).filter((v) => v === 'hub').length;
  const spokeCount = Object.values(owners).filter((v) => v === 'spoke').length;
  const score = TASKS.filter((t) => owners[t.id] === t.expected).length;

  const orgDiagnose =
    hubCount >= 5
      ? {
          status: 'bottleneck',
          title: 'Elfenbeinturm-Flaschenhals!',
          text: 'Zu viel Macht im Hub: Fachbereiche müssen monatelang auf Tickets warten — das CoE wird zum Bremser statt Enabler.',
        }
      : spokeCount >= 5
        ? {
            status: 'chaos',
            title: 'Wildwuchs & Shadow-AI-Chaos!',
            text: 'Zu viel Dezentralisierung: 12 Teams kaufen eigene Insellösungen ohne gemeinsame Security-, DSGVO- oder Kostenstandards.',
          }
        : score === TASKS.length
          ? {
              status: 'optimal',
              title: 'Ausbalanciertes Hub-and-Spoke CoE (6/6)!',
              text: 'Plattform, Governance & Enablement zentral als Rückenwind — fachliche Umsetzung, Abnahme & Coaching nah am Business.',
            }
          : {
              status: 'mixed',
              title: 'Balance gut, aber einzelne Zuständigkeiten verdreht',
              text: 'Prüfe, ob Infrastruktur/Compliance im Hub und fachliche Abnahme/Use-Cases im Spoke liegen.',
            };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-medium text-[var(--text-primary)]">
            Operating-Model-Designer: Verteile 6 Kernaufgaben zwischen Zentral-Hub &amp; Fach-Spokes
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            Finde die richtige Balance zwischen zentraler Sicherheit und dezentraler Geschwindigkeit.
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
          <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1">
            Hub: <strong>{hubCount}</strong> · Spoke: <strong>{spokeCount}</strong>
          </span>
          <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 font-bold">
            {score}/{TASKS.length}
          </span>
        </div>
      </div>

      <div className="space-y-2.5">
        {TASKS.map((item) => {
          const picked = owners[item.id];
          const isBest = picked === item.expected;
          return (
            <div
              key={item.id}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 space-y-2"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <span className="text-[11px] font-mono text-[var(--text-muted)]">{item.area}</span>
                  <p className="text-xs font-semibold text-[var(--text-primary)]">{item.task}</p>
                </div>

                <div className="flex shrink-0 gap-1.5">
                  <button
                    type="button"
                    aria-pressed={picked === 'hub'}
                    onClick={() => setOwners((p) => ({ ...p, [item.id]: 'hub' }))}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      picked === 'hub'
                        ? isBest
                          ? 'border-[var(--status-mastered)] bg-[var(--status-mastered-soft)] text-[var(--status-mastered)]'
                          : 'border-[var(--status-review)] bg-[var(--status-review-soft)] text-[var(--status-review)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                    }`}
                  >
                    <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Zentraler Hub
                  </button>
                  <button
                    type="button"
                    aria-pressed={picked === 'spoke'}
                    onClick={() => setOwners((p) => ({ ...p, [item.id]: 'spoke' }))}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      picked === 'spoke'
                        ? isBest
                          ? 'border-[var(--status-mastered)] bg-[var(--status-mastered-soft)] text-[var(--status-mastered)]'
                          : 'border-[var(--status-review)] bg-[var(--status-review-soft)] text-[var(--status-review)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                    }`}
                  >
                    <Network className="h-3.5 w-3.5" aria-hidden="true" />
                    Fach-Spoke
                  </button>
                </div>
              </div>

              <p className="text-[11px] text-[var(--text-secondary)] border-t border-[var(--border-subtle)] pt-1.5">
                {isBest ? '✓ ' : 'Hinweis: '}
                {item.rationale}
              </p>
            </div>
          );
        })}
      </div>

      <div
        className={`flex items-start gap-2 rounded-xl border p-3 text-xs ${
          orgDiagnose.status === 'optimal'
            ? 'border-[var(--status-mastered)] bg-[var(--status-mastered-soft)] text-[var(--status-mastered)]'
            : orgDiagnose.status === 'mixed'
              ? 'border-[var(--status-review)] bg-[var(--status-review-soft)] text-[var(--status-review)]'
              : 'border-[var(--status-danger)] bg-[var(--status-danger-soft)] text-[var(--status-danger)]'
        }`}
      >
        {orgDiagnose.status === 'optimal' ? (
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
        ) : (
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
        )}
        <div>
          <strong>{orgDiagnose.title}</strong>
          <p className="mt-0.5">{orgDiagnose.text}</p>
        </div>
      </div>
    </div>
  );
}

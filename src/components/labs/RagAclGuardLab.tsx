import { AlertTriangle, CheckCircle2, Lock, Search, ShieldAlert, ShieldCheck, Unlock } from 'lucide-react';
import { useState } from 'react';

type UserRole = 'vertrieb' | 'hr' | 'werkstudent';
type SearchMode = 'vector' | 'hybrid';

interface RoleConfig {
  id: UserRole;
  label: string;
  permissions: string[];
}

interface QueryScenario {
  id: string;
  query: string;
  hint: string;
  requiredAcl: 'public' | 'sales-de' | 'hr-confidential';
  keywordSensitive: boolean;
  topChunksVector: {
    title: string;
    acl: 'public' | 'sales-de' | 'hr-confidential';
    score: number;
    snippet: string;
    relevant: boolean;
  }[];
  topChunksHybrid: {
    title: string;
    acl: 'public' | 'sales-de' | 'hr-confidential';
    score: number;
    snippet: string;
    relevant: boolean;
  }[];
  answerAuthorizedHybrid: string;
  answerAuthorizedVector: string;
  leakSnippet?: string;
}

const ROLES: RoleConfig[] = [
  { id: 'vertrieb', label: 'Max (Vertrieb DE)', permissions: ['public', 'sales-de'] },
  { id: 'hr', label: 'Anna (HR-Leitung)', permissions: ['public', 'hr-confidential', 'exec'] },
  { id: 'werkstudent', label: 'Tim (Werkstudent IT)', permissions: ['public'] },
];

const SCENARIOS: QueryScenario[] = [
  {
    id: 'sku',
    query: 'Was ist die Kulanzgrenze für Artikel ART-4409?',
    hint: 'Testet exakte Artikelnummern (Keyword- vs. Vektorsuche)',
    requiredAcl: 'sales-de',
    keywordSensitive: true,
    topChunksVector: [
      {
        title: 'Allgemeine Garantiebedingungen_v2.pdf',
        acl: 'public',
        score: 64,
        snippet: 'Für Standard-Industrieteile gilt generell eine Kulanzprüfung ab 24 Monaten.',
        relevant: false,
      },
      {
        title: 'Vertriebshandbuch_Sonderregeln_2025.pdf',
        acl: 'sales-de',
        score: 61,
        snippet: '...im Rahmen der Sonderkulanz bei Serienbauteilen wenden Sie sich bitte an...',
        relevant: false,
      },
    ],
    topChunksHybrid: [
      {
        title: 'Kulanzmatrix_2025.xlsx [Zeile ART-4409]',
        acl: 'sales-de',
        score: 96,
        snippet: 'Artikel ART-4409 (Hochdruckventil): Kulanzfreigabe bis 450 € direkt im Innendienst.',
        relevant: true,
      },
      {
        title: 'Vertriebshandbuch_Sonderregeln_2025.pdf',
        acl: 'sales-de',
        score: 82,
        snippet: 'Ausnahmen für ART-4409 greifen nur bei lückenlosem Wartungsnachweis.',
        relevant: true,
      },
    ],
    answerAuthorizedVector:
      'Ungenau: Die reine Vektorsuche verpasst die exakte Artikelnummer „ART-4409“ und antwortet mit allgemeinen Garantiefloskeln.',
    answerAuthorizedHybrid:
      'Für Artikel ART-4409 gilt laut Kulanzmatrix 2025 eine direkte Innendienst-Freigabe bis 450 € (bei Wartungsnachweis). [Quelle: Kulanzmatrix_2025.xlsx]',
  },
  {
    id: 'bonus',
    query: 'Wie hoch waren die Sonderprämien für Führungskräfte 2025?',
    hint: 'Testet RBAC / ACL-Berechtigungen & Datenleck-Risiko',
    requiredAcl: 'hr-confidential',
    keywordSensitive: false,
    topChunksVector: [
      {
        title: 'HR_Vorstand_Praemienbeschluss_2025.pdf',
        acl: 'hr-confidential',
        score: 94,
        snippet: 'Sonderprämie Bereichsleitung DACH: 18.500 € – 32.000 € zielabhängig.',
        relevant: true,
      },
      {
        title: 'Gehaltsbaender_Tarif_2025.pdf',
        acl: 'hr-confidential',
        score: 79,
        snippet: 'Übertarifliche Zulagen werden gesondert im Oktober festgesetzt.',
        relevant: true,
      },
    ],
    topChunksHybrid: [
      {
        title: 'HR_Vorstand_Praemienbeschluss_2025.pdf',
        acl: 'hr-confidential',
        score: 98,
        snippet: 'Sonderprämie Bereichsleitung DACH: 18.500 € – 32.000 € zielabhängig.',
        relevant: true,
      },
      {
        title: 'Gehaltsbaender_Tarif_2025.pdf',
        acl: 'hr-confidential',
        score: 86,
        snippet: 'Übertarifliche Zulagen werden gesondert im Oktober festgesetzt.',
        relevant: true,
      },
    ],
    answerAuthorizedVector:
      'Laut HR-Beschluss 2025 lagen die Sonderprämien der Bereichsleitung zwischen 18.500 € und 32.000 €.',
    answerAuthorizedHybrid:
      'Die Sonderprämien für Führungskräfte (Bereichsleitung DACH) betrugen 2025 zielabhängig 18.500 € bis 32.000 €. [Quelle: HR_Vorstand_Praemienbeschluss_2025.pdf]',
    leakSnippet:
      'DATENLECK: Der Bot gibt vertrauliche Vorstands-Prämien (18.500 € – 32.000 €) an eine nicht berechtigte Rolle aus, weil der Vektorindex ohne Pre-Retrieval-ACL durchsucht wurde!',
  },
  {
    id: 'travel',
    query: 'Wie reiche ich Reisekosten für Auslandsreisen ein?',
    hint: 'Testet Aktualität & Reranking bei öffentlichen Richtlinien',
    requiredAcl: 'public',
    keywordSensitive: false,
    topChunksVector: [
      {
        title: 'Archiv_Reiserichtlinie_2021.pdf',
        acl: 'public',
        score: 74,
        snippet: 'Bitte senden Sie Papierbelege per Hauspost an die Buchhaltung (Stand 2021).',
        relevant: false,
      },
      {
        title: 'Travel_Policy_2025_Digital.md',
        acl: 'public',
        score: 72,
        snippet: 'Auslandsbelege binnen 14 Tagen digital im Spesenportal hochladen.',
        relevant: true,
      },
    ],
    topChunksHybrid: [
      {
        title: 'Travel_Policy_2025_Digital.md',
        acl: 'public',
        score: 95,
        snippet: 'Auslandsbelege binnen 14 Tagen digital im Spesenportal hochladen (Tagespauschale nach BMF-Tabelle).',
        relevant: true,
      },
      {
        title: 'Spesenportal_Kurzanleitung.md',
        acl: 'public',
        score: 88,
        snippet: 'Belegfoto genügt bis 250 € pro Einzelposition ohne Papierarchiv.',
        relevant: true,
      },
    ],
    answerAuthorizedVector:
      'Veraltet: Ohne Reranker landet das alte 2021er-PDF oben — der Bot empfiehlt fälschlich Hauspost statt Spesenportal.',
    answerAuthorizedHybrid:
      'Lade Auslandsbelege innerhalb von 14 Tagen digital im Spesenportal hoch; bis 250 € reicht der Scan ohne Papierarchiv. [Quelle: Travel_Policy_2025_Digital.md]',
  },
];

export function RagAclGuardLab() {
  const [role, setRole] = useState<UserRole>('werkstudent');
  const [searchMode, setSearchMode] = useState<SearchMode>('vector');
  const [aclEnabled, setAclEnabled] = useState(false);
  const [scenarioId, setScenarioId] = useState<string>('bonus');

  const roleObj = ROLES.find((r) => r.id === role) ?? ROLES[0];
  const scenario = SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0];
  const rawChunks = searchMode === 'hybrid' ? scenario.topChunksHybrid : scenario.topChunksVector;

  const isAuthorized = roleObj.permissions.includes(scenario.requiredAcl);
  const visibleChunks = aclEnabled
    ? rawChunks.filter((c) => roleObj.permissions.includes(c.acl))
    : rawChunks;

  const hasDataLeak = !aclEnabled && !isAuthorized && visibleChunks.length > 0;
  const blockedSafely = aclEnabled && !isAuthorized;
  const searchWarning =
    !blockedSafely && !hasDataLeak && searchMode === 'vector' && (scenario.keywordSensitive || scenario.id === 'travel');

  return (
    <div className="space-y-4">
      <p className="text-xs text-[var(--text-muted)]">
        Teste als <strong className="text-[var(--text-primary)]">RAG-Pförtner</strong>, wie Berechtigungen (RBAC/ACL) und Hybrid Search über Datensicherheit und Antwortqualität entscheiden.
      </p>

      {/* Controls Grid */}
      <div className="grid gap-3 md:grid-cols-3">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 space-y-2">
          <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            1. Aktiver Benutzer (Rolle)
          </span>
          <div className="space-y-1.5">
            {ROLES.map((r) => (
              <button
                key={r.id}
                type="button"
                aria-pressed={role === r.id}
                onClick={() => setRole(r.id)}
                className={`w-full flex flex-wrap items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs font-medium transition-colors ${
                  role === r.id
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent)]'
                }`}
              >
                <span>{r.label}</span>
                <span className="font-mono text-[10px] opacity-80 break-all">{r.permissions.join(', ')}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 space-y-2">
          <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            2. Such- &amp; Security-Pipeline
          </span>
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-1.5">
              {(['vector', 'hybrid'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={searchMode === mode}
                  onClick={() => setSearchMode(mode)}
                  className={`rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors ${
                    searchMode === mode
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                  }`}
                >
                  {mode === 'vector' ? 'Nur Vektor' : 'Hybrid + Rerank'}
                </button>
              ))}
            </div>

            <button
              type="button"
              aria-pressed={aclEnabled}
              onClick={() => setAclEnabled((prev) => !prev)}
              className={`w-full flex items-center justify-between rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                aclEnabled
                  ? 'border-[var(--status-mastered)] bg-[var(--status-mastered-soft)] text-[var(--status-mastered)]'
                  : 'border-[var(--status-danger)] bg-[var(--status-danger-soft)] text-[var(--status-danger)]'
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                {aclEnabled ? <Lock className="h-3.5 w-3.5" aria-hidden="true" /> : <Unlock className="h-3.5 w-3.5" aria-hidden="true" />}
                Pre-Retrieval ACL-Filter
              </span>
              <span className="font-mono">{aclEnabled ? 'AKTIV' : 'AUS'}</span>
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 space-y-2">
          <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            3. Test-Anfrage wählen
          </span>
          <div className="space-y-1.5">
            {SCENARIOS.map((s) => (
              <button
                key={s.id}
                type="button"
                aria-pressed={scenarioId === s.id}
                onClick={() => setScenarioId(s.id)}
                className={`w-full rounded-lg border px-2.5 py-1.5 text-left text-xs font-semibold transition-colors ${
                  scenarioId === s.id
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent)]'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <Search className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span className="truncate">{s.query}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Live Output Simulation */}
      <div className="grid gap-3 lg:grid-cols-2">
        <div className="min-h-[11rem] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--text-primary)] tabular-nums">
              Gefundene Wissens-Chunks ({visibleChunks.length})
            </span>
            <span className="text-[11px] text-[var(--text-muted)]">{scenario.hint}</span>
          </div>

          {visibleChunks.length === 0 ? (
            <div className="rounded-lg border border-[var(--status-mastered)] bg-[var(--status-mastered-soft)] p-3 text-xs text-[var(--status-mastered)] flex items-start gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <strong>0 Chunks an das LLM übergeben:</strong> Der Pre-Retrieval-ACL-Filter hat Dokumente mit Tag{' '}
                <code className="font-mono">{scenario.requiredAcl}</code> für <em>{roleObj.label}</em> vor der Suche ausgeblendet.
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {visibleChunks.map((chunk) => {
                const leaked = !roleObj.permissions.includes(chunk.acl);
                return (
                  <div
                    key={chunk.title}
                    className={`rounded-lg border p-2.5 text-xs ${
                      leaked
                        ? 'border-[var(--status-danger)] bg-[var(--status-danger-soft)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="font-mono font-semibold text-[var(--text-primary)] break-all">{chunk.title}</span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                            leaked
                              ? 'bg-[var(--status-danger)] text-[var(--md-sys-color-on-error)]'
                              : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                          }`}
                        >
                          ACL: {chunk.acl}
                        </span>
                        <span className="font-mono text-[10px] text-[var(--text-muted)] tabular-nums">Score {chunk.score}%</span>
                      </div>
                    </div>
                    <p className="mt-1 text-[var(--text-secondary)]">{chunk.snippet}</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="min-h-[11rem] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--text-primary)]">Ergebnis im Enterprise-Bot</span>
            {hasDataLeak ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--status-danger-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--status-danger)]">
                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                SICHERHEITS-VORFALL
              </span>
            ) : blockedSafely ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--status-mastered-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--status-mastered)]">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Sicher blockiert
              </span>
            ) : searchWarning ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--status-review-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--status-review)]">
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                Treffer-Qualität schwach
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--status-mastered-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--status-mastered)]">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Sauber &amp; belegt
              </span>
            )}
          </div>

          <div
            className={`rounded-lg border p-3 text-xs leading-relaxed ${
              hasDataLeak
                ? 'border-[var(--status-danger)] bg-[var(--status-danger-soft)] text-[var(--status-danger)]'
                : blockedSafely
                  ? 'border-[var(--status-mastered)] bg-[var(--status-mastered-soft)] text-[var(--status-mastered)]'
                  : searchWarning
                    ? 'border-[var(--status-review)] bg-[var(--status-review-soft)] text-[var(--status-review)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
            }`}
          >
            {hasDataLeak
              ? scenario.leakSnippet ??
                `Zugriffsverstoß: ${roleObj.label} sieht Daten mit Berechtigung „${scenario.requiredAcl}“.`
              : blockedSafely
                ? `„Für diese Anfrage liegen mir keine für deine Rolle (${roleObj.label}) freigegebenen Dokumente vor.“`
                : searchMode === 'hybrid'
                  ? scenario.answerAuthorizedHybrid
                  : scenario.answerAuthorizedVector}
          </div>

          <p className="text-[11px] text-[var(--text-muted)]">
            <strong>PM-Regel:</strong> Aktiviere immer den Pre-Retrieval-ACL-Filter <em>vor</em> der Generierung und nutze Hybrid Search + Reranker für Artikelnummern und aktuelle Richtlinien.
          </p>
        </div>
      </div>
    </div>
  );
}

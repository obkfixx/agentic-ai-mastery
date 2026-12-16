import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  FlaskConical,
  Lightbulb,
  Lock,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Unlock,
  XCircle,
} from 'lucide-react';
import { useEffect, useId, useMemo, useState } from 'react';
import { MODULES, MODULE_MAP } from '../../shared/curriculum/index.ts';
import { GLOSSARY_MAP } from '../../shared/glossary.ts';
import {
  getEffectiveMemory,
  getMissingPrerequisites,
  getModuleState,
  getModuleStatus,
  getNextZpdModule,
} from '../../shared/mastery.ts';
import type {
  CoachEvaluation,
  CoachProvider,
  ModuleId,
  SocraticCheckRecord,
  UserProgressPayload,
} from '../../shared/types.ts';
import { api } from '../lib/api.ts';
import { ModuleVisualDiagram } from './diagrams/ModuleVisualDiagram.tsx';
import { MiniLabHost } from './labs/MiniLabHost.tsx';
import { SocraticMasteryCheck } from './SocraticMasteryCheck.tsx';

type StudioStep = 1 | 2 | 3;

interface LessonStudioProps {
  moduleId: ModuleId;
  progress: UserProgressPayload;
  coachProvider: CoachProvider;
  onSelectModule: (id: ModuleId) => void;
  onBackToGraph: () => void;
  onQuickDefine: (termId: string, invoker?: HTMLElement | null) => void;
  onRecordDrill: (moduleId: ModuleId, drillId: string, optionId: string) => void;
  onUpdateDraft: (moduleId: ModuleId, draft: string) => void;
  onSaveCoachFeedback: (moduleId: ModuleId, evaluation: CoachEvaluation) => void;
  onSaveSocraticCheck: (moduleId: ModuleId, record: SocraticCheckRecord) => void;
  onToggleCriterion: (moduleId: ModuleId, index: number, checked: boolean) => void;
  onCompleteMastery: (moduleId: ModuleId) => ModuleId[];
  onMarkNeedsReview: (moduleId: ModuleId) => void;
  onMarkTier0Known: () => void;
}

export function LessonStudio({
  moduleId,
  progress,
  coachProvider,
  onSelectModule,
  onBackToGraph,
  onQuickDefine,
  onRecordDrill,
  onUpdateDraft,
  onSaveCoachFeedback,
  onSaveSocraticCheck,
  onToggleCriterion,
  onCompleteMastery,
  onMarkNeedsReview,
  onMarkTier0Known,
}: LessonStudioProps) {
  const [step, setStep] = useState<StudioStep>(1);
  const [coachLoading, setCoachLoading] = useState(false);
  const [coachError, setCoachError] = useState<string | null>(null);
  const [creditedBanner, setCreditedBanner] = useState<ModuleId[] | null>(null);

  const switcherId = useId();
  const draftAreaId = useId();

  const mod = MODULE_MAP[moduleId] ?? MODULE_MAP.B1;
  const modState = getModuleState(progress, mod.id);
  const status = getModuleStatus(mod.id, progress);
  const memoryStrength = getEffectiveMemory(modState, progress.simulatedDaysOffset);
  const missingPrereqs = getMissingPrerequisites(mod.id, progress);
  const isLocked = missingPrereqs.length > 0;
  const nextZpdId = useMemo(() => getNextZpdModule(progress, mod.id), [progress, mod.id]);

  const drillsDone = mod.drills.filter((d) => Boolean(modState.drillAnswers[d.id])).length;
  const criteriaCount = mod.practiceTask.successCriteria.length;
  const checkedCount = mod.practiceTask.successCriteria.filter(
    (_, idx) => Boolean(modState.checkedCriteria[idx])
  ).length;
  const hasDraft = modState.practiceDraft.trim().length >= 15;

  const goToStep = (next: StudioStep) => {
    setStep(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    setStep(1);
    setCreditedBanner(null);
    setCoachError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [moduleId]);

  const handleModuleChange = (nextId: ModuleId) => {
    setCreditedBanner(null);
    setCoachError(null);
    setStep(1);
    onSelectModule(nextId);
  };

  const handleRequestCoach = async () => {
    setCoachError(null);
    const trimmed = modState.practiceDraft.trim();
    if (trimmed.length < 15) {
      setCoachError(
        'Bitte schreibe zuerst mindestens 15 Zeichen in deinen Entwurf, bevor du Coach-Feedback anforderst.'
      );
      return;
    }
    setCoachLoading(true);
    try {
      const { evaluation } = await api.evaluateCoach(mod.id, trimmed);
      onSaveCoachFeedback(mod.id, evaluation);
    } catch (err) {
      setCoachError(
        err instanceof Error
          ? err.message
          : 'KI-Coach-Abruf fehlgeschlagen. Bitte versuche es erneut.'
      );
    } finally {
      setCoachLoading(false);
    }
  };

  const handleComplete = () => {
    if (isLocked) return;
    const credited = onCompleteMastery(mod.id);
    setCreditedBanner(credited);
  };

  const handleAcceptSocraticAndMaster = () => {
    if (isLocked) return;
    mod.practiceTask.successCriteria.forEach((_, idx) => {
      if (!modState.checkedCriteria[idx]) {
        onToggleCriterion(mod.id, idx, true);
      }
    });
    handleComplete();
  };

  const statusBadge =
    status === 'mastered'
      ? {
          label: `Mastered · ${memoryStrength}%`,
          cls: 'bg-[var(--status-mastered-soft)] text-[var(--status-mastered)]',
          Icon: CheckCircle2,
        }
      : status === 'review'
        ? {
            label: `Needs Review · ${memoryStrength}%`,
            cls: 'bg-[var(--status-review-soft)] text-[var(--status-review)]',
            Icon: RefreshCw,
          }
        : status === 'open'
          ? {
              label: 'Offen (in ZPD)',
              cls: 'bg-[var(--status-open-soft)] text-[var(--status-open)]',
              Icon: Unlock,
            }
          : {
              label: 'Locked (Voraussetzung fehlt)',
              cls: 'bg-[var(--status-locked-soft)] text-[var(--status-locked)]',
              Icon: Lock,
            };

  const StatusIcon = statusBadge.Icon;

  return (
    <div className="space-y-5">
      {/* Studio Top Bar */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 shadow-[var(--shadow-sm)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onBackToGraph}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Wissensgraph
            </button>

            <div className="flex items-center gap-2">
              <label htmlFor={switcherId} className="visually-hidden">
                Modul wechseln
              </label>
              <select
                id={switcherId}
                value={mod.id}
                onChange={(e) => handleModuleChange(e.target.value as ModuleId)}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)]"
              >
                {MODULES.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.id} · {m.shortTitle} (Tier {m.tier})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-medium text-[var(--text-muted)]">
              {mod.tierLabel} · ~{mod.durationMinutes} Min.
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${statusBadge.cls}`}
            >
              <StatusIcon className="h-3.5 w-3.5" aria-hidden="true" />
              {statusBadge.label}
            </span>
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-[var(--bg-subtle)] px-2 py-0.5 font-mono text-xs font-bold text-[var(--text-primary)]">
              {mod.id}
            </span>
            {mod.labTitle && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--accent)]">
                <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
                Grafik &amp; Interaktives Lab
              </span>
            )}
          </div>
          <h1 className="mt-2 text-xl sm:text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
            {mod.title}
          </h1>
          <p className="mt-1 text-sm sm:text-base text-[var(--text-secondary)]">
            {mod.subtitle}
          </p>
        </div>

        {/* 3-Step Anchor Tabs */}
        <div className="border-t border-[var(--border-subtle)] pt-2">
          <ul
            role="tablist"
            aria-label="Lernstudio Schritte"
            className="anchor-tabs anchor-tabs-studio"
            style={{ ['--tab-anchor' as string]: '--studio-active' }}
          >
            {(
              [
                { id: 1 as StudioStep, label: '1. Verstehen & Mini-Lab' },
                { id: 2 as StudioStep, label: `2. Drills & Praxis (${drillsDone}/2)` },
                {
                  id: 3 as StudioStep,
                  label: `3. Selbst-Check & Mastery (${checkedCount}/${criteriaCount})`,
                },
              ] as const
            ).map((tab) => {
              const active = step === tab.id;
              return (
                <li key={tab.id} role="presentation" data-active={active ? 'true' : 'false'}>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => goToStep(tab.id)}
                    className={`px-3.5 py-2.5 text-xs sm:text-sm font-medium transition-colors rounded-t-lg ${
                      active
                        ? 'text-[var(--accent)] font-semibold'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Locked Prerequisite Notice */}
      {isLocked && (
        <div
          role="status"
          className="rounded-2xl border border-[var(--status-review)] bg-[var(--status-review-soft)] p-4 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="space-y-1">
            <p className="text-sm font-semibold text-[var(--status-review)]">
              Voraussetzungen noch nicht abgeschlossen ({missingPrereqs.join(', ')})
            </p>
            <p className="text-xs text-[var(--text-secondary)]">
              Du kannst die Inhalte schon sichten, schaltest das Mastery-Gate aber erst frei, wenn alle Vorgänger-Knoten gemeistert sind.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {missingPrereqs.map((pid) => (
              <button
                key={pid}
                type="button"
                onClick={() => handleModuleChange(pid)}
                className="rounded-lg border border-[var(--status-review)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent)]"
              >
                Zu {pid} ({MODULE_MAP[pid]?.shortTitle})
              </button>
            ))}
            {mod.tier >= 1 &&
              missingPrereqs.every((pid) => ['B1', 'B2', 'B3', 'B4'].includes(pid)) && (
                <button
                  type="button"
                  onClick={onMarkTier0Known}
                  className="rounded-lg bg-[var(--accent)] px-2.5 py-1 text-xs font-semibold text-[var(--accent-fg)]"
                >
                  Tier 0 als bekannt markieren
                </button>
              )}
          </div>
        </div>
      )}

      {/* STEP 1: VERSTEHEN & MINI-LAB */}
      {step === 1 && (
        <div className="space-y-5">
          {/* Plain Explanation + Analogy + Quick-Define Term Chips */}
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-[var(--shadow-sm)] space-y-4">
            <div className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                Einfach erklärt — ohne Fachchinesisch
              </h2>
            </div>

            <div className="space-y-3 text-sm sm:text-[15px] leading-relaxed text-[var(--text-secondary)]">
              {mod.plainExplanation.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
              <span className="text-xs font-semibold uppercase tracking-wide text-[var(--accent)]">
                Alltagsbild · {mod.analogy.title}
              </span>
              <p className="mt-1 text-sm leading-relaxed text-[var(--text-primary)]">
                {mod.analogy.description}
              </p>
            </div>

            {/* Clickable Quick-Define Chips */}
            <div className="space-y-2 pt-1">
              <span className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                Begriffe direkt nachschlagen (Quick-Define)
              </span>
              <div className="flex flex-wrap gap-2">
                {mod.keyTerms.map((termId) => {
                  const term = GLOSSARY_MAP[termId];
                  if (!term) return null;
                  return (
                    <button
                      key={termId}
                      type="button"
                      onClick={(e) => onQuickDefine(termId, e.currentTarget)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-1 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]"
                    >
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      {term.term}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Visual Architecture & Concept Diagram */}
          <ModuleVisualDiagram moduleId={mod.id} />

          {/* Optional Embedded Mini-Lab */}
          {mod.labId && mod.labTitle && (
            <MiniLabHost labId={mod.labId} title={mod.labTitle} />
          )}

          {/* Structured Framework */}
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-[var(--shadow-sm)] space-y-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wide text-[var(--accent)]">
                Entscheidungs-Framework
              </span>
              <h2 className="mt-0.5 text-lg font-semibold text-[var(--text-primary)]">
                {mod.framework.title}
              </h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                {mod.framework.summary}
              </p>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              {mod.framework.pillars.map((pillar) => (
                <div
                  key={pillar.title}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 flex flex-col justify-between gap-2.5"
                >
                  <div>
                    <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                      {pillar.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {pillar.description}
                    </p>
                  </div>
                  <div className="rounded-lg bg-[var(--accent-soft)] px-2.5 py-1.5 text-xs font-medium text-[var(--accent)]">
                    PM-Merksatz: {pillar.pmTakeaway}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Worked Example + Praxis Scenario */}
          <div className="grid gap-5 lg:grid-cols-2">
            <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-[var(--shadow-sm)] space-y-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wide text-[var(--accent)]">
                  Schritt-für-Schritt Worked Example
                </span>
                <h2 className="mt-0.5 text-base font-semibold text-[var(--text-primary)]">
                  {mod.workedExample.title}
                </h2>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  {mod.workedExample.context}
                </p>
              </div>

              <ol className="space-y-3">
                {mod.workedExample.steps.map((s) => (
                  <li
                    key={s.stepNumber}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5"
                  >
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] font-mono text-xs font-bold text-[var(--accent-fg)]">
                        {s.stepNumber}
                      </span>
                      <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                        {s.title}
                      </h3>
                    </div>
                    <p className="mt-1.5 text-sm text-[var(--text-secondary)]">{s.detail}</p>
                    {s.artifact && (
                      <pre className="mt-2 overflow-x-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-mono text-xs text-[var(--text-primary)]">
                        {s.artifact}
                      </pre>
                    )}
                  </li>
                ))}
              </ol>
            </section>

            <div className="space-y-5">
              {/* Praxis Scenario */}
              <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-[var(--shadow-sm)] space-y-3">
                <span className="text-xs font-semibold uppercase tracking-wide text-[var(--accent)]">
                  Praxis-Szenario
                </span>
                <h2 className="text-base font-semibold text-[var(--text-primary)]">
                  {mod.praxisScenario.title}
                </h2>
                <div className="space-y-2.5 text-sm">
                  <div>
                    <span className="font-semibold text-[var(--text-primary)]">Ausgangslage: </span>
                    <span className="text-[var(--text-secondary)]">{mod.praxisScenario.situation}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-[var(--status-danger)]">Risiko / Hürde: </span>
                    <span className="text-[var(--text-secondary)]">{mod.praxisScenario.challenge}</span>
                  </div>
                  <div className="rounded-xl border border-[var(--status-mastered)]/40 bg-[var(--status-mastered-soft)] p-3">
                    <span className="font-semibold text-[var(--status-mastered)]">Lösung: </span>
                    <span className="text-[var(--text-primary)]">{mod.praxisScenario.solution}</span>
                  </div>
                </div>
              </section>

              {/* Anti-Patterns */}
              <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-[var(--shadow-sm)] space-y-3">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 text-[var(--status-danger)]" aria-hidden="true" />
                  <h2 className="text-base font-semibold text-[var(--text-primary)]">
                    Typische Anti-Patterns
                  </h2>
                </div>
                <div className="space-y-2.5">
                  {mod.antiPatterns.map((ap) => (
                    <div
                      key={ap.title}
                      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 text-sm space-y-1"
                    >
                      <h3 className="font-semibold text-[var(--status-danger)]">{ap.title}</h3>
                      <p className="text-xs text-[var(--text-secondary)]">
                        <strong>Symptom:</strong> {ap.symptom}
                      </p>
                      <p className="text-xs text-[var(--status-mastered)]">
                        <strong>Gegenmittel:</strong> {ap.fix}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => goToStep(2)}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-fg)] shadow-[var(--shadow-sm)] hover:bg-[var(--accent-hover)]"
            >
              Weiter zu Schritt 2: Drills &amp; Praxis
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: DRILLS & PRAXIS */}
      {step === 2 && (
        <div className="space-y-5">
          {/* 2 Diagnostic Drills */}
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-[var(--shadow-sm)] space-y-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wide text-[var(--accent)]">
                Diagnostic Drills
              </span>
              <h2 className="mt-0.5 text-lg font-semibold text-[var(--text-primary)]">
                2 kurze Entscheidungs-Checks aus der Praxis
              </h2>
            </div>

            <div className="space-y-4">
              {mod.drills.map((drill, idx) => {
                const picked = modState.drillAnswers[drill.id];
                const isCorrect = picked === drill.correctOptionId;
                return (
                  <div
                    key={drill.id}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <span className="font-mono text-xs text-[var(--text-muted)]">
                          Drill {idx + 1}/2
                        </span>
                        {drill.context && (
                          <p className="text-xs text-[var(--text-muted)]">{drill.context}</p>
                        )}
                        <h3 className="mt-1 text-sm sm:text-base font-semibold text-[var(--text-primary)]">
                          {drill.question}
                        </h3>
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
                          {isCorrect ? 'Richtig' : 'Noch mal prüfen'}
                        </span>
                      )}
                    </div>

                    <div className="space-y-2">
                      {drill.options.map((opt) => {
                        const selected = picked === opt.id;
                        const optCorrect = opt.id === drill.correctOptionId;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => onRecordDrill(mod.id, drill.id, opt.id)}
                            aria-pressed={selected}
                            className={`w-full text-left rounded-xl border p-3 transition-colors ${
                              selected
                                ? optCorrect
                                  ? 'border-[var(--status-mastered)] bg-[var(--status-mastered-soft)]'
                                  : 'border-[var(--status-danger)] bg-[var(--status-danger-soft)]'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent)]'
                            }`}
                          >
                            <div className="flex items-start gap-2.5 text-sm">
                              <span className="font-mono font-bold text-[var(--text-muted)] uppercase">
                                {opt.id})
                              </span>
                              <span className="font-medium text-[var(--text-primary)]">
                                {opt.label}
                              </span>
                            </div>
                            {selected && (
                              <p className="mt-2 ml-6 text-xs leading-relaxed text-[var(--text-secondary)]">
                                {opt.rationale}
                              </p>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {picked && (
                      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)]">
                        <strong>Merksatz:</strong> {drill.takeaway}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Practice Task + AI Coach + Musterlösung */}
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-[var(--shadow-sm)] space-y-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wide text-[var(--accent)]">
                Transfer in die Praxis
              </span>
              <h2 className="mt-0.5 text-lg font-semibold text-[var(--text-primary)]">
                {mod.practiceTask.title}
              </h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                <strong>Szenario:</strong> {mod.practiceTask.scenario}
              </p>
              <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
                {mod.practiceTask.prompt}
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                Success-Kriterien für deine Lösung
              </p>
              <ul className="mt-2 space-y-1.5 text-sm text-[var(--text-secondary)] list-disc pl-5">
                {mod.practiceTask.successCriteria.map((c, idx) => (
                  <li key={idx}>{c}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor={draftAreaId} className="text-sm font-semibold text-[var(--text-primary)]">
                  Dein Entwurf
                </label>
                <span className="text-xs text-[var(--text-muted)]">
                  {modState.practiceDraft.trim().length > 0
                    ? 'Automatisch gespeichert'
                    : 'Wird beim Tippen automatisch gesichert'}
                </span>
              </div>
              <textarea
                id={draftAreaId}
                rows={7}
                value={modState.practiceDraft}
                onChange={(e) => onUpdateDraft(mod.id, e.target.value)}
                placeholder={mod.practiceTask.placeholder}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-3 text-sm leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => void handleRequestCoach()}
                disabled={coachLoading}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-fg)] shadow-[var(--shadow-sm)] hover:bg-[var(--accent-hover)] disabled:opacity-60"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                {coachLoading ? 'Coach wertet aus…' : 'KI-Coach Feedback anfordern'}
              </button>

              <span className="text-xs text-[var(--text-muted)]">
                Aktiver Coach: <span className="font-mono font-semibold">{coachProvider}</span>
              </span>
            </div>

            {coachError && (
              <div
                role="alert"
                className="rounded-xl border border-[var(--status-danger)] bg-[var(--status-danger-soft)] p-3 text-xs font-medium text-[var(--status-danger)]"
              >
                {coachError}
              </div>
            )}

            {modState.lastCoachFeedback && (
              <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wide text-[var(--accent)]">
                      KI-Coach Feedback ({modState.lastCoachFeedback.modelName})
                    </span>
                    <h3 className="text-base font-semibold text-[var(--text-primary)]">
                      Einschätzung: {modState.lastCoachFeedback.verdict}
                    </h3>
                  </div>
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 font-mono text-lg font-bold text-[var(--accent)]">
                    {modState.lastCoachFeedback.score}/100
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-[var(--text-primary)]">
                  {modState.lastCoachFeedback.summary}
                </p>

                <div className="grid gap-3 md:grid-cols-2">
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-1.5">
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-[var(--status-mastered)]">
                      Erfüllte Kriterien &amp; Stärken
                    </h4>
                    <ul className="space-y-1 text-xs text-[var(--text-secondary)] list-disc pl-4">
                      {modState.lastCoachFeedback.metCriteria.map((item, i) => (
                        <li key={`met-${i}`}>{item}</li>
                      ))}
                      {modState.lastCoachFeedback.strengths.map((item, i) => (
                        <li key={`str-${i}`}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-1.5">
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-[var(--status-review)]">
                      Offene Punkte &amp; Lücken
                    </h4>
                    <ul className="space-y-1 text-xs text-[var(--text-secondary)] list-disc pl-4">
                      {modState.lastCoachFeedback.openCriteria.map((item, i) => (
                        <li key={`open-${i}`}>{item}</li>
                      ))}
                      {modState.lastCoachFeedback.gaps.map((item, i) => (
                        <li key={`gap-${i}`}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="rounded-xl bg-[var(--accent-soft)] p-3 text-xs text-[var(--accent)]">
                  <strong>Nächster Tipp:</strong> {modState.lastCoachFeedback.nextTip}
                </div>

                {modState.lastCoachFeedback.fallbackNote && (
                  <p className="text-[11px] text-[var(--text-muted)]">
                    {modState.lastCoachFeedback.fallbackNote}
                  </p>
                )}
              </div>
            )}

            {/* Animated native <details> Musterlösung */}
            <details className="studio-details">
              <summary>Musterlösung anzeigen &amp; vergleichen</summary>
              <div className="border-t border-[var(--border-subtle)] px-4 py-3.5 text-sm leading-relaxed text-[var(--text-secondary)] whitespace-pre-line">
                {mod.practiceTask.sampleSolution}
              </div>
            </details>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => goToStep(1)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Zurück zu Schritt 1
            </button>
            <button
              type="button"
              onClick={() => goToStep(3)}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-fg)] shadow-[var(--shadow-sm)] hover:bg-[var(--accent-hover)]"
            >
              Weiter zu Schritt 3: Selbst-Check &amp; Mastery
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: SELBST-CHECK & MASTERY */}
      {step === 3 && (
        <div className="space-y-5">
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-[var(--shadow-sm)] space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wide text-[var(--accent)]">
                  Selbst-Check &amp; Mastery-Gate
                </span>
                <h2 className="mt-0.5 text-lg font-semibold text-[var(--text-primary)]">
                  Ehrliche Abnahme aller Success-Kriterien für {mod.id}
                </h2>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  Wenn du dieses Modul als <strong>Mastered</strong> abschließt, erhalten alle beherrschten Voraussetzungen automatisch{' '}
                  <strong>+20 % FIRe-Erinnerungskredit</strong>.
                </p>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${statusBadge.cls}`}
              >
                <StatusIcon className="h-3.5 w-3.5" aria-hidden="true" />
                {statusBadge.label}
              </span>
            </div>

            {/* Readiness summary */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs">
                <div className="text-[var(--text-muted)]">Diagnostic Drills</div>
                <div className="mt-1 font-mono text-base font-semibold text-[var(--text-primary)]">
                  {drillsDone}/2 bearbeitet
                </div>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs">
                <div className="text-[var(--text-muted)]">Praxis-Entwurf</div>
                <div className="mt-1 font-mono text-base font-semibold text-[var(--text-primary)]">
                  {hasDraft ? 'Vorhanden' : 'Noch leer'}
                </div>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs">
                <div className="text-[var(--text-muted)]">Sokratik-Check</div>
                <div
                  className={`mt-1 font-mono text-base font-semibold ${
                    modState.lastSocraticCheck?.status === 'passed'
                      ? 'text-[var(--status-mastered)]'
                      : modState.lastSocraticCheck?.status === 'needs_review'
                        ? 'text-[var(--status-review)]'
                        : 'text-[var(--text-primary)]'
                  }`}
                >
                  {modState.lastSocraticCheck?.status === 'passed'
                    ? 'Bestanden'
                    : modState.lastSocraticCheck?.status === 'needs_review'
                      ? 'Vertiefen'
                      : 'Optional'}
                </div>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs">
                <div className="text-[var(--text-muted)]">Checkliste</div>
                <div className="mt-1 font-mono text-base font-semibold text-[var(--text-primary)]">
                  {checkedCount}/{criteriaCount} geprüft
                </div>
              </div>
            </div>

            <SocraticMasteryCheck
              module={mod}
              practiceDraft={modState.practiceDraft}
              savedRecord={modState.lastSocraticCheck}
              coachProvider={coachProvider}
              isLocked={isLocked}
              onSaveRecord={(record) => onSaveSocraticCheck(mod.id, record)}
              onAcceptAndMaster={handleAcceptSocraticAndMaster}
              onMarkNeedsReview={() => onMarkNeedsReview(mod.id)}
            />

            {/* Checklist */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                <ClipboardCheck className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                Ich kann Folgendes sicher anwenden und vertreten:
              </div>
              <div className="space-y-2">
                {mod.practiceTask.successCriteria.map((crit, idx) => {
                  const checkboxId = `crit-${mod.id}-${idx}`;
                  const checked = Boolean(modState.checkedCriteria[idx]);
                  return (
                    <label
                      key={checkboxId}
                      htmlFor={checkboxId}
                      className={`flex items-start gap-3 rounded-xl border p-3.5 cursor-pointer transition-colors ${
                        checked
                          ? 'border-[var(--status-mastered)] bg-[var(--status-mastered-soft)]/50'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <input
                        id={checkboxId}
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => onToggleCriterion(mod.id, idx, e.target.checked)}
                        className="mt-0.5 h-4 w-4 accent-[var(--accent)]"
                      />
                      <span className="text-sm text-[var(--text-primary)]">{crit}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {creditedBanner && (
              <div
                role="status"
                className="rounded-xl border border-[var(--status-mastered)] bg-[var(--status-mastered-soft)] p-4 flex items-start gap-3 text-sm text-[var(--status-mastered)]"
              >
                <Award className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold">
                    {mod.id} ist jetzt Mastered!
                  </p>
                  {creditedBanner.length > 0 ? (
                    <p className="mt-0.5 text-xs">
                      FIRe-Wiederholungsgutschrift: +20 % Erinnerungskredit für{' '}
                      <span className="font-mono font-semibold">{creditedBanner.join(', ')}</span>.
                    </p>
                  ) : (
                    <p className="mt-0.5 text-xs">
                      Nachfolge-Module in deiner Zone of Proximal Development (ZPD) sind ab sofort freigeschaltet.
                    </p>
                  )}
                </div>
              </div>
            )}

            {isLocked && (
              <div className="rounded-xl border border-[var(--status-review)] bg-[var(--status-review-soft)] p-3 flex items-center gap-2 text-xs text-[var(--status-review)]">
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  Mastery-Abschluss ist gesperrt, bis {missingPrereqs.join(', ')} gemeistert wurde.
                </span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)]">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={isLocked}
                  onClick={handleComplete}
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--status-mastered)] px-4 py-2.5 text-sm font-semibold text-white shadow-[var(--shadow-sm)] hover:brightness-95 disabled:opacity-50"
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  {status === 'mastered'
                    ? 'Mastery erneut bestätigen'
                    : 'Modul als Mastered abschließen'}
                </button>

                <button
                  type="button"
                  disabled={isLocked}
                  onClick={() => onMarkNeedsReview(mod.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-xs sm:text-sm font-medium text-[var(--text-primary)] hover:border-[var(--status-review)] disabled:opacity-50"
                >
                  <RefreshCw className="h-4 w-4 text-[var(--status-review)]" aria-hidden="true" />
                  Als Needs Review markieren
                </button>
              </div>

              {nextZpdId && (
                <button
                  type="button"
                  onClick={() => handleModuleChange(nextZpdId)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-fg)] shadow-[var(--shadow-sm)] hover:bg-[var(--accent-hover)]"
                >
                  <Compass className="h-4 w-4" aria-hidden="true" />
                  Nächster optimaler Knoten (ZPD): {nextZpdId}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </section>

          <div className="flex justify-start">
            <button
              type="button"
              onClick={() => goToStep(2)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Zurück zu Schritt 2
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

import {
  AlertOctagon,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  HelpCircle,
  Layers,
  Lightbulb,
  Lock,
  MessageSquareText,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Unlock,
  XCircle,
} from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { MODULES, MODULE_MAP } from '../../shared/curriculum/index.ts';
import { getModuleDeepDive } from '../../shared/curriculum/deepdives/index.ts';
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
import { scrollToTopSafe } from '../lib/viewTransition.ts';
import { ArchitectureBlueprintCard } from './ArchitectureBlueprintCard.tsx';
import { DevDialogueCheck } from './DevDialogueCheck.tsx';
import { ModuleVisualDiagram } from './diagrams/ModuleVisualDiagram.tsx';
import { MiniLabHost } from './labs/MiniLabHost.tsx';
import { PrimarySourcesSection } from './PrimarySourcesSection.tsx';
import { SocraticMasteryCheck } from './SocraticMasteryCheck.tsx';

export type StudioStep = 1 | 2 | 3 | 4;

interface LessonStudioProps {
  moduleId: ModuleId;
  initialStep?: StudioStep;
  progress: UserProgressPayload;
  coachProvider: CoachProvider;
  onSelectModule: (id: ModuleId, nextStep?: StudioStep) => void;
  onBackToGraph: () => void;
  onQuickDefine: (termId: string, invoker?: HTMLElement | null) => void;
  onRecordDrill: (moduleId: ModuleId, drillId: string, optionId: string) => void;
  onUpdateDraft: (moduleId: ModuleId, draft: string) => void;
  onSaveCoachFeedback: (moduleId: ModuleId, evaluation: CoachEvaluation) => void;
  onSaveSocraticCheck: (moduleId: ModuleId, record: SocraticCheckRecord) => void;
  onCodeChallengePassed: (moduleId: ModuleId) => void;
  onToggleCriterion: (moduleId: ModuleId, index: number, checked: boolean) => void;
  onCompleteMastery: (moduleId: ModuleId) => ModuleId[];
  onMarkNeedsReview: (moduleId: ModuleId) => void;
  onMarkTier0Known: () => void;
}

export function LessonStudio({
  moduleId,
  initialStep = 1,
  progress,
  coachProvider,
  onSelectModule,
  onBackToGraph,
  onQuickDefine,
  onRecordDrill,
  onUpdateDraft,
  onSaveCoachFeedback,
  onSaveSocraticCheck,
  onCodeChallengePassed,
  onToggleCriterion,
  onCompleteMastery,
  onMarkNeedsReview,
  onMarkTier0Known,
}: LessonStudioProps) {
  const [step, setStep] = useState<StudioStep>(initialStep);
  const [coachLoading, setCoachLoading] = useState(false);
  const [coachError, setCoachError] = useState<string | null>(null);
  const [creditedBanner, setCreditedBanner] = useState<ModuleId[] | null>(null);

  const switcherId = useId();
  const draftAreaId = useId();
  const tabIdPrefix = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const coachAbortRef = useRef<AbortController | null>(null);

  const mod = MODULE_MAP[moduleId] ?? MODULE_MAP.B1;
  const deepDive = useMemo(() => getModuleDeepDive(mod.id), [mod.id]);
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
  const codePassed = Boolean(modState.codeChallengePassed);

  const goToStep = (next: StudioStep) => {
    setStep(next);
    scrollToTopSafe();
  };

  useEffect(() => {
    coachAbortRef.current?.abort();
    coachAbortRef.current = null;
    setCoachLoading(false);
    setStep(initialStep);
    setCreditedBanner(null);
    setCoachError(null);
    scrollToTopSafe();
  }, [moduleId, initialStep]);

  useEffect(() => {
    return () => {
      coachAbortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (document.querySelector('dialog[open]')) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      const tag = t?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || t?.isContentEditable) return;
      if (e.key === '1' || e.key === '2' || e.key === '3' || e.key === '4') {
        e.preventDefault();
        goToStep(Number(e.key) as StudioStep);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleModuleChange = (nextId: ModuleId, nextStep: StudioStep = 1) => {
    coachAbortRef.current?.abort();
    coachAbortRef.current = null;
    setCoachLoading(false);
    setCreditedBanner(null);
    setCoachError(null);
    setStep(nextStep);
    onSelectModule(nextId, nextStep);
  };

  const handleRequestCoach = async () => {
    if (coachLoading) return;
    setCoachError(null);
    const trimmed = modState.practiceDraft.trim();
    if (trimmed.length < 15) {
      setCoachError(
        'Bitte schreibe zuerst mindestens 15 Zeichen in deinen Entwurf, bevor du Coach-Feedback anforderst.'
      );
      return;
    }
    coachAbortRef.current?.abort();
    const controller = new AbortController();
    coachAbortRef.current = controller;
    setCoachLoading(true);
    try {
      const { evaluation } = await api.evaluateCoach(mod.id, trimmed, controller.signal);
      if (controller.signal.aborted) return;
      onSaveCoachFeedback(mod.id, evaluation);
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError' || controller.signal.aborted) {
        return;
      }
      setCoachError(
        err instanceof Error
          ? err.message
          : 'KI-Coach-Abruf fehlgeschlagen. Bitte versuche es erneut.'
      );
    } finally {
      if (coachAbortRef.current === controller) {
        coachAbortRef.current = null;
        setCoachLoading(false);
      }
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
          cls: 'bg-[var(--md-sys-color-tertiary-container)] text-[var(--md-sys-color-on-tertiary-container)]',
          Icon: CheckCircle2,
        }
      : status === 'review'
        ? {
            label: `Needs Review · ${memoryStrength}%`,
            cls: 'bg-[var(--md-sys-color-warning-container)] text-[var(--md-sys-color-on-warning-container)]',
            Icon: RefreshCw,
          }
        : status === 'open'
          ? {
              label: 'Offen (in ZPD)',
              cls: 'bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]',
              Icon: Unlock,
            }
          : {
              label: 'Locked (Voraussetzung fehlt)',
              cls: 'bg-[var(--md-sys-color-surface-container)] text-[var(--md-sys-color-on-surface-variant)]',
              Icon: Lock,
            };

  const StatusIcon = statusBadge.Icon;

  const studioTabs: ReadonlyArray<{ id: StudioStep; label: string; sub: string }> = [
    { id: 1, label: '1 · Verstehen & Lab', sub: 'Konzept, Grafik & Lab' },
    {
      id: 2,
      label: `2 · Dev-Dialog${codePassed ? ' ✓' : ''}`,
      sub: 'Tech-Klartext & Quellen',
    },
    { id: 3, label: `3 · Drills & Praxis (${drillsDone}/2)`, sub: 'Transfer & KI-Coach' },
    {
      id: 4,
      label: `4 · Mastery (${checkedCount}/${criteriaCount})`,
      sub: 'Sokratik & Abnahme',
    },
  ];

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % studioTabs.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + studioTabs.length) % studioTabs.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = studioTabs.length - 1;
    if (nextIdx === null) return;
    e.preventDefault();
    const target = studioTabs[nextIdx];
    goToStep(target.id);
    tabRefs.current[nextIdx]?.focus();
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Studio Top Bar */}
      <div className="lms-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 flex-wrap items-center gap-2.5 w-full sm:w-auto">
            <button type="button" onClick={onBackToGraph} className="m3-btn-outlined text-xs">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Wissensgraph
            </button>

            <div className="flex min-w-0 items-center gap-2 w-full sm:w-auto">
              <label htmlFor={switcherId} className="visually-hidden">
                Modul wechseln
              </label>
              <select
                id={switcherId}
                value={mod.id}
                onChange={(e) => handleModuleChange(e.target.value as ModuleId)}
                className="min-h-9 min-w-0 max-w-full w-full sm:w-auto rounded-full border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] px-4 py-1.5 text-xs font-medium text-[var(--md-sys-color-on-surface)]"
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
            <span className="text-xs font-medium text-[var(--md-sys-color-on-surface-variant)] tabular-nums">
              {mod.tierLabel} · ~{mod.durationMinutes} Min.
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold tabular-nums ${statusBadge.cls}`}
            >
              <StatusIcon className="h-3.5 w-3.5" aria-hidden="true" />
              {statusBadge.label}
            </span>
          </div>
        </div>

        <div className="space-y-1.5">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--md-sys-color-primary)]">
            {mod.id} · {deepDive.primarySources.length} Primärquellen
          </p>
          <h1 className="font-display text-2xl sm:text-[1.75rem] font-semibold leading-tight text-[var(--md-sys-color-on-surface)]">
            {mod.title}
          </h1>
          <p className="text-sm sm:text-[15px] leading-relaxed text-[var(--md-sys-color-on-surface-variant)] max-w-[72ch]">
            {mod.subtitle}
          </p>
        </div>

        {/* 4-Segment Visual Cobalt Progress Stepper */}
        <ul
          role="tablist"
          aria-label="Lernstudio Schritte"
          className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1 list-none m-0 p-0"
        >
          {studioTabs.map((tab, idx) => {
            const active = step === tab.id;
            const passed = tab.id < step;
            return (
              <li key={tab.id} role="presentation">
                <button
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  id={`${tabIdPrefix}-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls={`${tabIdPrefix}-panel-${tab.id}`}
                  tabIndex={active ? 0 : -1}
                  onClick={() => goToStep(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={`w-full rounded-xl p-2 text-left transition-colors ${
                    active
                      ? 'bg-[var(--track-ai-tint)] text-[var(--md-sys-color-on-surface)]'
                      : 'text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-surface-container-low)] hover:text-[var(--md-sys-color-on-surface)]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="mb-2 block h-2 w-full rounded-full"
                    style={{
                      background: active
                        ? 'linear-gradient(90deg, var(--md-sys-color-primary), #0891b2)'
                        : passed
                          ? 'var(--md-sys-color-primary)'
                          : 'var(--md-sys-color-surface-container-high)',
                      opacity: active || passed ? 1 : 0.75,
                    }}
                  />
                  <span className="block text-xs font-bold leading-tight tabular-nums">
                    {tab.label}
                  </span>
                  <span className="block mt-0.5 text-[10px] opacity-80">
                    {tab.sub}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Locked Prerequisite Notice */}
      {isLocked && (
        <div
          role="status"
          className="rounded-2xl border border-[var(--md-sys-color-warning)] bg-[var(--md-sys-color-warning-container)]/60 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="space-y-1">
            <p className="text-sm font-semibold text-[var(--md-sys-color-on-warning-container)]">
              Voraussetzungen noch nicht abgeschlossen ({missingPrereqs.join(', ')})
            </p>
            <p className="text-xs text-[var(--md-sys-color-on-surface)]">
              Du kannst Inhalte, Tech-Klartext und Primärquellen schon ansehen — das Mastery-Gate öffnet sich, sobald alle Vorgänger-Knoten gemeistert sind.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {missingPrereqs.map((pid) => (
              <button
                key={pid}
                type="button"
                onClick={() => handleModuleChange(pid)}
                className="m3-btn-outlined text-xs bg-[var(--md-sys-color-surface-container-lowest)]"
              >
                Zu {pid} ({MODULE_MAP[pid]?.shortTitle})
              </button>
            ))}
            {mod.tier >= 1 &&
              missingPrereqs.every((pid) => ['B1', 'B2', 'B3', 'B4'].includes(pid)) && (
                <button type="button" onClick={onMarkTier0Known} className="m3-btn-filled text-xs">
                  Tier 0 als bekannt markieren
                </button>
              )}
          </div>
        </div>
      )}

      {/* STEP 1: VERSTEHEN & LAB */}
      {step === 1 && (
        <div
          id={`${tabIdPrefix}-panel-1`}
          role="tabpanel"
          aria-labelledby={`${tabIdPrefix}-tab-1`}
          className="space-y-6"
        >
          {/* Plain Explanation + Analogy + Quick-Define Term Chips */}
          <section className="m3-card-elevated p-5 sm:p-6 space-y-5">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-primary)]">
                <Lightbulb className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="text-lg font-bold text-[var(--md-sys-color-on-surface)]">
                Einfach erklärt — ohne Fachchinesisch
              </h2>
            </div>

            <div className="space-y-3 text-sm sm:text-[15px] leading-relaxed text-[var(--md-sys-color-on-surface-variant)] max-w-[72ch]">
              {mod.plainExplanation.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>

            <div className="rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4">
              <span className="text-xs font-semibold uppercase tracking-wide text-[var(--md-sys-color-primary)]">
                Alltagsbild · {mod.analogy.title}
              </span>
              <p className="mt-1 text-sm leading-relaxed text-[var(--md-sys-color-on-surface)]">
                {mod.analogy.description}
              </p>
            </div>

            {/* Clickable Quick-Define Chips */}
            <div className="space-y-2 pt-1">
              <span className="text-xs font-semibold uppercase tracking-wide text-[var(--md-sys-color-on-surface-variant)]">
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
                      className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] px-3 py-1 text-xs font-medium text-[var(--md-sys-color-on-surface)] transition-colors hover:border-[var(--md-sys-color-primary)] hover:bg-[var(--md-sys-color-primary-container)] hover:text-[var(--md-sys-color-on-primary-container)]"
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

          {/* Embedded Mini-Lab */}
          {mod.labId && mod.labTitle && (
            <MiniLabHost labId={mod.labId} title={mod.labTitle} />
          )}

          {/* Structured Framework */}
          <section className="m3-card-elevated p-5 sm:p-6 space-y-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wide text-[var(--md-sys-color-primary)]">
                Entscheidungs-Framework
              </span>
              <h2 className="mt-0.5 text-lg font-bold text-[var(--md-sys-color-on-surface)]">
                {mod.framework.title}
              </h2>
              <p className="mt-1 text-sm text-[var(--md-sys-color-on-surface-variant)]">
                {mod.framework.summary}
              </p>
            </div>

            <div className="grid gap-3.5 md:grid-cols-2">
              {mod.framework.pillars.map((pillar) => (
                <article
                  key={pillar.title}
                  className="rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 flex flex-col justify-between gap-2.5"
                >
                  <div>
                    <h3 className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]">
                      {pillar.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
                      {pillar.description}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[var(--md-sys-color-primary-container)] px-3 py-1.5 text-xs font-medium text-[var(--md-sys-color-on-primary-container)]">
                    PM-Merksatz: {pillar.pmTakeaway}
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Worked Example + Praxis Scenario */}
          <div className="grid gap-5 lg:grid-cols-2">
            <section className="m3-card-elevated p-5 sm:p-6 space-y-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wide text-[var(--md-sys-color-primary)]">
                  Schritt-für-Schritt Worked Example
                </span>
                <h2 className="mt-0.5 text-base font-bold text-[var(--md-sys-color-on-surface)]">
                  {mod.workedExample.title}
                </h2>
                <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">
                  {mod.workedExample.context}
                </p>
              </div>

              <ol className="space-y-3">
                {mod.workedExample.steps.map((s) => (
                  <li
                    key={s.stepNumber}
                    className="rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-3.5"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--md-sys-color-primary)] font-mono text-xs font-bold text-[var(--md-sys-color-on-primary)]">
                        {s.stepNumber}
                      </span>
                      <h3 className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]">
                        {s.title}
                      </h3>
                    </div>
                    <p className="mt-1.5 text-sm text-[var(--md-sys-color-on-surface-variant)]">
                      {s.detail}
                    </p>
                    {s.artifact && (
                      <pre className="mt-2 overflow-x-auto rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-lowest)] px-3 py-2 font-mono text-xs text-[var(--md-sys-color-on-surface)]">
                        {s.artifact}
                      </pre>
                    )}
                  </li>
                ))}
              </ol>
            </section>

            <div className="space-y-5">
              {/* Praxis Scenario */}
              <section className="m3-card-elevated p-5 sm:p-6 space-y-3">
                <span className="text-xs font-semibold uppercase tracking-wide text-[var(--md-sys-color-primary)]">
                  Praxis-Szenario
                </span>
                <h2 className="text-base font-bold text-[var(--md-sys-color-on-surface)]">
                  {mod.praxisScenario.title}
                </h2>
                <div className="space-y-2.5 text-sm">
                  <div>
                    <span className="font-semibold text-[var(--md-sys-color-on-surface)]">
                      Ausgangslage:{' '}
                    </span>
                    <span className="text-[var(--md-sys-color-on-surface-variant)]">
                      {mod.praxisScenario.situation}
                    </span>
                  </div>
                  <div>
                    <span className="font-semibold text-[var(--md-sys-color-error)]">
                      Risiko / Hürde:{' '}
                    </span>
                    <span className="text-[var(--md-sys-color-on-surface-variant)]">
                      {mod.praxisScenario.challenge}
                    </span>
                  </div>
                  <div className="rounded-2xl border border-[var(--md-sys-color-tertiary)]/50 bg-[var(--md-sys-color-tertiary-container)]/50 p-3.5">
                    <span className="font-semibold text-[var(--md-sys-color-tertiary)]">
                      Lösung:{' '}
                    </span>
                    <span className="text-[var(--md-sys-color-on-surface)]">
                      {mod.praxisScenario.solution}
                    </span>
                  </div>
                </div>
              </section>

              {/* Anti-Patterns */}
              <section className="m3-card-elevated p-5 sm:p-6 space-y-3">
                <div className="flex items-center gap-2">
                  <ShieldAlert
                    className="h-4 w-4 text-[var(--md-sys-color-error)]"
                    aria-hidden="true"
                  />
                  <h2 className="text-base font-bold text-[var(--md-sys-color-on-surface)]">
                    Typische Anti-Patterns
                  </h2>
                </div>
                <div className="space-y-2.5">
                  {mod.antiPatterns.map((ap) => (
                    <div
                      key={ap.title}
                      className="rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-3.5 text-sm space-y-1"
                    >
                      <h3 className="font-semibold text-[var(--md-sys-color-error)]">{ap.title}</h3>
                      <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
                        <strong>Symptom:</strong> {ap.symptom}
                      </p>
                      <p className="text-xs text-[var(--md-sys-color-tertiary)]">
                        <strong>Gegenmittel:</strong> {ap.fix}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>

          <div className="flex justify-end">
            <button type="button" onClick={() => goToStep(2)} className="m3-btn-filled text-sm">
              Weiter zu Schritt 2: Tech-Klartext &amp; Dev-Dialog
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: TECH-KLARTEXT, ARCHITEKTUR, DEV-DIALOG & PRIMÄRQUELLEN */}
      {step === 2 && (
        <div
          id={`${tabIdPrefix}-panel-2`}
          role="tabpanel"
          aria-labelledby={`${tabIdPrefix}-tab-2`}
          className="space-y-6"
        >
          {/* 1. Architecture Summary & Must-Know Takeaways */}
          <section className="m3-card-tonal p-5 sm:p-6 space-y-5">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-primary)]">
                <Layers className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <span className="text-xs font-semibold uppercase tracking-wide text-[var(--md-sys-color-primary)]">
                  Was unter der Haube passiert · Ohne Programmieren
                </span>
                <h2 className="text-lg font-bold text-[var(--md-sys-color-on-surface)]">
                  Architektur-Klartext für {mod.id}: {mod.shortTitle}
                </h2>
              </div>
            </div>

            <p className="text-sm sm:text-[15px] leading-relaxed text-[var(--md-sys-color-on-surface-variant)] max-w-[78ch]">
              {deepDive.architectureSummary}
            </p>

            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--md-sys-color-on-surface-variant)]">
                Muss man im Meeting wissen
              </p>
              <div className="grid gap-3 md:grid-cols-2">
                {deepDive.mustKnowTakeaways.map((fact, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2.5 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-lowest)] p-3.5 text-sm leading-relaxed text-[var(--md-sys-color-on-surface)]"
                  >
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 mt-0.5 text-[var(--md-sys-color-primary)]"
                      aria-hidden="true"
                    />
                    <span>{fact}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 2. Dev-Translator: Was Coder & Anbieter sagen -> Was es wirklich bedeutet */}
          <section className="m3-card-elevated p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]">
                <MessageSquareText className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <span className="text-xs font-semibold uppercase tracking-wide text-[var(--md-sys-color-primary)]">
                  Dev-Übersetzer
                </span>
                <h2 className="text-lg font-bold text-[var(--md-sys-color-on-surface)]">
                  Was Coder &amp; Anbieter sagen → Was es wirklich bedeutet
                </h2>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {deepDive.devTranslations.map((item) => (
                <article
                  key={item.devSays}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4"
                >
                  <div className="space-y-2">
                    <span className="inline-block rounded-full bg-[var(--md-sys-color-secondary-container)] px-3 py-0.5 font-mono text-xs font-semibold text-[var(--md-sys-color-on-secondary-container)]">
                      „{item.devSays.trim().replace(/^„+|“+$/g, '')}“
                    </span>
                    <p className="text-sm leading-relaxed text-[var(--md-sys-color-on-surface)]">
                      {item.plainMeaning}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[var(--md-sys-color-primary-container)] px-3 py-2 text-xs leading-relaxed text-[var(--md-sys-color-on-primary-container)]">
                    <strong>Warum es fürs Geschäft zählt:</strong> {item.businessImpact}
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* 3. Read-only compact JSON Blueprint */}
          <ArchitectureBlueprintCard blueprint={deepDive.blueprint} />

          {/* 4. Top 3 Questions for Tech & Vendor Meetings */}
          <section className="m3-card-elevated p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-primary)]">
                <HelpCircle className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <span className="text-xs font-semibold uppercase tracking-wide text-[var(--md-sys-color-primary)]">
                  Meeting-Spickzettel
                </span>
                <h2 className="text-lg font-bold text-[var(--md-sys-color-on-surface)]">
                  Die 3 wichtigsten Rückfragen fürs Tech- &amp; Vendor-Meeting
                </h2>
              </div>
            </div>

            <div className="space-y-4">
              {deepDive.meetingQuestions.map((mq, idx) => (
                <article
                  key={idx}
                  className="rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 sm:p-5 space-y-3"
                >
                  <div className="flex items-start gap-2.5">
                    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--md-sys-color-primary)] font-mono text-xs font-bold text-[var(--md-sys-color-on-primary)]">
                      {idx + 1}
                    </span>
                    <h3 className="text-sm sm:text-base font-semibold text-[var(--md-sys-color-on-surface)]">
                      „{mq.question.trim().replace(/^„+|“+$/g, '')}“
                    </h3>
                  </div>

                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="rounded-2xl border border-[var(--md-sys-color-tertiary)]/50 bg-[var(--md-sys-color-tertiary-container)]/45 p-3.5 text-xs leading-relaxed text-[var(--md-sys-color-on-surface)] space-y-1">
                      <div className="inline-flex items-center gap-1.5 font-semibold text-[var(--md-sys-color-tertiary)]">
                        <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                        Gute Antwort (Grünes Signal)
                      </div>
                      <p>{mq.goodAnswer}</p>
                    </div>
                    <div className="rounded-2xl border border-[var(--md-sys-color-error)]/50 bg-[var(--md-sys-color-error-container)]/50 p-3.5 text-xs leading-relaxed text-[var(--md-sys-color-on-surface)] space-y-1">
                      <div className="inline-flex items-center gap-1.5 font-semibold text-[var(--md-sys-color-error)]">
                        <AlertOctagon className="h-4 w-4" aria-hidden="true" />
                        Warnsignal (Red Flag)
                      </div>
                      <p>{mq.redFlag}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* 5. Interactive Dev-Dialog & Risiko-Check */}
          <DevDialogueCheck
            moduleId={mod.id}
            config={deepDive.dialogueCheck}
            alreadyPassed={codePassed}
            onAllPassed={() => onCodeChallengePassed(mod.id)}
          />

          {/* 6. Verified Primary Sources */}
          <PrimarySourcesSection sources={deepDive.primarySources} />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button type="button" onClick={() => goToStep(1)} className="m3-btn-outlined text-sm">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Zurück zu Schritt 1
            </button>
            <button type="button" onClick={() => goToStep(3)} className="m3-btn-filled text-sm">
              Weiter zu Schritt 3: Drills &amp; Praxis
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: DRILLS & PRAXIS */}
      {step === 3 && (
        <div
          id={`${tabIdPrefix}-panel-3`}
          role="tabpanel"
          aria-labelledby={`${tabIdPrefix}-tab-3`}
          className="space-y-6"
        >
          {/* 2 Diagnostic Drills */}
          <section className="m3-card-elevated p-5 sm:p-6 space-y-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wide text-[var(--md-sys-color-primary)]">
                Diagnostic Drills
              </span>
              <h2 className="mt-0.5 text-lg font-bold text-[var(--md-sys-color-on-surface)]">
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
                    className="rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <span className="font-mono text-xs text-[var(--md-sys-color-on-surface-variant)]">
                          Drill {idx + 1}/2
                        </span>
                        {drill.context && (
                          <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
                            {drill.context}
                          </p>
                        )}
                        <h3 className="mt-1 text-sm sm:text-base font-semibold text-[var(--md-sys-color-on-surface)]">
                          {drill.question}
                        </h3>
                      </div>
                      {picked && (
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-xs font-semibold ${
                            isCorrect
                              ? 'bg-[var(--md-sys-color-tertiary-container)] text-[var(--md-sys-color-on-tertiary-container)]'
                              : 'bg-[var(--md-sys-color-error-container)] text-[var(--md-sys-color-on-error-container)]'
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
                            className={`w-full text-left rounded-2xl border-2 p-3.5 transition-colors ${
                              selected
                                ? optCorrect
                                  ? 'border-[var(--md-sys-color-tertiary)] bg-[var(--md-sys-color-tertiary-container)]/50'
                                  : 'border-[var(--md-sys-color-error)] bg-[var(--md-sys-color-error-container)]/55'
                                : 'border-[var(--md-sys-color-outline-variant)]/70 bg-[var(--md-sys-color-surface-container-lowest)] hover:border-[var(--md-sys-color-primary)]'
                            }`}
                          >
                            <div className="flex items-start gap-2.5 text-sm">
                              <span className="font-mono font-bold text-[var(--md-sys-color-on-surface-variant)] uppercase">
                                {opt.id})
                              </span>
                              <span className="font-medium text-[var(--md-sys-color-on-surface)]">
                                {opt.label}
                              </span>
                            </div>
                            {selected && (
                              <p className="mt-2 ml-6 text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
                                {opt.rationale}
                              </p>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {picked && (
                      <div className="rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-lowest)] px-3.5 py-2.5 text-xs text-[var(--md-sys-color-on-surface)]">
                        <strong>Merksatz:</strong> {drill.takeaway}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Practice Task + AI Coach + Musterlösung */}
          <section className="m3-card-elevated p-5 sm:p-6 space-y-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wide text-[var(--md-sys-color-primary)]">
                Transfer in die Praxis
              </span>
              <h2 className="mt-0.5 text-lg font-bold text-[var(--md-sys-color-on-surface)]">
                {mod.practiceTask.title}
              </h2>
              <p className="mt-1 text-sm text-[var(--md-sys-color-on-surface-variant)]">
                <strong>Szenario:</strong> {mod.practiceTask.scenario}
              </p>
              <p className="mt-2 text-sm font-medium text-[var(--md-sys-color-on-surface)]">
                {mod.practiceTask.prompt}
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--md-sys-color-on-surface-variant)]">
                Success-Kriterien für deine Lösung
              </p>
              <ul className="mt-2 space-y-1.5 text-sm text-[var(--md-sys-color-on-surface-variant)] list-disc pl-5">
                {mod.practiceTask.successCriteria.map((c, idx) => (
                  <li key={idx}>{c}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor={draftAreaId}
                  className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]"
                >
                  Dein Entwurf
                </label>
                <span className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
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
                className="w-full rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] px-4 py-3 text-sm leading-relaxed text-[var(--md-sys-color-on-surface)] placeholder:text-[var(--md-sys-color-on-surface-variant)]"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => void handleRequestCoach()}
                disabled={coachLoading}
                className="m3-btn-filled min-w-[15rem] justify-center text-sm disabled:opacity-60"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                {coachLoading ? 'Coach wertet aus…' : 'KI-Coach Feedback anfordern'}
              </button>

              <span className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
                Aktiver Coach: <span className="font-mono font-semibold">{coachProvider}</span>
              </span>
            </div>

            {coachError && (
              <div
                role="alert"
                className="rounded-2xl border border-[var(--md-sys-color-error)] bg-[var(--md-sys-color-error-container)] p-3.5 text-xs font-medium text-[var(--md-sys-color-on-error-container)]"
              >
                {coachError}
              </div>
            )}

            {modState.lastCoachFeedback && (
              <div className="rounded-2xl border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface-container-low)] p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--md-sys-color-outline-variant)] pb-3">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wide text-[var(--md-sys-color-primary)]">
                      KI-Coach Feedback ({modState.lastCoachFeedback.modelName})
                    </span>
                    <h3 className="text-base font-semibold text-[var(--md-sys-color-on-surface)]">
                      Einschätzung: {modState.lastCoachFeedback.verdict}
                    </h3>
                  </div>
                  <div className="rounded-full border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-lowest)] px-3.5 py-1 font-mono text-base font-bold tabular-nums text-[var(--md-sys-color-primary)]">
                    {modState.lastCoachFeedback.score}/100
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-[var(--md-sys-color-on-surface)]">
                  {modState.lastCoachFeedback.summary}
                </p>

                <div className="grid gap-3 md:grid-cols-2">
                  <div className="rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-lowest)] p-3.5 space-y-1.5">
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-[var(--md-sys-color-tertiary)]">
                      Erfüllte Kriterien &amp; Stärken
                    </h4>
                    <ul className="space-y-1 text-xs text-[var(--md-sys-color-on-surface-variant)] list-disc pl-4">
                      {modState.lastCoachFeedback.metCriteria.map((item, i) => (
                        <li key={`met-${i}`}>{item}</li>
                      ))}
                      {modState.lastCoachFeedback.strengths.map((item, i) => (
                        <li key={`str-${i}`}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-lowest)] p-3.5 space-y-1.5">
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-[var(--md-sys-color-warning)]">
                      Offene Punkte &amp; Lücken
                    </h4>
                    <ul className="space-y-1 text-xs text-[var(--md-sys-color-on-surface-variant)] list-disc pl-4">
                      {modState.lastCoachFeedback.openCriteria.map((item, i) => (
                        <li key={`open-${i}`}>{item}</li>
                      ))}
                      {modState.lastCoachFeedback.gaps.map((item, i) => (
                        <li key={`gap-${i}`}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="rounded-2xl bg-[var(--md-sys-color-primary-container)] p-3.5 text-xs text-[var(--md-sys-color-on-primary-container)]">
                  <strong>Nächster Tipp:</strong> {modState.lastCoachFeedback.nextTip}
                </div>

                {modState.lastCoachFeedback.fallbackNote && (
                  <p className="text-[11px] text-[var(--md-sys-color-on-surface-variant)]">
                    {modState.lastCoachFeedback.fallbackNote}
                  </p>
                )}
              </div>
            )}

            {/* Animated native <details> Musterlösung */}
            <details className="studio-details">
              <summary>Musterlösung anzeigen &amp; vergleichen</summary>
              <div className="border-t border-[var(--md-sys-color-outline-variant)] px-5 py-4 text-sm leading-relaxed text-[var(--md-sys-color-on-surface-variant)] whitespace-pre-line">
                {mod.practiceTask.sampleSolution}
              </div>
            </details>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button type="button" onClick={() => goToStep(2)} className="m3-btn-outlined text-sm">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Zurück zu Schritt 2
            </button>
            <button type="button" onClick={() => goToStep(4)} className="m3-btn-filled text-sm">
              Weiter zu Schritt 4: Selbst-Check &amp; Mastery
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: SELBST-CHECK & MASTERY */}
      {step === 4 && (
        <div
          id={`${tabIdPrefix}-panel-4`}
          role="tabpanel"
          aria-labelledby={`${tabIdPrefix}-tab-4`}
          className="space-y-6"
        >
          <section className="m3-card-elevated p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wide text-[var(--md-sys-color-primary)]">
                  Selbst-Check &amp; Mastery-Gate
                </span>
                <h2 className="mt-0.5 text-lg font-bold text-[var(--md-sys-color-on-surface)]">
                  Ehrliche Abnahme aller Success-Kriterien für {mod.id}
                </h2>
                <p className="mt-1 text-sm text-[var(--md-sys-color-on-surface-variant)]">
                  Wenn du dieses Modul als <strong>Mastered</strong> abschließt, erhalten alle beherrschten Voraussetzungen automatisch{' '}
                  <strong>+20 % FIRe-Erinnerungskredit</strong>.
                </p>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold tabular-nums ${statusBadge.cls}`}
              >
                <StatusIcon className="h-3.5 w-3.5" aria-hidden="true" />
                {statusBadge.label}
              </span>
            </div>

            {/* Readiness summary */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <div className="rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-3.5 text-xs">
                <div className="text-[var(--md-sys-color-on-surface-variant)]">Tech-Dialog</div>
                <div
                  className={`mt-1 font-mono text-base font-bold ${
                    codePassed
                      ? 'text-[var(--md-sys-color-tertiary)]'
                      : 'text-[var(--md-sys-color-on-surface)]'
                  }`}
                >
                  {codePassed ? 'Bestanden ✓' : 'Optional'}
                </div>
              </div>
              <div className="rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-3.5 text-xs">
                <div className="text-[var(--md-sys-color-on-surface-variant)]">Diagnostic Drills</div>
                <div className="mt-1 font-mono text-base font-bold text-[var(--md-sys-color-on-surface)] tabular-nums">
                  {drillsDone}/2 bearbeitet
                </div>
              </div>
              <div className="rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-3.5 text-xs">
                <div className="text-[var(--md-sys-color-on-surface-variant)]">Praxis-Entwurf</div>
                <div className="mt-1 font-mono text-base font-bold text-[var(--md-sys-color-on-surface)]">
                  {hasDraft ? 'Vorhanden' : 'Noch leer'}
                </div>
              </div>
              <div className="rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-3.5 text-xs">
                <div className="text-[var(--md-sys-color-on-surface-variant)]">Sokratik-Check</div>
                <div
                  className={`mt-1 font-mono text-base font-bold ${
                    modState.lastSocraticCheck?.status === 'passed'
                      ? 'text-[var(--md-sys-color-tertiary)]'
                      : modState.lastSocraticCheck?.status === 'needs_review'
                        ? 'text-[var(--md-sys-color-warning)]'
                        : 'text-[var(--md-sys-color-on-surface)]'
                  }`}
                >
                  {modState.lastSocraticCheck?.status === 'passed'
                    ? 'Bestanden'
                    : modState.lastSocraticCheck?.status === 'needs_review'
                      ? 'Vertiefen'
                      : 'Optional'}
                </div>
              </div>
              <div className="rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-3.5 text-xs">
                <div className="text-[var(--md-sys-color-on-surface-variant)]">Checkliste</div>
                <div className="mt-1 font-mono text-base font-bold text-[var(--md-sys-color-on-surface)] tabular-nums">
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
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--md-sys-color-on-surface)]">
                <ClipboardCheck
                  className="h-4 w-4 text-[var(--md-sys-color-primary)]"
                  aria-hidden="true"
                />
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
                      className={`flex items-start gap-3 rounded-2xl border-2 p-3.5 cursor-pointer transition-colors ${
                        checked
                          ? 'border-[var(--md-sys-color-tertiary)] bg-[var(--md-sys-color-tertiary-container)]/40'
                          : 'border-[var(--md-sys-color-outline-variant)]/70 bg-[var(--md-sys-color-surface-container-low)] hover:border-[var(--md-sys-color-primary)]'
                      }`}
                    >
                      <input
                        id={checkboxId}
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => onToggleCriterion(mod.id, idx, e.target.checked)}
                        className="mt-0.5 h-4 w-4 accent-[var(--md-sys-color-primary)]"
                      />
                      <span className="text-sm text-[var(--md-sys-color-on-surface)]">{crit}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {isLocked && (
              <div className="rounded-2xl border border-[var(--md-sys-color-warning)] bg-[var(--md-sys-color-warning-container)]/60 p-3 flex items-center gap-2 text-xs text-[var(--md-sys-color-on-warning-container)]">
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  Mastery-Abschluss ist gesperrt, bis {missingPrereqs.join(', ')} gemeistert wurde.
                </span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--md-sys-color-outline-variant)]/70">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={isLocked}
                  onClick={handleComplete}
                  className="lms-btn-success min-w-[16.5rem] text-sm disabled:bg-[var(--md-sys-color-surface-container-high)] disabled:text-[var(--md-sys-color-on-surface-variant)] disabled:shadow-none disabled:cursor-not-allowed"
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
                  className="m3-btn-outlined text-xs sm:text-sm disabled:opacity-50"
                >
                  <RefreshCw className="h-4 w-4 text-[var(--md-sys-color-warning)]" aria-hidden="true" />
                  Als Needs Review markieren
                </button>
              </div>

              {nextZpdId && (
                <button
                  type="button"
                  onClick={() => handleModuleChange(nextZpdId)}
                  className="m3-btn-filled text-sm"
                >
                  <Compass className="h-4 w-4" aria-hidden="true" />
                  Nächster ZPD-Knoten: {nextZpdId}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            {creditedBanner && (
              <div
                role="status"
                className="rounded-2xl border border-[var(--md-sys-color-tertiary)] bg-[var(--md-sys-color-tertiary-container)]/60 p-4 flex items-start gap-3 text-sm text-[var(--md-sys-color-on-tertiary-container)]"
              >
                <Award className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold">{mod.id} ist jetzt Mastered!</p>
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
          </section>

          <div className="flex justify-start">
            <button type="button" onClick={() => goToStep(3)} className="m3-btn-outlined text-sm">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Zurück zu Schritt 3
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

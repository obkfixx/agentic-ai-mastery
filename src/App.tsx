import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  getDeepProgressStats,
  getDueReviewModules,
  getMasteryStats,
  getNextZpdModule,
} from '../shared/mastery.ts';
import type { ModuleId } from '../shared/types.ts';
import { AuthAndDataDialog } from './components/AuthAndDataDialog.tsx';
import { CommandSearchDialog } from './components/CommandSearchDialog.tsx';
import { GlossaryView } from './components/GlossaryView.tsx';
import { Header, type AppView } from './components/Header.tsx';
import { LessonScrollProgress } from './components/LessonScrollProgress.tsx';
import { LessonStudio, type StudioStep } from './components/LessonStudio.tsx';
import { QuickDefinePopover } from './components/QuickDefinePopover.tsx';
import { ReviewSessionView } from './components/ReviewSessionView.tsx';
import { SkillGraphView } from './components/SkillGraphView.tsx';
import { StarterBanner } from './components/StarterBanner.tsx';
import { useLearningState } from './hooks/useLearningState.ts';
import { useQuickDefine } from './hooks/useQuickDefine.ts';
import { runViewTransition } from './lib/viewTransition.ts';

export default function App() {
  const state = useLearningState();
  const quickDefine = useQuickDefine();

  const [activeView, setActiveView] = useState<AppView>('graph');
  const [selectedModuleId, setSelectedModuleId] = useState<ModuleId>('B1');
  const [studioInitialStep, setStudioInitialStep] = useState<StudioStep>(1);
  const [highlightedTermId, setHighlightedTermId] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accessLocked = state.accessGateRequired && !state.accessUnlocked;

  const stats = useMemo(() => getMasteryStats(state.progress), [state.progress]);
  const deepStats = useMemo(() => getDeepProgressStats(state.progress), [state.progress]);
  const nextZpdModuleId = useMemo(() => getNextZpdModule(state.progress), [state.progress]);
  const dueReviewCount = useMemo(
    () => getDueReviewModules(state.progress).filter((d) => d.isDue).length,
    [state.progress]
  );

  useEffect(() => {
    const viewTitles: Record<AppView, string> = {
      graph: 'Wissensgraph | Agentic AI Mastery',
      studio: `${selectedModuleId} Lernstudio | Agentic AI Mastery`,
      review: '5-Minuten-Review | Agentic AI Mastery',
      glossary: 'Glossar A–Z | Agentic AI Mastery',
    };
    document.title = viewTitles[activeView];
  }, [activeView, selectedModuleId]);

  useEffect(() => {
    if (accessLocked && searchOpen) {
      setSearchOpen(false);
    }
  }, [accessLocked, searchOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (accessLocked) return;
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [accessLocked]);

  const changeView = useCallback((view: AppView) => {
    runViewTransition(() => {
      setActiveView(view);
    });
  }, []);

  const openModuleInStudio = useCallback(
    (moduleId: ModuleId, initialStep: StudioStep = 1) => {
      runViewTransition(
        () => {
          setSelectedModuleId(moduleId);
          setStudioInitialStep(initialStep);
          state.setLastVisitedModule(moduleId);
          setActiveView('studio');
        },
        'main-content',
        { resetScroll: true }
      );
    },
    [state]
  );

  const openGlossaryTerm = useCallback((termId: string) => {
    runViewTransition(() => {
      setHighlightedTermId(termId);
      setActiveView('glossary');
    });
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--md-sys-color-surface)] text-[var(--md-sys-color-on-surface)]">
      <a href="#main-content" className="skip-link visually-hidden">
        Zum Hauptinhalt springen
      </a>

      {(activeView === 'studio' || activeView === 'review') && <LessonScrollProgress />}

      <Header
        activeView={activeView}
        onChangeView={changeView}
        dueReviewCount={dueReviewCount}
        masteredCount={stats.mastered}
        totalCount={stats.total}
        activeModuleId={selectedModuleId}
        user={state.user}
        syncStatus={state.syncStatus}
        accessLocked={accessLocked}
        onOpenSearch={() => {
          if (!accessLocked) setSearchOpen(true);
        }}
        onOpenAccountModal={() => setAccountOpen(true)}
      />

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 space-y-6 focus:outline-none"
      >
        {activeView === 'graph' && state.progress.isDemoMode && (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--md-sys-color-warning)] bg-[var(--md-sys-color-warning-container)]/60 px-5 py-3.5 text-xs sm:text-sm"
          >
            <div className="flex items-center gap-2.5 text-[var(--md-sys-color-on-surface)]">
              <Info
                className="h-4 w-4 shrink-0 text-[var(--md-sys-color-warning)]"
                aria-hidden="true"
              />
              <span>
                <strong>Demo-Stand aktiv:</strong> Die angezeigten 8 Module sind Beispieldaten zum Ausprobieren von FIRe &amp; Review-Session.
              </span>
            </div>
            <button
              type="button"
              onClick={state.resetAllProgress}
              className="m3-btn-outlined bg-[var(--md-sys-color-surface-container-lowest)] text-xs"
            >
              Auf 0/19 zurücksetzen
            </button>
          </div>
        )}

        {activeView === 'graph' && (
          <StarterBanner
            masteredCount={stats.mastered}
            totalCount={stats.total}
            percentComplete={stats.percentComplete}
            codeChallengesPassed={deepStats.codeChallengesPassed}
            tierProgress={deepStats.tierProgress}
            nextZpdModuleId={nextZpdModuleId}
            dismissed={state.progress.onboardingDismissed}
            onStartNext={() => openModuleInStudio(nextZpdModuleId ?? 'B1', 1)}
            onMarkTier0Known={() => {
              state.markTier0Known();
              setSelectedModuleId('F1');
            }}
            onLoadDemo={state.loadDemo}
            onExportJson={state.handleExportJson}
            onImportJson={state.handleImportJson}
            onDismiss={state.dismissOnboarding}
            onShowError={(msg) => state.showToast('Import fehlgeschlagen', msg, 'warning')}
          />
        )}

        {activeView === 'graph' && (
          <SkillGraphView
            progress={state.progress}
            selectedModuleId={selectedModuleId}
            onSelectModule={setSelectedModuleId}
            onOpenLesson={(id) => openModuleInStudio(id, 1)}
            onSimulateDecay={state.simulateSevenDaysDecay}
            onResetSimulation={state.resetSimulation}
            onOpenReview={() => setActiveView('review')}
          />
        )}

        {activeView === 'studio' && (
          <LessonStudio
            moduleId={selectedModuleId}
            initialStep={studioInitialStep}
            progress={state.progress}
            coachProvider={state.coachProvider}
            onSelectModule={(id, nextStep) => {
              setSelectedModuleId(id);
              setStudioInitialStep(nextStep ?? 1);
              state.setLastVisitedModule(id);
            }}
            onBackToGraph={() => setActiveView('graph')}
            onQuickDefine={quickDefine.openTerm}
            onRecordDrill={state.recordDrillAnswer}
            onUpdateDraft={state.updatePracticeDraft}
            onSaveCoachFeedback={state.saveCoachEvaluation}
            onSaveSocraticCheck={state.saveSocraticCheck}
            onCodeChallengePassed={(id) => state.markCodeChallengePassed(id, true)}
            onToggleCriterion={state.toggleCriterion}
            onCompleteMastery={state.completeModule}
            onMarkNeedsReview={state.markNeedsReview}
            onMarkTier0Known={state.markTier0Known}
          />
        )}

        {activeView === 'review' && (
          <ReviewSessionView
            progress={state.progress}
            onApplyReviewResult={state.applyReviewResult}
            onSimulateSevenDays={state.simulateSevenDaysDecay}
            onResetSimulation={state.resetSimulation}
            onOpenModule={(id) => openModuleInStudio(id, 1)}
          />
        )}

        {activeView === 'glossary' && (
          <GlossaryView
            highlightedTermId={highlightedTermId}
            onOpenModule={(id) => openModuleInStudio(id, 1)}
          />
        )}
      </main>

      <footer className="border-t border-[var(--md-sys-color-outline-variant)]/70 bg-[var(--md-sys-color-surface-container-low)] py-4 text-xs text-[var(--md-sys-color-on-surface-variant)]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 sm:px-6">
          <span>
            Privater Lernbereich · Agentic AI Mastery · Transformation-Manager-Curriculum (19 Module · 19 Labs &amp; Tech-Dialoge · Verifizierte Primärquellen)
          </span>
          <span>
            <button
              type="button"
              onClick={() => setAccountOpen(true)}
              className="font-semibold text-[var(--md-sys-color-primary)] hover:underline"
            >
              Backup / Konto verwalten
            </button>
          </span>
        </div>
      </footer>

      {/* Toast Feedback */}
      {state.toast && (
        <div
          role="status"
          aria-live="polite"
          className="studio-toast fixed bottom-4 right-4 z-40 w-[min(24rem,calc(100vw-2rem))] rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-lowest)] p-4 shadow-[var(--md-sys-elevation-3)] flex items-start gap-3"
        >
          {state.toast.tone === 'success' ? (
            <CheckCircle2
              className="h-5 w-5 shrink-0 text-[var(--md-sys-color-tertiary)]"
              aria-hidden="true"
            />
          ) : state.toast.tone === 'warning' ? (
            <AlertTriangle
              className="h-5 w-5 shrink-0 text-[var(--md-sys-color-warning)]"
              aria-hidden="true"
            />
          ) : (
            <Info
              className="h-5 w-5 shrink-0 text-[var(--md-sys-color-primary)]"
              aria-hidden="true"
            />
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold break-words text-[var(--md-sys-color-on-surface)]">
              {state.toast.title}
            </p>
            {state.toast.detail && (
              <p className="mt-0.5 text-xs leading-relaxed break-words text-[var(--md-sys-color-on-surface-variant)]">
                {state.toast.detail}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={state.dismissToast}
            aria-label="Hinweis schließen"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-surface-container)] hover:text-[var(--md-sys-color-on-surface)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Quick-Define Popover */}
      <QuickDefinePopover
        popoverRef={quickDefine.popoverRef}
        term={quickDefine.activeTerm}
        onClose={quickDefine.closeTerm}
        onOpenModule={(id) => openModuleInStudio(id, 1)}
        onOpenGlossary={openGlossaryTerm}
      />

      {/* Cmd+K Search Dialog */}
      <CommandSearchDialog
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectModule={openModuleInStudio}
        onSelectGlossaryTerm={openGlossaryTerm}
      />

      {/* Account, Access Gate & Settings Dialog */}
      <AuthAndDataDialog
        open={accountOpen}
        user={state.user}
        accessGateRequired={state.accessGateRequired}
        accessUnlocked={state.accessUnlocked}
        allowRegistration={state.allowRegistration}
        googleSsoEnabled={state.googleSsoEnabled}
        storageMode={state.storageMode}
        coachProvider={state.coachProvider}
        onClose={() => setAccountOpen(false)}
        onUnlockAccess={state.unlockWithAccessCode}
        onRegister={state.registerAccount}
        onLogin={state.loginAccount}
        onLogout={state.logoutAccount}
        onMarkTier0Known={state.markTier0Known}
        onLoadDemo={state.loadDemo}
        onExportJson={state.handleExportJson}
        onImportJson={state.handleImportJson}
        onResetAll={state.resetAllProgress}
      />
    </div>
  );
}

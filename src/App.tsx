import { CheckCircle2, Info, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { getDueReviewModules, getMasteryStats } from '../shared/mastery.ts';
import type { ModuleId } from '../shared/types.ts';
import { AuthAndDataDialog } from './components/AuthAndDataDialog.tsx';
import { CommandSearchDialog } from './components/CommandSearchDialog.tsx';
import { GlossaryView } from './components/GlossaryView.tsx';
import { Header, type AppView } from './components/Header.tsx';
import { LessonStudio } from './components/LessonStudio.tsx';
import { QuickDefinePopover } from './components/QuickDefinePopover.tsx';
import { ReviewSessionView } from './components/ReviewSessionView.tsx';
import { SkillGraphView } from './components/SkillGraphView.tsx';
import { StarterBanner } from './components/StarterBanner.tsx';
import { useLearningState } from './hooks/useLearningState.ts';
import { useQuickDefine } from './hooks/useQuickDefine.ts';

export default function App() {
  const state = useLearningState();
  const quickDefine = useQuickDefine();

  const [activeView, setActiveView] = useState<AppView>('graph');
  const [selectedModuleId, setSelectedModuleId] = useState<ModuleId>('B1');
  const [highlightedTermId, setHighlightedTermId] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const stats = useMemo(() => getMasteryStats(state.progress), [state.progress]);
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
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const openModuleInStudio = useCallback(
    (moduleId: ModuleId) => {
      setSelectedModuleId(moduleId);
      state.setLastVisitedModule(moduleId);
      setActiveView('studio');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [state]
  );

  const openGlossaryTerm = useCallback((termId: string) => {
    setHighlightedTermId(termId);
    setActiveView('glossary');
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <a href="#main-content" className="skip-link visually-hidden">
        Zum Hauptinhalt springen
      </a>

      <Header
        activeView={activeView}
        onChangeView={setActiveView}
        dueReviewCount={dueReviewCount}
        masteredCount={stats.mastered}
        totalCount={stats.total}
        activeModuleId={selectedModuleId}
        user={state.user}
        syncStatus={state.syncStatus}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenAccountModal={() => setAccountOpen(true)}
      />

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 space-y-5 focus:outline-none"
      >
        {activeView === 'graph' && state.progress.isDemoMode && (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--status-review)] bg-[var(--status-review-soft)] px-4 py-3 text-xs sm:text-sm"
          >
            <div className="flex items-center gap-2.5 text-[var(--text-primary)]">
              <Info className="h-4 w-4 shrink-0 text-[var(--status-review)]" aria-hidden="true" />
              <span>
                <strong>Demo-Stand aktiv:</strong> Die angezeigten 8 Module sind Beispieldaten zum Ausprobieren von FIRe &amp; Review-Session.
              </span>
            </div>
            <button
              type="button"
              onClick={state.resetAllProgress}
              className="rounded-lg border border-[var(--status-review)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent)]"
            >
              Auf 0/19 zurücksetzen
            </button>
          </div>
        )}

        {activeView === 'graph' && !state.progress.onboardingDismissed && (
          <StarterBanner
            masteredCount={stats.mastered}
            onStartB1={() => openModuleInStudio('B1')}
            onMarkTier0Known={() => {
              state.markTier0Known();
              setSelectedModuleId('F1');
            }}
            onLoadDemo={state.loadDemo}
            onExportJson={state.handleExportJson}
            onImportJson={state.handleImportJson}
            onDismiss={state.dismissOnboarding}
            onShowError={(msg) =>
              window.alert(msg)
            }
          />
        )}

        {activeView === 'graph' && (
          <SkillGraphView
            progress={state.progress}
            selectedModuleId={selectedModuleId}
            onSelectModule={setSelectedModuleId}
            onOpenLesson={openModuleInStudio}
            onSimulateDecay={state.simulateSevenDaysDecay}
            onResetSimulation={state.resetSimulation}
            onOpenReview={() => setActiveView('review')}
          />
        )}

        {activeView === 'studio' && (
          <LessonStudio
            moduleId={selectedModuleId}
            progress={state.progress}
            coachProvider={state.coachProvider}
            onSelectModule={(id) => {
              setSelectedModuleId(id);
              state.setLastVisitedModule(id);
            }}
            onBackToGraph={() => setActiveView('graph')}
            onQuickDefine={quickDefine.openTerm}
            onRecordDrill={state.recordDrillAnswer}
            onUpdateDraft={state.updatePracticeDraft}
            onSaveCoachFeedback={state.saveCoachEvaluation}
            onSaveSocraticCheck={state.saveSocraticCheck}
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
            onOpenModule={openModuleInStudio}
          />
        )}

        {activeView === 'glossary' && (
          <GlossaryView
            highlightedTermId={highlightedTermId}
            onOpenModule={openModuleInStudio}
          />
        )}
      </main>

      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] py-4 text-xs text-[var(--text-muted)]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 sm:px-6">
          <span>
            Privater Lernbereich · Agentic AI Orchestration &amp; Transformationsführung · 19 Module · 19 Grafiken &amp; Labs · Math Academy Way (FIRe &amp; ZPD)
          </span>
          <span>
            <button
              type="button"
              onClick={() => setAccountOpen(true)}
              className="font-medium text-[var(--accent)] hover:underline"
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
          className="fixed bottom-4 right-4 z-40 w-[min(24rem,calc(100vw-2rem))] rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-lg)] flex items-start gap-3"
        >
          {state.toast.tone === 'success' ? (
            <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--status-mastered)]" aria-hidden="true" />
          ) : (
            <Info className="h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              {state.toast.title}
            </p>
            {state.toast.detail && (
              <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                {state.toast.detail}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={state.dismissToast}
            aria-label="Hinweis schließen"
            className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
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
        onOpenModule={openModuleInStudio}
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

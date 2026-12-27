import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MODULE_MAP } from '../../shared/curriculum/index.ts';
import {
  applyReviewDrillResult,
  completeModuleMastery,
  createDemoProgress,
  createInitialProgress,
  createTier0KnownProgress,
  getModuleState,
  markModuleNeedsReview,
  mergeProgress,
  resetDecaySimulation,
  simulateDecayDays,
} from '../../shared/mastery.ts';
import type {
  AuthUser,
  CoachEvaluation,
  CoachProvider,
  ModuleId,
  SocraticCheckRecord,
  UserProgressPayload,
} from '../../shared/types.ts';
import { api } from '../lib/api.ts';
import {
  exportProgressJson,
  loadGuestProgress,
  parseImportedProgressJson,
  saveGuestProgress,
} from '../lib/storage.ts';

export type SyncStatus = 'guest' | 'synced' | 'syncing' | 'error';

export interface ToastNotice {
  id: number;
  title: string;
  detail?: string;
  tone: 'info' | 'success' | 'warning';
}

const SSO_ERROR_MESSAGES: Record<string, string> = {
  google_cancelled: 'Google-Anmeldung wurde abgebrochen.',
  google_not_configured: 'Google-SSO ist noch nicht konfiguriert (Client-ID/Secret fehlen).',
  google_not_allowed: 'Diese Google-E-Mail-Adresse ist für diese Plattform nicht freigeschaltet.',
  google_state_invalid: 'Sicherheitstoken abgelaufen oder ungültig. Bitte versuche es erneut.',
  google_failed: 'Google-Anmeldung fehlgeschlagen. Bitte prüfe Redirect-URI und Logs.',
};

export function useLearningState() {
  const [progress, setProgress] = useState<UserProgressPayload>(() => loadGuestProgress());
  const [user, setUser] = useState<AuthUser | null>(null);
  const [accessGateRequired, setAccessGateRequired] = useState(false);
  const [accessUnlocked, setAccessUnlocked] = useState(true);
  const [allowRegistration, setAllowRegistration] = useState(true);
  const [googleSsoEnabled, setGoogleSsoEnabled] = useState(false);
  const [storageMode, setStorageMode] = useState<'postgres' | 'local-json'>('local-json');
  const [coachProvider, setCoachProvider] = useState<CoachProvider>('local-rubric');
  const [coachModel, setCoachModel] = useState('Local Rubric Coach v1');
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('guest');
  const [authLoading, setAuthLoading] = useState(true);
  const [toast, setToast] = useState<ToastNotice | null>(null);

  const syncTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const userRef = useRef<AuthUser | null>(null);
  const progressRef = useRef<UserProgressPayload>(progress);
  userRef.current = user;

  const showToast = useCallback(
    (title: string, detail?: string, tone: ToastNotice['tone'] = 'info') => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({ id: Date.now(), title, detail, tone });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 5500);
    },
    []
  );

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  const refreshSession = useCallback(async () => {
    const params = new URLSearchParams(window.location.search);
    const ssoResult = params.get('auth_sso');
    const ssoError = params.get('auth_error');
    if (ssoResult || ssoError) {
      params.delete('auth_sso');
      params.delete('auth_error');
      const nextSearch = params.toString();
      const cleanUrl = window.location.pathname + (nextSearch ? `?${nextSearch}` : '') + window.location.hash;
      window.history.replaceState({}, '', cleanUrl);
    }

    try {
      const me = await api.getMe();
      setAccessGateRequired(me.accessGateRequired);
      setAccessUnlocked(me.accessUnlocked);
      setAllowRegistration(me.allowRegistration !== false);
      setGoogleSsoEnabled(Boolean(me.googleSsoEnabled));
      setStorageMode(me.storageMode);
      setCoachProvider(me.coachProvider);
      setCoachModel(me.coachModel);

      if (me.user) {
        setUser(me.user);
        userRef.current = me.user;
        if (me.accessUnlocked) {
          const { progress: serverProgress } = await api.getProgress();
          let resolvedProgress = serverProgress;

          if (ssoResult === 'google_ok') {
            const localGuest = loadGuestProgress();
            if (!localGuest.isDemoMode && Object.keys(localGuest.modules).length > 0) {
              const merged = mergeProgress(serverProgress, localGuest);
              const saved = await api.saveProgress(merged);
              resolvedProgress = saved.progress;
            }
            showToast(
              `Willkommen via Google SSO, ${me.user.displayName}!`,
              'Dein Lernstand wird jetzt automatisch in deinem Konto synchronisiert.',
              'success'
            );
          }

          progressRef.current = resolvedProgress;
          setProgress(resolvedProgress);
          saveGuestProgress(resolvedProgress);
          setSyncStatus('synced');
        }
      } else {
        setUser(null);
        userRef.current = null;
        setSyncStatus('guest');
      }

      if (ssoError) {
        showToast(
          'Google-Anmeldung nicht abgeschlossen',
          SSO_ERROR_MESSAGES[ssoError] || 'Bitte versuche es erneut.',
          'warning'
        );
      }
    } catch {
      setSyncStatus(userRef.current ? 'error' : 'guest');
    } finally {
      setAuthLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void refreshSession();
    return () => {
      if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, [refreshSession]);

  const updateProgress = useCallback(
    (updater: (prev: UserProgressPayload) => UserProgressPayload): UserProgressPayload => {
      const prev = progressRef.current;
      const next = updater(prev);
      if (next === prev) return prev;
      progressRef.current = next;
      setProgress(next);
      saveGuestProgress(next);

      if (userRef.current) {
        setSyncStatus('syncing');
        if (syncTimerRef.current) {
          window.clearTimeout(syncTimerRef.current);
        }
        syncTimerRef.current = window.setTimeout(() => {
          syncTimerRef.current = null;
          if (!userRef.current) return;
          void api
            .saveProgress(next)
            .then(() => {
              if (userRef.current) setSyncStatus('synced');
            })
            .catch(() => {
              if (userRef.current) setSyncStatus('error');
            });
        }, 420);
      } else {
        setSyncStatus('guest');
      }
      return next;
    },
    []
  );

  const setLastVisitedModule = useCallback(
    (moduleId: ModuleId) => {
      updateProgress((prev) => {
        if (prev.lastVisitedModuleId === moduleId) return prev;
        return {
          ...prev,
          lastVisitedModuleId: moduleId,
          updatedAt: new Date().toISOString(),
        };
      });
    },
    [updateProgress]
  );

  const dismissOnboarding = useCallback(() => {
    updateProgress((prev) => ({
      ...prev,
      onboardingDismissed: true,
      updatedAt: new Date().toISOString(),
    }));
  }, [updateProgress]);

  const recordDrillAnswer = useCallback(
    (moduleId: ModuleId, drillId: string, optionId: string) => {
      updateProgress((prev) => {
        const cur = getModuleState(prev, moduleId);
        return {
          ...prev,
          modules: {
            ...prev.modules,
            [moduleId]: {
              ...cur,
              drillAnswers: {
                ...cur.drillAnswers,
                [drillId]: optionId,
              },
            },
          },
          updatedAt: new Date().toISOString(),
        };
      });
    },
    [updateProgress]
  );

  const updatePracticeDraft = useCallback(
    (moduleId: ModuleId, draft: string) => {
      updateProgress((prev) => {
        const cur = getModuleState(prev, moduleId);
        return {
          ...prev,
          modules: {
            ...prev.modules,
            [moduleId]: {
              ...cur,
              practiceDraft: draft,
            },
          },
          updatedAt: new Date().toISOString(),
        };
      });
    },
    [updateProgress]
  );

  const toggleCriterion = useCallback(
    (moduleId: ModuleId, index: number, checked: boolean) => {
      updateProgress((prev) => {
        const cur = getModuleState(prev, moduleId);
        return {
          ...prev,
          modules: {
            ...prev.modules,
            [moduleId]: {
              ...cur,
              checkedCriteria: {
                ...cur.checkedCriteria,
                [index]: checked,
              },
            },
          },
          updatedAt: new Date().toISOString(),
        };
      });
    },
    [updateProgress]
  );

  const saveCoachEvaluation = useCallback(
    (moduleId: ModuleId, evaluation: CoachEvaluation) => {
      updateProgress((prev) => {
        const cur = getModuleState(prev, moduleId);
        return {
          ...prev,
          modules: {
            ...prev.modules,
            [moduleId]: {
              ...cur,
              lastCoachFeedback: evaluation,
            },
          },
          updatedAt: new Date().toISOString(),
        };
      });
    },
    [updateProgress]
  );

  const saveSocraticCheck = useCallback(
    (moduleId: ModuleId, record: SocraticCheckRecord) => {
      updateProgress((prev) => {
        const cur = getModuleState(prev, moduleId);
        return {
          ...prev,
          modules: {
            ...prev.modules,
            [moduleId]: {
              ...cur,
              lastSocraticCheck: record,
            },
          },
          updatedAt: new Date().toISOString(),
        };
      });
    },
    [updateProgress]
  );

  const markCodeChallengePassed = useCallback(
    (moduleId: ModuleId, passed = true) => {
      let newlyPassed = false;
      updateProgress((prev) => {
        const cur = getModuleState(prev, moduleId);
        if (Boolean(cur.codeChallengePassed) === passed) return prev;
        if (passed && !cur.codeChallengePassed) newlyPassed = true;
        return {
          ...prev,
          modules: {
            ...prev.modules,
            [moduleId]: {
              ...cur,
              codeChallengePassed: passed,
            },
          },
          updatedAt: new Date().toISOString(),
        };
      });
      if (newlyPassed) {
        const modTitle = MODULE_MAP[moduleId]?.shortTitle ?? moduleId;
        showToast(
          `Tech-Dialog in ${moduleId} bestanden!`,
          `Alle 3 Szenarien für „${modTitle}“ souverän gelöst.`,
          'success'
        );
      }
    },
    [showToast, updateProgress]
  );

  const completeModule = useCallback(
    (moduleId: ModuleId) => {
      let credited: ModuleId[] = [];
      updateProgress((prev) => {
        const res = completeModuleMastery(prev, moduleId);
        credited = res.creditedModules;
        return res.nextProgress;
      });
      const modTitle = MODULE_MAP[moduleId]?.shortTitle ?? moduleId;
      if (credited.length > 0) {
        showToast(
          `${moduleId} (${modTitle}) gemeistert!`,
          `FIRe-Spaced-Repetition: +20 % Erinnerungskredit für ${credited.join(', ')}.`,
          'success'
        );
      } else {
        showToast(
          `${moduleId} (${modTitle}) als Mastered markiert!`,
          'Du hast die nächsten Aufbau-Knoten im Skill-Graph freigeschaltet.',
          'success'
        );
      }
      return credited;
    },
    [showToast, updateProgress]
  );

  const markNeedsReview = useCallback(
    (moduleId: ModuleId) => {
      updateProgress((prev) => markModuleNeedsReview(prev, moduleId));
      showToast(
        `${moduleId} auf „Needs Review“ gesetzt`,
        'Das Modul erscheint jetzt priorisiert in deiner 5-Minuten-Review-Session.',
        'warning'
      );
    },
    [showToast, updateProgress]
  );

  const applyReviewResult = useCallback(
    (moduleId: ModuleId, correct: boolean) => {
      updateProgress((prev) => applyReviewDrillResult(prev, moduleId, correct));
    },
    [updateProgress]
  );

  const simulateSevenDaysDecay = useCallback(() => {
    updateProgress((prev) => simulateDecayDays(prev, 7));
    showToast(
      '+7 Tage Zeitraffer simuliert',
      'Prüfe im Skill-Graph oder in der 5-Minuten-Review-Session, welche Themen aufgefrischt werden sollten.',
      'info'
    );
  }, [showToast, updateProgress]);

  const resetSimulation = useCallback(() => {
    updateProgress((prev) => resetDecaySimulation(prev));
    showToast('Zeitraffer zurückgesetzt', 'Die Memory-Werte entsprechen wieder dem realen Stand.', 'info');
  }, [showToast, updateProgress]);

  const markTier0Known = useCallback(() => {
    updateProgress((prev) => createTier0KnownProgress(prev));
    showToast(
      'Tier 0 (B1–B4) als bekannt markiert',
      'Alle Tier-1-Module (F1 & F3) sind jetzt direkt in deiner ZPD freigeschaltet.',
      'success'
    );
  }, [showToast, updateProgress]);

  const loadDemo = useCallback(() => {
    updateProgress(() => createDemoProgress());
    showToast(
      'Demo-Lernstand geladen',
      '8 Module bearbeitet (inkl. B2 im Review-Status) — ideal zum Testen von Graph, FIRe & Review-Deck.',
      'info'
    );
  }, [showToast, updateProgress]);

  const resetAllProgress = useCallback(() => {
    updateProgress(() => createInitialProgress());
    showToast('Fortschritt zurückgesetzt', 'Du startest wieder frisch bei Wurzelknoten B1.', 'info');
  }, [showToast, updateProgress]);

  const handleExportJson = useCallback(() => {
    exportProgressJson(progress);
    showToast('JSON-Backup exportiert', 'Die Fortschrittsdatei wurde heruntergeladen.', 'success');
  }, [progress, showToast]);

  const handleImportJson = useCallback(
    (rawText: string) => {
      const parsed = parseImportedProgressJson(rawText);
      updateProgress(() => parsed);
      showToast('Lernstand importiert', 'Dein JSON-Backup wurde erfolgreich geladen.', 'success');
    },
    [showToast, updateProgress]
  );

  const unlockWithAccessCode = useCallback(
    async (code: string) => {
      await api.unlockAccess(code);
      setAccessUnlocked(true);
      await refreshSession();
      showToast('Zugang freigeschaltet', 'Willkommen auf der Lernplattform!', 'success');
    },
    [refreshSession, showToast]
  );

  const registerAccount = useCallback(
    async (params: { email: string; displayName: string; password: string }) => {
      if (syncTimerRef.current) {
        window.clearTimeout(syncTimerRef.current);
        syncTimerRef.current = null;
      }
      const res = await api.register({
        ...params,
        guestProgress: progressRef.current,
      });
      userRef.current = res.user;
      setUser(res.user);
      progressRef.current = res.progress;
      setProgress(res.progress);
      saveGuestProgress(res.progress);
      setSyncStatus('synced');
      showToast(
        `Willkommen, ${res.user.displayName}!`,
        'Dein Konto ist aktiv und dein bisheriger Lernstand wurde übernommen.',
        'success'
      );
    },
    [showToast]
  );

  const loginAccount = useCallback(
    async (params: { email: string; password: string }) => {
      if (syncTimerRef.current) {
        window.clearTimeout(syncTimerRef.current);
        syncTimerRef.current = null;
      }
      const res = await api.login({
        ...params,
        guestProgress: progressRef.current,
      });
      userRef.current = res.user;
      setUser(res.user);
      progressRef.current = res.progress;
      setProgress(res.progress);
      saveGuestProgress(res.progress);
      setSyncStatus('synced');
      showToast(
        `Angemeldet als ${res.user.displayName}`,
        'Konto- und lokaler Gastfortschritt wurden sauber zusammengeführt.',
        'success'
      );
    },
    [showToast]
  );

  const logoutAccount = useCallback(async () => {
    if (syncTimerRef.current) {
      window.clearTimeout(syncTimerRef.current);
      syncTimerRef.current = null;
    }
    await api.logout();
    userRef.current = null;
    setUser(null);
    setSyncStatus('guest');
    showToast('Abgemeldet', 'Du lernst lokal im Gastmodus weiter.', 'info');
  }, [showToast]);

  return useMemo(
    () => ({
      progress,
      user,
      authLoading,
      accessGateRequired,
      accessUnlocked,
      allowRegistration,
      googleSsoEnabled,
      storageMode,
      coachProvider,
      coachModel,
      syncStatus,
      toast,
      showToast,
      dismissToast,
      setLastVisitedModule,
      dismissOnboarding,
      recordDrillAnswer,
      updatePracticeDraft,
      toggleCriterion,
      saveCoachEvaluation,
      saveSocraticCheck,
      markCodeChallengePassed,
      completeModule,
      markNeedsReview,
      applyReviewResult,
      simulateSevenDaysDecay,
      resetSimulation,
      markTier0Known,
      loadDemo,
      resetAllProgress,
      handleExportJson,
      handleImportJson,
      unlockWithAccessCode,
      registerAccount,
      loginAccount,
      logoutAccount,
    }),
    [
      progress,
      user,
      authLoading,
      accessGateRequired,
      accessUnlocked,
      allowRegistration,
      googleSsoEnabled,
      storageMode,
      coachProvider,
      coachModel,
      syncStatus,
      toast,
      showToast,
      dismissToast,
      setLastVisitedModule,
      dismissOnboarding,
      recordDrillAnswer,
      updatePracticeDraft,
      toggleCriterion,
      saveCoachEvaluation,
      saveSocraticCheck,
      markCodeChallengePassed,
      completeModule,
      markNeedsReview,
      applyReviewResult,
      simulateSevenDaysDecay,
      resetSimulation,
      markTier0Known,
      loadDemo,
      resetAllProgress,
      handleExportJson,
      handleImportJson,
      unlockWithAccessCode,
      registerAccount,
      loginAccount,
      logoutAccount,
    ]
  );
}

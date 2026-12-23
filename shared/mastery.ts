import { MODULES, MODULE_MAP } from './curriculum/index.js';
import type {
  MasteryStatus,
  ModuleId,
  ModuleProgressState,
  SocraticCheckRecord,
  UserProgressPayload,
} from './types.js';

const ALL_MODULE_IDS = MODULES.map((m) => m.id);
const MS_PER_DAY = 86_400_000;
const REVIEW_THRESHOLD = 60;

export function createDefaultModuleState(moduleId: ModuleId): ModuleProgressState {
  return {
    moduleId,
    manualStatus: 'none',
    masteredAt: null,
    lastReviewedAt: null,
    memoryStrength: 0,
    reviewCount: 0,
    drillAnswers: {},
    practiceDraft: '',
    checkedCriteria: {},
    lastCoachFeedback: null,
    lastSocraticCheck: null,
    codeChallengePassed: false,
  };
}

export function createInitialProgress(): UserProgressPayload {
  return {
    schemaVersion: 1,
    modules: {},
    simulatedDaysOffset: 0,
    lastVisitedModuleId: null,
    onboardingDismissed: false,
    isDemoMode: false,
    updatedAt: new Date().toISOString(),
  };
}

export function getModuleState(
  progress: UserProgressPayload,
  moduleId: ModuleId
): ModuleProgressState {
  return progress.modules[moduleId] ?? createDefaultModuleState(moduleId);
}

/**
 * Returns all direct and transitive prerequisites (ancestors) in topological order.
 */
export function getAncestors(moduleId: ModuleId): ModuleId[] {
  const visited = new Set<ModuleId>();
  const result: ModuleId[] = [];

  function walk(id: ModuleId) {
    const mod = MODULE_MAP[id];
    if (!mod) return;
    for (const prereq of mod.prerequisites) {
      if (!visited.has(prereq)) {
        visited.add(prereq);
        walk(prereq);
        result.push(prereq);
      }
    }
  }

  walk(moduleId);
  return result;
}

/**
 * Returns direct downstream modules that require the given moduleId.
 */
export function getDependents(moduleId: ModuleId): ModuleId[] {
  return MODULES.filter((m) => m.prerequisites.includes(moduleId)).map((m) => m.id);
}

/**
 * Computes effective memory strength (0-100) accounting for elapsed real days,
 * simulated days offset (+7 Tage Decay-Simulation), and review stability.
 */
export function getEffectiveMemory(
  state: ModuleProgressState,
  simulatedDaysOffset = 0,
  nowMs = Date.now()
): number {
  if (!state.masteredAt) {
    return 0;
  }

  const baseStrength = Math.max(0, Math.min(100, state.memoryStrength || 100));
  const anchorIso = state.lastReviewedAt || state.masteredAt;
  const anchorMs = anchorIso ? Date.parse(anchorIso) : nowMs;
  const realDays = Number.isFinite(anchorMs)
    ? Math.max(0, (nowMs - anchorMs) / MS_PER_DAY)
    : 0;
  const totalDays = realDays + Math.max(0, simulatedDaysOffset);

  if (totalDays <= 0.1) {
    return Math.round(baseStrength);
  }

  // Higher reviewCount slows down forgetting curve (spaced repetition stability)
  const stabilityFactor = 1 + Math.min(4, Math.max(0, state.reviewCount - 1)) * 0.35;
  const effectiveDays = totalDays / stabilityFactor;
  // ~21% decay per 7 effective days -> surfaces due reviews cleanly on "+7 / +14 Tage"
  const decayFactor = Math.exp(-0.034 * effectiveDays);
  const computed = Math.round(baseStrength * decayFactor);

  return Math.max(12, Math.min(100, computed));
}

export function getModuleStatus(
  moduleId: ModuleId,
  progress: UserProgressPayload,
  nowMs = Date.now()
): MasteryStatus {
  const mod = MODULE_MAP[moduleId];
  if (!mod) return 'locked';

  // Check prerequisites: unlocked once every prerequisite has been mastered at least once
  for (const prereqId of mod.prerequisites) {
    const prereqState = progress.modules[prereqId];
    if (!prereqState?.masteredAt) {
      return 'locked';
    }
  }

  const state = getModuleState(progress, moduleId);
  if (state.manualStatus === 'review') {
    return 'review';
  }
  if (!state.masteredAt) {
    return 'open';
  }

  const memory = getEffectiveMemory(state, progress.simulatedDaysOffset, nowMs);
  if (memory < REVIEW_THRESHOLD) {
    return 'review';
  }
  return 'mastered';
}

export function isModuleUnlocked(
  moduleId: ModuleId,
  progress: UserProgressPayload
): boolean {
  const mod = MODULE_MAP[moduleId];
  if (!mod) return false;
  return mod.prerequisites.every((p) => Boolean(progress.modules[p]?.masteredAt));
}

export function getMissingPrerequisites(
  moduleId: ModuleId,
  progress: UserProgressPayload
): ModuleId[] {
  const mod = MODULE_MAP[moduleId];
  if (!mod) return [];
  return mod.prerequisites.filter((p) => !progress.modules[p]?.masteredAt);
}

/**
 * Completes mastery on moduleId and applies FIRe (+20% memory credit) to all mastered ancestors.
 */
export function completeModuleMastery(
  progress: UserProgressPayload,
  moduleId: ModuleId,
  now = new Date()
): { nextProgress: UserProgressPayload; creditedModules: ModuleId[] } {
  const nowIso = now.toISOString();
  const nextModules: Partial<Record<ModuleId, ModuleProgressState>> = {
    ...progress.modules,
  };

  const current = getModuleState(progress, moduleId);
  nextModules[moduleId] = {
    ...current,
    moduleId,
    manualStatus: 'mastered',
    masteredAt: current.masteredAt ?? nowIso,
    lastReviewedAt: nowIso,
    memoryStrength: 100,
    reviewCount: (current.reviewCount || 0) + 1,
  };

  // FIRe: +20% implicit repetition credit to all prerequisite ancestors
  const creditedModules: ModuleId[] = [];
  const ancestors = getAncestors(moduleId);

  for (const ancestorId of ancestors) {
    const anc = progress.modules[ancestorId];
    if (anc?.masteredAt) {
      const currentEffective = getEffectiveMemory(
        anc,
        progress.simulatedDaysOffset,
        now.getTime()
      );
      const boosted = Math.min(100, Math.max(anc.memoryStrength, currentEffective) + 20);
      nextModules[ancestorId] = {
        ...anc,
        memoryStrength: boosted,
        lastReviewedAt: nowIso,
        manualStatus: boosted >= REVIEW_THRESHOLD ? 'mastered' : anc.manualStatus,
      };
      creditedModules.push(ancestorId);
    }
  }

  return {
    nextProgress: {
      ...progress,
      modules: nextModules,
      updatedAt: nowIso,
    },
    creditedModules,
  };
}

export function markModuleNeedsReview(
  progress: UserProgressPayload,
  moduleId: ModuleId
): UserProgressPayload {
  const nowIso = new Date().toISOString();
  const current = getModuleState(progress, moduleId);
  return {
    ...progress,
    modules: {
      ...progress.modules,
      [moduleId]: {
        ...current,
        moduleId,
        manualStatus: 'review',
        masteredAt: current.masteredAt ?? nowIso,
        lastReviewedAt: current.lastReviewedAt ?? nowIso,
        memoryStrength: Math.min(current.memoryStrength || 55, 52),
      },
    },
    updatedAt: nowIso,
  };
}

export function applyReviewDrillResult(
  progress: UserProgressPayload,
  moduleId: ModuleId,
  correct: boolean,
  now = new Date()
): UserProgressPayload {
  const nowIso = now.toISOString();
  const current = getModuleState(progress, moduleId);
  const currentEffective = getEffectiveMemory(
    current,
    progress.simulatedDaysOffset,
    now.getTime()
  );
  const delta = correct ? 32 : 12;
  const nextStrength = Math.min(100, Math.max(currentEffective + delta, correct ? 82 : 45));

  return {
    ...progress,
    modules: {
      ...progress.modules,
      [moduleId]: {
        ...current,
        moduleId,
        manualStatus: nextStrength >= REVIEW_THRESHOLD ? 'mastered' : 'review',
        masteredAt: current.masteredAt ?? nowIso,
        lastReviewedAt: nowIso,
        memoryStrength: nextStrength,
        reviewCount: (current.reviewCount || 0) + (correct ? 1 : 0),
      },
    },
    updatedAt: nowIso,
  };
}

export function simulateDecayDays(
  progress: UserProgressPayload,
  days = 7
): UserProgressPayload {
  return {
    ...progress,
    simulatedDaysOffset: Math.max(0, (progress.simulatedDaysOffset || 0) + days),
    updatedAt: new Date().toISOString(),
  };
}

export function resetDecaySimulation(progress: UserProgressPayload): UserProgressPayload {
  return {
    ...progress,
    simulatedDaysOffset: 0,
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Picks the optimal next node in the Zone of Proximal Development (ZPD):
 * prioritizes nodes marked 'review' if urgent, otherwise unlocked 'open' nodes
 * ordered by lowest tier -> highest unlock leverage -> curriculum order.
 */
export function getNextZpdModule(
  progress: UserProgressPayload,
  excludeId?: ModuleId
): ModuleId | null {
  const openCandidates = MODULES.filter((m) => {
    if (excludeId && m.id === excludeId) return false;
    const status = getModuleStatus(m.id, progress);
    return status === 'open';
  });

  if (openCandidates.length > 0) {
    openCandidates.sort((a, b) => {
      if (a.tier !== b.tier) return a.tier - b.tier;
      const depDiff = getDependents(b.id).length - getDependents(a.id).length;
      if (depDiff !== 0) return depDiff;
      return a.layout.y - b.layout.y;
    });
    return openCandidates[0].id;
  }

  const reviewCandidates = MODULES.filter((m) => {
    if (excludeId && m.id === excludeId) return false;
    return getModuleStatus(m.id, progress) === 'review';
  });

  if (reviewCandidates.length > 0) {
    reviewCandidates.sort(
      (a, b) =>
        getEffectiveMemory(getModuleState(progress, a.id), progress.simulatedDaysOffset) -
        getEffectiveMemory(getModuleState(progress, b.id), progress.simulatedDaysOffset)
    );
    return reviewCandidates[0].id;
  }

  return null;
}

/**
 * Returns mastered modules ordered by lowest memory strength first.
 */
export function getDueReviewModules(
  progress: UserProgressPayload,
  nowMs = Date.now()
): Array<{
  moduleId: ModuleId;
  memoryStrength: number;
  status: MasteryStatus;
  isDue: boolean;
}> {
  const list = MODULES.filter((m) => Boolean(progress.modules[m.id]?.masteredAt)).map(
    (m) => {
      const state = getModuleState(progress, m.id);
      const memoryStrength = getEffectiveMemory(state, progress.simulatedDaysOffset, nowMs);
      const status = getModuleStatus(m.id, progress, nowMs);
      return {
        moduleId: m.id,
        memoryStrength,
        status,
        isDue: status === 'review' || memoryStrength < 78,
      };
    }
  );

  list.sort((a, b) => a.memoryStrength - b.memoryStrength);
  return list;
}

export function createTier0KnownProgress(
  base: UserProgressPayload = createInitialProgress()
): UserProgressPayload {
  const nowIso = new Date().toISOString();
  const nextModules: Partial<Record<ModuleId, ModuleProgressState>> = {
    ...base.modules,
  };

  for (const id of ['B1', 'B2', 'B3', 'B4'] as ModuleId[]) {
    const existing = getModuleState(base, id);
    const mod = MODULE_MAP[id];
    const checked: Record<number, boolean> = {};
    mod.practiceTask.successCriteria.forEach((_, idx) => {
      checked[idx] = true;
    });

    nextModules[id] = {
      ...existing,
      moduleId: id,
      manualStatus: 'mastered',
      masteredAt: existing.masteredAt ?? nowIso,
      lastReviewedAt: nowIso,
      memoryStrength: 95,
      reviewCount: Math.max(1, existing.reviewCount),
      checkedCriteria: { ...checked, ...existing.checkedCriteria },
    };
  }

  return {
    ...base,
    modules: nextModules,
    lastVisitedModuleId: 'F1',
    onboardingDismissed: true,
    updatedAt: nowIso,
  };
}

export function createDemoProgress(): UserProgressPayload {
  const now = Date.now();
  const daysAgo = (d: number) => new Date(now - d * MS_PER_DAY).toISOString();
  const nextModules: Partial<Record<ModuleId, ModuleProgressState>> = {};

  const demoMastered: Array<{ id: ModuleId; days: number; mem: number; reviews: number }> = [
    { id: 'B1', days: 18, mem: 82, reviews: 1 },
    { id: 'B2', days: 15, mem: 76, reviews: 1 },
    { id: 'B3', days: 14, mem: 88, reviews: 2 },
    { id: 'B4', days: 10, mem: 90, reviews: 1 },
    { id: 'F1', days: 7, mem: 92, reviews: 1 },
    { id: 'F3', days: 5, mem: 85, reviews: 1 },
    { id: 'F2', days: 3, mem: 96, reviews: 1 },
    { id: 'W1', days: 1, mem: 98, reviews: 1 },
  ];

  for (const item of demoMastered) {
    const mod = MODULE_MAP[item.id];
    const checked: Record<number, boolean> = {};
    mod.practiceTask.successCriteria.forEach((_, idx) => {
      checked[idx] = true;
    });
    const drillAnswers: Record<string, string> = {};
    mod.drills.forEach((d) => {
      drillAnswers[d.id] = d.correctOptionId;
    });

    nextModules[item.id] = {
      moduleId: item.id,
      manualStatus: item.id === 'B2' ? 'review' : 'mastered',
      masteredAt: daysAgo(item.days),
      lastReviewedAt: daysAgo(item.days),
      memoryStrength: item.id === 'B2' ? 54 : item.mem,
      reviewCount: item.reviews,
      drillAnswers,
      practiceDraft: mod.practiceTask.sampleSolution.slice(0, 260) + '...',
      checkedCriteria: checked,
      lastCoachFeedback: null,
    };
  }

  return {
    schemaVersion: 1,
    modules: nextModules,
    simulatedDaysOffset: 0,
    lastVisitedModuleId: 'W3',
    onboardingDismissed: true,
    isDemoMode: true,
    updatedAt: new Date(now).toISOString(),
  };
}

export function sanitizeProgressPayload(raw: unknown): UserProgressPayload | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const rawModules = obj.modules;
  if (!rawModules || typeof rawModules !== 'object') return null;

  const cleanModules: Partial<Record<ModuleId, ModuleProgressState>> = {};
  for (const id of ALL_MODULE_IDS) {
    const entry = (rawModules as Record<string, unknown>)[id];
    if (!entry || typeof entry !== 'object') continue;
    const e = entry as Record<string, unknown>;
    const manualStatus =
      e.manualStatus === 'mastered' || e.manualStatus === 'review' ? e.manualStatus : 'none';
    const memoryStrength =
      typeof e.memoryStrength === 'number' && Number.isFinite(e.memoryStrength)
        ? Math.max(0, Math.min(100, e.memoryStrength))
        : 0;
    const reviewCount =
      typeof e.reviewCount === 'number' && Number.isFinite(e.reviewCount)
        ? Math.max(0, Math.floor(e.reviewCount))
        : 0;

    cleanModules[id] = {
      moduleId: id,
      manualStatus,
      masteredAt: typeof e.masteredAt === 'string' ? e.masteredAt : null,
      lastReviewedAt: typeof e.lastReviewedAt === 'string' ? e.lastReviewedAt : null,
      memoryStrength,
      reviewCount,
      drillAnswers:
        e.drillAnswers && typeof e.drillAnswers === 'object'
          ? (e.drillAnswers as Record<string, string>)
          : {},
      practiceDraft: typeof e.practiceDraft === 'string' ? e.practiceDraft.slice(0, 12000) : '',
      checkedCriteria:
        e.checkedCriteria && typeof e.checkedCriteria === 'object'
          ? (e.checkedCriteria as Record<number, boolean>)
          : {},
      lastCoachFeedback:
        e.lastCoachFeedback && typeof e.lastCoachFeedback === 'object'
          ? (e.lastCoachFeedback as ModuleProgressState['lastCoachFeedback'])
          : null,
      lastSocraticCheck: (() => {
        const rawRec = e.lastSocraticCheck;
        if (!rawRec || typeof rawRec !== 'object') return null;
        const r = rawRec as Record<string, unknown>;
        if (r.status !== 'passed' && r.status !== 'needs_review') return null;
        const validProvider =
          r.provider === 'gemini' ||
          r.provider === 'openai' ||
          r.provider === 'anthropic' ||
          r.provider === 'local-rubric'
            ? r.provider
            : 'local-rubric';
        return {
          status: r.status,
          roundsUsed:
            typeof r.roundsUsed === 'number' && Number.isFinite(r.roundsUsed)
              ? Math.max(1, Math.min(20, Math.floor(r.roundsUsed)))
              : 1,
          summary: typeof r.summary === 'string' ? r.summary.slice(0, 1500) : '',
          coveredConcepts: Array.isArray(r.coveredConcepts)
            ? r.coveredConcepts
                .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
                .map((x) => x.trim().slice(0, 160))
                .slice(0, 12)
            : [],
          provider: validProvider,
          modelName:
            typeof r.modelName === 'string' ? r.modelName.slice(0, 120) : 'Local Tutor',
          completedAt:
            typeof r.completedAt === 'string' ? r.completedAt : new Date().toISOString(),
        } satisfies SocraticCheckRecord;
      })(),
      codeChallengePassed: Boolean(e.codeChallengePassed),
    };
  }

  const lastVisited =
    typeof obj.lastVisitedModuleId === 'string' &&
    ALL_MODULE_IDS.includes(obj.lastVisitedModuleId as ModuleId)
      ? (obj.lastVisitedModuleId as ModuleId)
      : null;

  return {
    schemaVersion: 1,
    modules: cleanModules,
    simulatedDaysOffset:
      typeof obj.simulatedDaysOffset === 'number' && Number.isFinite(obj.simulatedDaysOffset)
        ? Math.max(0, Math.min(365, Math.floor(obj.simulatedDaysOffset)))
        : 0,
    lastVisitedModuleId: lastVisited,
    onboardingDismissed: Boolean(obj.onboardingDismissed),
    isDemoMode: Boolean(obj.isDemoMode),
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : new Date().toISOString(),
  };
}

/**
 * Merges guest progress into server progress cleanly when logging in or registering.
 */
export function mergeProgress(
  serverProg: UserProgressPayload,
  guestProg: UserProgressPayload | null
): UserProgressPayload {
  if (!guestProg) return serverProg;

  const mergedModules: Partial<Record<ModuleId, ModuleProgressState>> = {
    ...serverProg.modules,
  };

  for (const id of ALL_MODULE_IDS) {
    const s = serverProg.modules[id];
    const g = guestProg.modules[id];
    if (!g) continue;
    if (!s) {
      mergedModules[id] = g;
      continue;
    }

    const useGuestMastery =
      (g.masteredAt && !s.masteredAt) ||
      (g.memoryStrength > s.memoryStrength && g.manualStatus === 'mastered');

    const sSoc = s.lastSocraticCheck ?? null;
    const gSoc = g.lastSocraticCheck ?? null;
    const mergedSocratic = !sSoc
      ? gSoc
      : !gSoc
        ? sSoc
        : gSoc.status === 'passed' && sSoc.status !== 'passed'
          ? gSoc
          : sSoc.status === 'passed' && gSoc.status !== 'passed'
            ? sSoc
            : (gSoc.completedAt || '') > (sSoc.completedAt || '')
              ? gSoc
              : sSoc;

    mergedModules[id] = {
      moduleId: id,
      manualStatus: useGuestMastery ? g.manualStatus : s.manualStatus,
      masteredAt: s.masteredAt ?? g.masteredAt,
      lastReviewedAt:
        (g.lastReviewedAt || '') > (s.lastReviewedAt || '')
          ? g.lastReviewedAt
          : s.lastReviewedAt,
      memoryStrength: Math.max(s.memoryStrength, g.memoryStrength),
      reviewCount: Math.max(s.reviewCount, g.reviewCount),
      drillAnswers: { ...g.drillAnswers, ...s.drillAnswers },
      practiceDraft:
        g.practiceDraft.length > s.practiceDraft.length ? g.practiceDraft : s.practiceDraft,
      checkedCriteria: { ...g.checkedCriteria, ...s.checkedCriteria },
      lastCoachFeedback: s.lastCoachFeedback ?? g.lastCoachFeedback ?? null,
      lastSocraticCheck: mergedSocratic,
      codeChallengePassed: Boolean(s.codeChallengePassed || g.codeChallengePassed),
    };
  }

  return {
    schemaVersion: 1,
    modules: mergedModules,
    simulatedDaysOffset: Math.max(
      serverProg.simulatedDaysOffset,
      guestProg.simulatedDaysOffset
    ),
    lastVisitedModuleId: serverProg.lastVisitedModuleId ?? guestProg.lastVisitedModuleId,
    onboardingDismissed: serverProg.onboardingDismissed || guestProg.onboardingDismissed,
    isDemoMode: Boolean(serverProg.isDemoMode && guestProg.isDemoMode),
    updatedAt: new Date().toISOString(),
  };
}

export function getMasteryStats(
  progress: UserProgressPayload,
  nowMs = Date.now()
): {
  total: number;
  mastered: number;
  review: number;
  open: number;
  locked: number;
  percentComplete: number;
} {
  let mastered = 0;
  let review = 0;
  let open = 0;
  let locked = 0;

  for (const mod of MODULES) {
    const status = getModuleStatus(mod.id, progress, nowMs);
    if (status === 'mastered') mastered += 1;
    else if (status === 'review') review += 1;
    else if (status === 'open') open += 1;
    else locked += 1;
  }

  const total = MODULES.length;
  return {
    total,
    mastered,
    review,
    open,
    locked,
    percentComplete: Math.round(((mastered + review * 0.5) / total) * 100),
  };
}

const TIER_SHORT_LABELS: Record<number, string> = {
  0: 'Tier 0 · Grundlagen',
  1: 'Tier 1 · Fundament',
  2: 'Tier 2 · Workflow & Evals',
  3: 'Tier 3 · Agenten & ROI',
  4: 'Tier 4 · Produktion',
  5: 'Tier 5 · Transformation',
};

export function getDeepProgressStats(
  progress: UserProgressPayload,
  nowMs = Date.now()
): {
  codeChallengesPassed: number;
  tierProgress: Array<{
    tier: 0 | 1 | 2 | 3 | 4 | 5;
    label: string;
    mastered: number;
    total: number;
  }>;
} {
  let codeChallengesPassed = 0;
  const counts = new Map<number, { mastered: number; total: number }>();

  for (let t = 0; t <= 5; t++) {
    counts.set(t, { mastered: 0, total: 0 });
  }

  for (const mod of MODULES) {
    const entry = counts.get(mod.tier)!;
    entry.total += 1;
    const status = getModuleStatus(mod.id, progress, nowMs);
    if (status === 'mastered') {
      entry.mastered += 1;
    }
    if (progress.modules[mod.id]?.codeChallengePassed) {
      codeChallengesPassed += 1;
    }
  }

  const tierProgress = ([0, 1, 2, 3, 4, 5] as const).map((tier) => {
    const c = counts.get(tier) ?? { mastered: 0, total: 0 };
    return {
      tier,
      label: TIER_SHORT_LABELS[tier],
      mastered: c.mastered,
      total: c.total,
    };
  });

  return {
    codeChallengesPassed,
    tierProgress,
  };
}

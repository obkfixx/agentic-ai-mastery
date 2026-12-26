export type ThemePreference = 'system' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';
export type M3SeedTheme = 'google-blue' | 'sage-green' | 'ocean-teal' | 'terracotta';

export interface M3SeedThemeOption {
  id: M3SeedTheme;
  label: string;
  previewHex: string;
  darkPreviewHex: string;
}

export const M3_SEED_THEMES: M3SeedThemeOption[] = [
  {
    id: 'google-blue',
    label: 'Kobalt Blau',
    previewHex: '#2563eb',
    darkPreviewHex: '#4f8bff',
  },
  {
    id: 'sage-green',
    label: 'Smaragd Grün',
    previewHex: '#059669',
    darkPreviewHex: '#34d399',
  },
  {
    id: 'ocean-teal',
    label: 'Ozean Cyan',
    previewHex: '#0891b2',
    darkPreviewHex: '#22d3ee',
  },
  {
    id: 'terracotta',
    label: 'Korall Orange',
    previewHex: '#ea4c23',
    darkPreviewHex: '#ff6b42',
  },
];

const STORAGE_KEY = 'color-scheme';
const SEED_STORAGE_KEY = 'm3-seed-theme';
const VALID_SEEDS = new Set<string>(M3_SEED_THEMES.map((t) => t.id));
const listeners = new Set<() => void>();
let initialized = false;
let memoryThemePref: ThemePreference | null = null;
let memorySeedTheme: M3SeedTheme | null = null;

export function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function getStoredThemePreference(): ThemePreference {
  if (memoryThemePref) return memoryThemePref;
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    if (val === 'light' || val === 'dark') {
      memoryThemePref = val;
      return val;
    }
  } catch {
    // Ignore storage block
  }
  return 'system';
}

export function resolveTheme(pref = getStoredThemePreference()): ResolvedTheme {
  if (pref === 'light' || pref === 'dark') return pref;
  return getSystemTheme();
}

export function getStoredSeedTheme(): M3SeedTheme {
  if (memorySeedTheme) return memorySeedTheme;
  try {
    const val = localStorage.getItem(SEED_STORAGE_KEY);
    if (val && VALID_SEEDS.has(val)) {
      memorySeedTheme = val as M3SeedTheme;
      return memorySeedTheme;
    }
  } catch {
    // Ignore storage block
  }
  return 'google-blue';
}

function applySeedDataset(seed: M3SeedTheme): void {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.m3Seed = seed;
  }
}

export function setSeedTheme(seed: M3SeedTheme): void {
  memorySeedTheme = seed;
  try {
    localStorage.setItem(SEED_STORAGE_KEY, seed);
  } catch {
    // Still apply visually even if storage fails
  }
  applySeedDataset(seed);
  notify();
}

function applyMetaContent(pref: ThemePreference): void {
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.setAttribute('content', pref === 'system' ? 'light dark' : pref);
  }
}

export function setThemePreference(pref: ThemePreference): void {
  memoryThemePref = pref;
  try {
    if (pref === 'system') {
      localStorage.removeItem(STORAGE_KEY);
    } else {
      localStorage.setItem(STORAGE_KEY, pref);
    }
  } catch {
    // Still apply visually even if storage fails
  }
  applyMetaContent(pref);
  notify();
}

/**
 * Implements Modern Web Guidance 2-state comfort toggle:
 * Target = opposite of currently rendered scheme.
 * If target matches system preference -> remove override (revert to system).
 * Otherwise -> persist literal target ('light' or 'dark').
 */
export function toggleComfortTheme(): ThemePreference {
  const currentRendered = resolveTheme();
  const target: ResolvedTheme = currentRendered === 'dark' ? 'light' : 'dark';
  const system = getSystemTheme();
  const nextPref: ThemePreference = target === system ? 'system' : target;
  setThemePreference(nextPref);
  return nextPref;
}

function notify() {
  for (const listener of listeners) {
    listener();
  }
}

export function initThemeListeners(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  applyMetaContent(getStoredThemePreference());
  applySeedDataset(getStoredSeedTheme());

  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY || e.key === SEED_STORAGE_KEY || e.key === null) {
      memoryThemePref = null;
      memorySeedTheme = null;
      applyMetaContent(getStoredThemePreference());
      applySeedDataset(getStoredSeedTheme());
      notify();
    }
  });

  if (window.matchMedia) {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', () => {
      notify();
    });
  }
}

export function subscribeThemeChanges(cb: () => void): () => void {
  initThemeListeners();
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

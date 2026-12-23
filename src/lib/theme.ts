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
    label: 'Google Blau',
    previewHex: '#0b57d0',
    darkPreviewHex: '#a8c7fa',
  },
  {
    id: 'sage-green',
    label: 'Salbei Grün',
    previewHex: '#1e6b3f',
    darkPreviewHex: '#89d6a3',
  },
  {
    id: 'ocean-teal',
    label: 'Ozean Petrol',
    previewHex: '#006874',
    darkPreviewHex: '#4fd8eb',
  },
  {
    id: 'terracotta',
    label: 'Terrakotta',
    previewHex: '#9a4522',
    darkPreviewHex: '#ffb598',
  },
];

const STORAGE_KEY = 'color-scheme';
const SEED_STORAGE_KEY = 'm3-seed-theme';
const VALID_SEEDS = new Set<string>(M3_SEED_THEMES.map((t) => t.id));
const listeners = new Set<() => void>();
let initialized = false;

export function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function getStoredThemePreference(): ThemePreference {
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    if (val === 'light' || val === 'dark') return val;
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
  try {
    const val = localStorage.getItem(SEED_STORAGE_KEY);
    if (val && VALID_SEEDS.has(val)) {
      return val as M3SeedTheme;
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

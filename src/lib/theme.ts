export type ThemePreference = 'system' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';

const STORAGE_KEY = 'color-scheme';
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

  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY || e.key === null) {
      applyMetaContent(getStoredThemePreference());
      notify();
    }
  });

  if (window.matchMedia) {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', () => {
      // Do NOT clear stored preference retroactively when system matches it; just notify UI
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

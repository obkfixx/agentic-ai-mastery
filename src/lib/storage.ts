import { createInitialProgress, sanitizeProgressPayload } from '../../shared/mastery.ts';
import type { UserProgressPayload } from '../../shared/types.ts';

const GUEST_STORAGE_KEY = 'aai_mastery_guest_progress_v1';

export function loadGuestProgress(): UserProgressPayload {
  try {
    const raw = localStorage.getItem(GUEST_STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw);
    return sanitizeProgressPayload(parsed) ?? createInitialProgress();
  } catch {
    return createInitialProgress();
  }
}

export function saveGuestProgress(progress: UserProgressPayload): void {
  try {
    localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearGuestProgress(): void {
  try {
    localStorage.removeItem(GUEST_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export function exportProgressJson(progress: UserProgressPayload): void {
  const dateStamp = new Date().toISOString().slice(0, 10);
  const blob = new Blob([JSON.stringify(progress, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `agentic-ai-mastery-progress-${dateStamp}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function parseImportedProgressJson(rawText: string): UserProgressPayload {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('Die Datei enthält kein gültiges JSON.');
  }
  const clean = sanitizeProgressPayload(parsed);
  if (!clean) {
    throw new Error(
      'Das JSON-Format passt nicht zum Agentic-AI-Mastery-Fortschritt.'
    );
  }
  return clean;
}

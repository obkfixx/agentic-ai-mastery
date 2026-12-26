import { flushSync } from 'react-dom';

type ViewTransitionDocument = Document & {
  startViewTransition?: (callback: () => void) => {
    finished: Promise<void>;
  };
};

/**
 * Wraps SPA state changes in the View Transitions API with graceful fallback
 * and mandatory focus routing for keyboard and screen reader users.
 * Honors prefers-reduced-motion.
 */
export function runViewTransition(
  updateDom: () => void,
  focusTargetId = 'main-content'
): void {
  const focusTarget = () => {
    requestAnimationFrame(() => {
      const target = document.getElementById(focusTargetId);
      if (target) {
        target.focus({ preventScroll: true });
      }
    });
  };

  const doc = typeof document !== 'undefined' ? (document as ViewTransitionDocument) : null;
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  if (!doc?.startViewTransition || reducedMotion) {
    updateDom();
    focusTarget();
    return;
  }

  try {
    const transition = doc.startViewTransition(() => {
      flushSync(updateDom);
    });
    void transition.finished.finally(focusTarget);
  } catch {
    updateDom();
    focusTarget();
  }
}

import { flushSync } from 'react-dom';

type ViewTransitionDocument = Document & {
  startViewTransition?: (callback: () => void) => {
    finished: Promise<void>;
  };
};

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  );
}

export function scrollToTopSafe(instant = false): void {
  if (typeof window === 'undefined') return;
  const behavior: ScrollBehavior = instant || prefersReducedMotion() ? 'auto' : 'smooth';
  window.scrollTo({ top: 0, behavior });
}

export function scrollIntoViewSafe(
  el: Element | null,
  block: ScrollLogicalPosition = 'center'
): void {
  if (!el) return;
  el.scrollIntoView({
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    block,
  });
}

/**
 * Wraps SPA state changes in the View Transitions API with graceful fallback
 * and mandatory focus routing for keyboard and screen reader users.
 * Honors prefers-reduced-motion and supports synchronous scroll reset inside
 * the transition snapshot so smooth scrolling never fights the crossfade.
 */
export function runViewTransition(
  updateDom: () => void,
  focusTargetId = 'main-content',
  options?: { resetScroll?: boolean }
): void {
  const focusTarget = () => {
    requestAnimationFrame(() => {
      const target = document.getElementById(focusTargetId);
      if (target) {
        target.focus({ preventScroll: true });
      }
    });
  };

  const applyUpdate = () => {
    updateDom();
    if (options?.resetScroll && typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const doc = typeof document !== 'undefined' ? (document as ViewTransitionDocument) : null;
  if (!doc?.startViewTransition || prefersReducedMotion()) {
    applyUpdate();
    focusTarget();
    return;
  }

  try {
    const transition = doc.startViewTransition(() => {
      flushSync(applyUpdate);
    });
    void transition.finished.finally(focusTarget);
  } catch {
    applyUpdate();
    focusTarget();
  }
}

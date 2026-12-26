import { useCallback, useEffect, useRef, useState } from 'react';
import { GLOSSARY_MAP } from '../../shared/glossary.ts';
import type { GlossaryTerm } from '../../shared/types.ts';

export function useQuickDefine() {
  const [activeTerm, setActiveTerm] = useState<GlossaryTerm | null>(null);
  const popoverRef = useRef<HTMLDialogElement | null>(null);
  const lastInvokerRef = useRef<HTMLElement | null>(null);
  const skipFocusRestoreRef = useRef(false);

  useEffect(() => {
    const el = popoverRef.current;
    if (!el) return;
    const onToggle = (event: Event) => {
      const toggleEvent = event as Event & { newState?: string };
      if (toggleEvent.newState === 'closed') {
        if (!skipFocusRestoreRef.current && lastInvokerRef.current?.isConnected) {
          lastInvokerRef.current.focus({ preventScroll: true });
        }
        skipFocusRestoreRef.current = false;
      }
    };
    el.addEventListener('toggle', onToggle);
    return () => el.removeEventListener('toggle', onToggle);
  }, []);

  const openTerm = useCallback((termId: string, invoker?: HTMLElement | null) => {
    const found = GLOSSARY_MAP[termId];
    if (!found) return;
    if (invoker) {
      lastInvokerRef.current = invoker;
    }
    skipFocusRestoreRef.current = false;
    setActiveTerm(found);

    requestAnimationFrame(() => {
      const el = popoverRef.current as (HTMLDialogElement & {
        showPopover?: () => void;
        hidePopover?: () => void;
      }) | null;
      if (!el) return;
      try {
        if (typeof el.showPopover === 'function') {
          if (!el.matches(':popover-open')) {
            el.showPopover();
          }
        } else {
          el.classList.add(':popover-open');
          el.setAttribute('open', '');
        }
      } catch {
        el.classList.add(':popover-open');
        el.setAttribute('open', '');
      }
    });
  }, []);

  const closeTerm = useCallback((options?: { restoreFocus?: boolean }) => {
    const restoreFocus = options?.restoreFocus !== false;
    skipFocusRestoreRef.current = !restoreFocus;

    const el = popoverRef.current as (HTMLDialogElement & {
      hidePopover?: () => void;
    }) | null;
    if (!el) return;
    let usedNative = false;
    try {
      if (typeof el.hidePopover === 'function' && el.matches(':popover-open')) {
        usedNative = true;
        el.hidePopover();
      } else {
        el.classList.remove(':popover-open');
        el.removeAttribute('open');
      }
    } catch {
      el.classList.remove(':popover-open');
      el.removeAttribute('open');
    }
    if (!usedNative && restoreFocus && lastInvokerRef.current?.isConnected) {
      lastInvokerRef.current.focus({ preventScroll: true });
      skipFocusRestoreRef.current = false;
    }
  }, []);

  return {
    activeTerm,
    popoverRef,
    openTerm,
    closeTerm,
  };
}

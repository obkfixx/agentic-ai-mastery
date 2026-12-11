import { useCallback, useRef, useState } from 'react';
import { GLOSSARY_MAP } from '../../shared/glossary.ts';
import type { GlossaryTerm } from '../../shared/types.ts';

export function useQuickDefine() {
  const [activeTerm, setActiveTerm] = useState<GlossaryTerm | null>(null);
  const popoverRef = useRef<HTMLDialogElement | null>(null);
  const lastInvokerRef = useRef<HTMLElement | null>(null);

  const openTerm = useCallback((termId: string, invoker?: HTMLElement | null) => {
    const found = GLOSSARY_MAP[termId];
    if (!found) return;
    if (invoker) {
      lastInvokerRef.current = invoker;
    }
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
          el.setAttribute('open', '');
        }
      } catch {
        el.setAttribute('open', '');
      }
    });
  }, []);

  const closeTerm = useCallback(() => {
    const el = popoverRef.current as (HTMLDialogElement & {
      hidePopover?: () => void;
    }) | null;
    if (!el) return;
    try {
      if (typeof el.hidePopover === 'function' && el.matches(':popover-open')) {
        el.hidePopover();
      } else {
        el.removeAttribute('open');
      }
    } catch {
      el.removeAttribute('open');
    }
    lastInvokerRef.current?.focus();
  }, []);

  return {
    activeTerm,
    popoverRef,
    openTerm,
    closeTerm,
  };
}

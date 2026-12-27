import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../lib/viewTransition.ts';

/**
 * Native CSS Scroll-Driven reading progress hairline beneath the sticky header.
 * Uses CSS animation-timeline: scroll(root block) where supported and attaches
 * a rAF-throttled passive scroll + resize fallback only when unsupported.
 */
export function LessonScrollProgress() {
  const barRef = useRef<HTMLDivElement | null>(null);
  const reduced = prefersReducedMotion();

  useEffect(() => {
    if (reduced || typeof window === 'undefined' || typeof CSS === 'undefined') return;
    if (CSS.supports('animation-timeline', 'scroll()')) return;

    const el = barRef.current;
    if (!el) return;

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.max(0, Math.min(1, window.scrollY / scrollable)) : 0;
      el.style.transform = `scaleX(${ratio})`;
    };

    const schedule = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [reduced]);

  if (reduced) return null;

  return <div ref={barRef} className="lms-scroll-progress" aria-hidden="true" />;
}

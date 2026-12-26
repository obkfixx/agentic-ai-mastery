import { useEffect, useRef } from 'react';

/**
 * Native CSS Scroll-Driven reading progress hairline beneath the sticky header.
 * Uses CSS animation-timeline: scroll(root block) where supported and attaches
 * a passive scroll listener fallback only when unsupported.
 */
export function LessonScrollProgress() {
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof CSS === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    if (CSS.supports('animation-timeline', 'scroll()')) return;

    const el = barRef.current;
    if (!el) return;

    const update = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.max(0, Math.min(1, window.scrollY / scrollable)) : 0;
      el.style.transform = `scaleX(${ratio})`;
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return <div ref={barRef} className="lms-scroll-progress" aria-hidden="true" />;
}

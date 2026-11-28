'use client';

import Lenis from 'lenis';
import { useReducedMotion } from 'motion/react';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';

export const LEAD_PRESET_EVENT = 'uzex:lead-preset';

const LenisContext = createContext<Lenis | null>(null);

/** The Lenis instance on mouse/trackpad devices; null on touch devices and with reduced motion. */
export const useLenis = () => useContext(LenisContext);

/** Same-page anchor links (#request, #services, ?service=plate#request) scroll with Lenis, offset −80. */
function useAnchorScroll(scrollTo: ((el: HTMLElement) => void) | null) {
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a');
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash) return;
      const el = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!el) return;
      e.preventDefault();
      // URL first: a lazily mounted form reads ?service on mount; a mounted one listens to the event.
      history.replaceState(history.state, '', url.pathname + url.search + url.hash);
      const service = url.searchParams.get('service');
      if (service) window.dispatchEvent(new CustomEvent(LEAD_PRESET_EVENT, { detail: service }));
      // Next frame: lets an open mobile menu close (and restart Lenis) first.
      requestAnimationFrame(() => {
        if (scrollTo) scrollTo(el);
        else el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
    // Capture phase: runs before Next/next-intl <Link> handlers.
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [scrollTo]);
}

/**
 * Lenis inertia scrolling for mouse wheels / trackpads only. Phones and tablets keep 100 %
 * native scrolling (compositor-driven, iOS momentum) with zero JS on each scroll frame.
 * Off with reduced motion. Children never remount when Lenis starts or stops.
 */
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    if (reduce) return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    let instance: Lenis | null = null;
    const start = () => {
      if (instance || !mq.matches) return;
      instance = new Lenis({ lerp: 0.1, duration: 1.2, smoothWheel: true, autoRaf: true });
      setLenis(instance);
    };
    const stop = () => {
      instance?.destroy();
      instance = null;
      setLenis(null);
    };
    const onChange = () => (mq.matches ? start() : stop());
    start();
    mq.addEventListener('change', onChange);
    return () => {
      mq.removeEventListener('change', onChange);
      stop();
    };
  }, [reduce]);

  const scrollTo = useCallback((el: HTMLElement) => lenis?.scrollTo(el, { offset: -80 }), [lenis]);
  useAnchorScroll(lenis ? scrollTo : null);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}

'use client';

import { ReactLenis, useLenis } from 'lenis/react';
import { useReducedMotion } from 'motion/react';
import { useEffect } from 'react';

export const LEAD_PRESET_EVENT = 'uzex:lead-preset';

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
      // Next frame: lets an open mobile menu close and restart Lenis first.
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

function LenisAnchors() {
  const lenis = useLenis();
  useAnchorScroll(lenis ? (el) => lenis.scrollTo(el, { offset: -80 }) : null);
  return null;
}

function NativeAnchors() {
  useAnchorScroll(null);
  return null;
}

/** Lenis inertia scrolling (desktop wheel). Touch keeps native momentum. Off with reduced motion. */
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  if (reduce) {
    return (
      <>
        <NativeAnchors />
        {children}
      </>
    );
  }
  return (
    <ReactLenis root options={{ lerp: 0.1, duration: 1.2, smoothWheel: true, syncTouch: false }}>
      <LenisAnchors />
      {children}
    </ReactLenis>
  );
}

'use client';

import { AnimatePresence, m as motion, useReducedMotion } from 'motion/react';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ease } from '@/lib/motion';

let isFirstRender = true;

/**
 * Wraps all pages (layout). On an internal link click to another page:
 * outgoing page fades to 0 and moves up 20 px while a brand-rule bar sweeps across the top,
 * then the route changes. The incoming page is animated by <PageEnter> (template.tsx).
 */
export function TransitionShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const [leaving, setLeaving] = useState(false);
  const [sweepKey, setSweepKey] = useState(0);
  const pending = useRef<string | null>(null);

  useEffect(() => {
    setLeaving(false);
    pending.current = null;
  }, [pathname]);

  useEffect(() => {
    if (reduce) return;
    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
        return;
      const a = (e.target as Element | null)?.closest?.('a');
      if (
        !a ||
        a.target === '_blank' ||
        a.hasAttribute('download') ||
        a.dataset.noTransition !== undefined
      )
        return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      if (url.pathname.startsWith('/api') || /\.[a-z0-9]+$/i.test(url.pathname)) return;
      e.preventDefault();
      const target = url.pathname + url.search + url.hash;
      if (pending.current === target) return;
      pending.current = target;
      router.prefetch(target);
      setSweepKey((k) => k + 1);
      setLeaving(true);
      window.setTimeout(() => router.push(target), 320);
    }
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [reduce, router]);

  return (
    <>
      <AnimatePresence>
        {leaving ? (
          <motion.div
            key={sweepKey}
            aria-hidden
            className="fixed inset-x-0 top-0 z-[90] flex h-[3px] origin-left"
            initial={{ scaleX: 0, opacity: 1 }}
            animate={{ scaleX: 1, opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: ease.inOut }}
          >
            <span className="h-full flex-1 bg-green-500" />
            <span className="h-full flex-1 bg-blue-600" />
            <span className="h-full flex-1 bg-teal-500" />
          </motion.div>
        ) : null}
      </AnimatePresence>
      <motion.div
        animate={leaving ? { opacity: 0, y: -20 } : { opacity: 1, y: 0 }}
        transition={{ duration: leaving ? 0.3 : 0, ease: ease.inOut }}
      >
        {children}
      </motion.div>
    </>
  );
}

/** Incoming page: fades in from 20 px below. Skipped on the very first render (protects LCP). */
export function PageEnter({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  const [first] = useState(() => isFirstRender);
  useEffect(() => {
    isFirstRender = false;
  }, []);
  return (
    <motion.div
      initial={first ? false : reduce ? { opacity: 0 } : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0.2 : 0.6, ease: ease.inOut }}
    >
      {children}
    </motion.div>
  );
}

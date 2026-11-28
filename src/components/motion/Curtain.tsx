'use client';

import { useEffect, useState } from 'react';
import { Logo } from '@/components/ui/Logo';

const KEY = 'uzex-curtain-seen';

/**
 * First-load curtain (loading screen): logo scales 0.9→1 + fades in (400 ms), the brand rule
 * draws (500 ms), then the curtain slides up (600 ms, in-out-quart) — ≤ 1.3 s, once per session.
 * Runs in pure CSS from the first paint (independent of JS hydration), so it never delays the
 * page. The inline script in the layout hides it before paint when it was already seen this
 * session or with reduced motion.
 */
export function Curtain() {
  const [gone, setGone] = useState(false);

  useEffect(() => {
    try {
      sessionStorage.setItem(KEY, '1');
    } catch {}
    if (document.documentElement.classList.contains('no-curtain')) setGone(true);
  }, []);

  if (gone) return null;

  return (
    <div
      className="curtain"
      aria-hidden
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget) setGone(true);
      }}
    >
      <div className="flex flex-col items-center gap-6">
        <div className="curtain-logo">
          <Logo height={96} />
        </div>
        <span className="curtain-rule flex h-1.5 w-40 overflow-hidden rounded-[3px]">
          <span className="h-full flex-1 bg-green-500" />
          <span className="h-full flex-1 bg-blue-600" />
          <span className="h-full flex-1 bg-teal-500" />
        </span>
      </div>
    </div>
  );
}

/** Runs before paint: marks JS as available and skips the curtain if already seen / reduced motion. */
export const curtainScript = `document.documentElement.classList.add('js');try{if(sessionStorage.getItem('${KEY}')==='1'||matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('no-curtain')}}catch(e){}`;

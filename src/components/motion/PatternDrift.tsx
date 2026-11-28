'use client';

import { m as motion, useReducedMotion, useScroll, useTransform } from 'motion/react';

/**
 * S12 — page background: navy radial glow + faint 8-point-star pattern that rotates
 * 1° per 100 px scrolled. Lives inside <main> as a sticky viewport-sized layer, so <main>
 * stays opaque for the footer reveal (S14).
 */
export function PatternDrift() {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const rotate = useTransform(scrollY, (v) => v / 100);
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-clip">
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <div className="bg-radial-navy absolute inset-0" />
        <motion.div
          className="bg-stars gpu-layer absolute top-1/2 left-1/2 h-[145vmax] w-[145vmax] -translate-x-1/2 -translate-y-1/2 opacity-[0.05]"
          style={reduce ? undefined : { rotate }}
        />
      </div>
    </div>
  );
}

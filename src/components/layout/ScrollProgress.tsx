'use client';

import { m as motion, useScroll, useSpring } from 'motion/react';

/** S1 — 3 px bar at the top of the header, green → blue → teal. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden
      className="gpu-layer absolute inset-x-0 top-0 h-[3px] origin-left bg-[linear-gradient(90deg,var(--color-green-500),var(--color-blue-600),var(--color-teal-500))]"
      style={{ scaleX }}
    />
  );
}

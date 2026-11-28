'use client';

import { m as motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef, useSyncExternalStore } from 'react';

const subscribe = () => () => {};
const supportsNative = () =>
  typeof CSS !== 'undefined' &&
  typeof CSS.supports === 'function' &&
  CSS.supports('animation-timeline: view()');

/**
 * S13 — green→teal gradient shifts as the band crosses the viewport.
 * Native CSS scroll-driven animation where supported, Motion fallback otherwise.
 */
export function GradientSweep({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const native = useSyncExternalStore(subscribe, supportsNative, () => true);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const x = useTransform(scrollYProgress, [0, 1], ['0%', '-54%']);

  return (
    <div ref={ref} aria-hidden className={className}>
      <motion.div
        className={`cta-sweep gpu-layer absolute inset-y-0 left-0 ${native ? 'native' : ''}`}
        style={!native && !reduce ? { x } : undefined}
      />
    </div>
  );
}

'use client';

import { useInView, useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';

/** ease-out-expo, same curve as the rest of the site */
const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

/**
 * S6 — counts 0 → value over 1.6 s when in view (tabular figures). Server HTML contains
 * the final value (SEO / no-JS); it is reset to 0 on mount only while not yet visible.
 * A tiny rAF tween keeps Motion's animation engine out of the first-load bundle.
 */
export function CountUp({
  value,
  suffix = '',
  className,
}: {
  value: number;
  suffix?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;
    if (!inView) {
      el.textContent = `0${suffix}`;
      return;
    }
    const duration = 1600;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      el.textContent = `${Math.round(easeOutExpo(p) * value)}${suffix}`;
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      el.textContent = `${value}${suffix}`;
    };
  }, [inView, reduce, suffix, value]);

  return (
    <span ref={ref} className={className}>
      {value}
      {suffix}
    </span>
  );
}

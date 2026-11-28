'use client';

import {
  m as motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'motion/react';
import { useRef } from 'react';
import { Badge } from '@/components/ui/Badge';

const BASE_SPEED = 2.2; // % of the track per second

function wrap(min: number, max: number, v: number) {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
}

/** S11 — infinite marquee of platform chips; speed increases slightly with scroll velocity. */
export function Marquee({ items }: { items: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const inView = useInView(ref, { margin: '100px' });
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const boost = useTransform(velocity, [-2000, 0, 2000], [1.2, 0, 1.2]);
  const x = useTransform(baseX, (v) => `${wrap(-50, 0, v)}%`);

  useAnimationFrame((_, delta) => {
    if (reduce || !inView) return; // paused off-screen
    const move = -BASE_SPEED * (delta / 1000) * (1 + boost.get());
    baseX.set(baseX.get() + move);
  });

  if (reduce) {
    return (
      <ul className="flex flex-wrap justify-center gap-3">
        {items.map((item) => (
          <li key={item}>
            <Badge>{item}</Badge>
          </li>
        ))}
      </ul>
    );
  }

  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 gap-4 pr-4" aria-hidden={hidden || undefined}>
      {items.map((item) => (
        <li key={item}>
          <Badge className="px-6 py-3 text-base">{item}</Badge>
        </li>
      ))}
    </ul>
  );

  return (
    <div
      ref={ref}
      className="relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]"
    >
      <motion.div className="marquee-track" style={{ x }}>
        {row(false)}
        {row(true)}
        {row(true)}
        {row(true)}
      </motion.div>
    </div>
  );
}

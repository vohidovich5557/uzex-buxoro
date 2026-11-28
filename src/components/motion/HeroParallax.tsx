'use client';

import {
  m as motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { useRef, useState } from 'react';
import { cn } from '@/lib/cn';

/**
 * S2 — background moves at ~0.4× and scales 1 → 1.12; the title moves up faster and fades
 * 1 → 0 while the hero leaves the viewport.
 */
export function HeroParallax({
  background,
  children,
  className,
  labelledBy,
}: {
  background: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  labelledBy?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '60%']);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  const contentY = useTransform(scrollYProgress, [0, 1], ['0%', '-40%']);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <section
      ref={ref}
      aria-labelledby={labelledBy}
      className={cn('relative overflow-hidden', className)}
    >
      <motion.div
        className="gpu-layer absolute inset-0"
        style={reduce ? undefined : { y: bgY, scale: bgScale }}
      >
        {background}
      </motion.div>
      <motion.div
        className="gpu-layer relative z-10 h-full"
        style={reduce ? undefined : { y: contentY, opacity: contentOpacity }}
      >
        {children}
      </motion.div>
    </section>
  );
}

/** S3 — mouse icon with a dot that moves down in a loop; hides after the first scroll. */
export function ScrollCue({ label }: { label: string }) {
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  useMotionValueEvent(scrollY, 'change', (v) => {
    if (v > 10 && !hidden) setHidden(true);
  });
  return (
    <a
      href="#stats"
      className={cn(
        'absolute bottom-8 left-1/2 z-20 hidden -translate-x-1/2 flex-col items-center gap-3 text-xs font-semibold tracking-[0.25em] text-slate-300 uppercase transition-opacity duration-500 md:flex',
        hidden && 'pointer-events-none opacity-0',
      )}
    >
      <span
        aria-hidden
        className="border-ivory/60 flex h-10 w-6 justify-center rounded-full border-[1.5px] pt-2"
      >
        <span className="scroll-dot block h-2 w-1 rounded-full bg-teal-300" />
      </span>
      {label}
    </a>
  );
}

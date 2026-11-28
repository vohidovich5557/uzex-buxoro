'use client';

import { m as motion, useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';

export interface Step {
  title: string;
  text?: string;
}

function useIsDesktop() {
  const [desktop, setDesktop] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const update = () => setDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return desktop;
}

/** Diamond-shaped number badge (rotated square, teal border). */
export function StepBadge({
  n,
  active = true,
  light,
}: {
  n: number;
  active?: boolean;
  light?: boolean;
}) {
  return (
    <span
      className={cn(
        'relative grid h-12 w-12 shrink-0 place-items-center transition-[filter,transform] duration-500',
        active && 'scale-105',
      )}
      style={active ? { filter: 'drop-shadow(0 0 14px rgba(59,184,189,.55))' } : undefined}
    >
      <span
        aria-hidden
        className={cn(
          'absolute inset-1.5 rotate-45 rounded-[4px] border-[1.5px] transition-colors duration-500',
          light ? 'border-teal-600' : 'border-teal-300',
          active ? (light ? 'bg-teal-600' : 'bg-teal-600') : light ? 'bg-white' : 'bg-navy-800',
        )}
      />
      <span
        className={cn(
          'nums relative text-sm font-bold transition-colors duration-500',
          active ? 'text-white' : light ? 'text-teal-600' : 'text-teal-300',
        )}
      >
        {String(n).padStart(2, '0')}
      </span>
    </span>
  );
}

/**
 * S9 — Desktop (≥ 1024 px): the section pins for ~200 vh, a vertical progress line fills
 * and each step activates in order (number glows, text 40 % → 100 % opacity).
 * Mobile: normal vertical timeline with the line drawing on scroll.
 * Reduced motion: no pinning (CSS motion-safe), all steps fully visible.
 */
export function PinnedSteps({
  steps,
  heading,
  light = true,
}: {
  steps: Step[];
  heading: React.ReactNode;
  light?: boolean;
}) {
  const outerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const desktop = useIsDesktop();
  const pinned = desktop && !reduce;

  const { scrollYProgress: pinProgress } = useScroll({
    target: outerRef,
    offset: ['start start', 'end end'],
  });
  const { scrollYProgress: listProgress } = useScroll({
    target: listRef,
    offset: ['start 75%', 'end 60%'],
  });
  const progress = pinned ? pinProgress : listProgress;

  const [active, setActive] = useState(0);
  useMotionValueEvent(progress, 'change', (v) => {
    const idx = Math.min(
      steps.length - 1,
      Math.floor(v * steps.length * 0.999 + (pinned ? 0.15 : 0.5)),
    );
    setActive(Math.max(0, idx));
  });

  return (
    <div ref={outerRef} className="relative motion-safe:lg:h-[200vh]">
      <div className="motion-safe:lg:sticky motion-safe:lg:top-0 motion-safe:lg:flex motion-safe:lg:h-screen motion-safe:lg:items-center">
        <div className="mx-auto grid w-full max-w-[1320px] gap-14 px-5 md:px-8 lg:grid-cols-12 lg:gap-16 lg:px-10">
          <div className="lg:col-span-5">{heading}</div>
          <ol ref={listRef} className="relative lg:col-span-7">
            {/* track + fill */}
            <span
              aria-hidden
              className={cn(
                'absolute top-6 bottom-6 left-6 w-px -translate-x-1/2',
                light ? 'bg-ink-900/15' : 'bg-ivory/15',
              )}
            />
            <motion.span
              aria-hidden
              className="gpu-layer absolute top-6 bottom-6 left-6 w-[2px] origin-top -translate-x-1/2 bg-[linear-gradient(180deg,var(--color-green-500),var(--color-blue-600),var(--color-teal-500))]"
              style={reduce ? undefined : { scaleY: progress }}
            />
            {steps.map((s, i) => {
              const isActive = !pinned || i <= active;
              const isCurrent = pinned ? i === active : false;
              return (
                <li key={i} className="relative flex gap-6 pb-12 last:pb-0 lg:pb-14">
                  <StepBadge n={i + 1} active={pinned ? i <= active : true} light={light} />
                  <div
                    className="pt-2 transition-opacity duration-500"
                    style={{ opacity: isActive ? 1 : 0.4 }}
                  >
                    <h3
                      className={cn(
                        'text-h3 text-[1.5rem] lg:text-[1.875rem]',
                        isCurrent && 'text-blue-600',
                      )}
                    >
                      {s.title}
                    </h3>
                    {s.text ? (
                      <p
                        className={cn(
                          'mt-2 max-w-md',
                          light ? 'text-ink-900/75' : 'text-slate-300',
                        )}
                      >
                        {s.text}
                      </p>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </div>
  );
}

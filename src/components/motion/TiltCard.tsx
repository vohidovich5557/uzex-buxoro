'use client';

import { m as motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { useEffect, useRef } from 'react';
import { cn } from '@/lib/cn';

const MAX_TILT = 6;

/**
 * Service card hover: 3D tilt following the cursor (max 6°, perspective 900 px),
 * radial light spot via --x/--y, lift 6 px. Fine pointers only; disabled with reduced motion.
 */
export function TiltCard({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const spring = { stiffness: 220, damping: 22, mass: 0.5 };
  const rx = useSpring(useMotionValue(0), spring);
  const ry = useSpring(useMotionValue(0), spring);
  const lift = useSpring(useMotionValue(0), spring);

  // Normalise icon path lengths so the CSS stroke "re-draw" works on any lucide icon.
  useEffect(() => {
    ref.current
      ?.querySelectorAll(
        '.icon-draw svg path, .icon-draw svg rect, .icon-draw svg circle, .icon-draw svg line, .icon-draw svg polyline',
      )
      .forEach((el) => el.setAttribute('pathLength', '1'));
  }, []);

  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    if (reduce || e.pointerType !== 'mouse' || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    ry.set((px - 0.5) * 2 * MAX_TILT);
    rx.set(-(py - 0.5) * 2 * MAX_TILT);
    lift.set(-6);
    ref.current.style.setProperty('--x', `${px * 100}%`);
    ref.current.style.setProperty('--y', `${py * 100}%`);
  }
  function onLeave() {
    rx.set(0);
    ry.set(0);
    lift.set(0);
  }

  return (
    <motion.div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={cn('service-card h-full', className)}
      style={reduce ? undefined : { rotateX: rx, rotateY: ry, y: lift, transformPerspective: 900 }}
    >
      {children}
    </motion.div>
  );
}

'use client';

import { m as motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { useEffect, useState } from 'react';

/** Optional desktop cursor: teal dot that grows into a ring over links/cards. Hidden on touch / reduced motion. */
export function CustomCursor() {
  const reduce = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [hover, setHover] = useState(false);
  const [visible, setVisible] = useState(false);
  const x = useSpring(useMotionValue(-100), { stiffness: 600, damping: 40, mass: 0.3 });
  const y = useSpring(useMotionValue(-100), { stiffness: 600, damping: 40, mass: 0.3 });

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setEnabled(mq.matches && !reduce);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [reduce]);

  useEffect(() => {
    if (!enabled) return;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      x.set(e.clientX);
      y.set(e.clientY);
      setVisible(true);
      const t = e.target as Element | null;
      setHover(Boolean(t?.closest?.('a, button, [data-cursor], .service-card, label, select')));
    };
    const leave = () => setVisible(false);
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    return () => {
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', leave);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed top-0 left-0 z-[95]"
      style={{ x, y, opacity: visible ? 1 : 0 }}
    >
      <div className="relative -translate-x-1/2 -translate-y-1/2">
        <motion.div
          className="absolute top-1/2 left-1/2 -mt-1 -ml-1 h-2 w-2 rounded-full bg-teal-300"
          animate={{ scale: hover ? 0 : 1 }}
          transition={{ duration: 0.2 }}
        />
        <motion.div
          className="absolute top-1/2 left-1/2 -mt-5 -ml-5 h-10 w-10 rounded-full border-[1.5px] border-teal-300 bg-teal-300/[0.08]"
          animate={{ scale: hover ? 1 : 0.2, opacity: hover ? 1 : 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>
    </motion.div>
  );
}

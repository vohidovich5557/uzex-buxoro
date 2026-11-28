'use client';

import { m as motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import { ease } from '@/lib/motion';
import { cn } from '@/lib/cn';

/**
 * S7 — image moves −10 % → +10 % inside a fixed frame while the frame edges
 * reveal with clip-path: inset(). Children should be a `fill` image.
 */
export function Parallax({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-10%', '10%']);

  return (
    <motion.div
      ref={ref}
      className={cn('relative overflow-hidden rounded-[24px]', className)}
      initial={reduce ? { opacity: 0 } : { clipPath: 'inset(10% 10% 10% 10% round 24px)' }}
      whileInView={reduce ? { opacity: 1 } : { clipPath: 'inset(0% 0% 0% 0% round 24px)' }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: reduce ? 0.2 : 1.2, ease: ease.out }}
    >
      <motion.div
        className="gpu-layer absolute inset-x-0 -inset-y-[12%]"
        style={reduce ? undefined : { y }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

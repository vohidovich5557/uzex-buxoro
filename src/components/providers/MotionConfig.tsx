'use client';

import { LazyMotion, MotionConfig } from 'motion/react';

const loadFeatures = () => import('@/lib/motion-features').then((mod) => mod.default);

/**
 * Respects the OS "reduce motion" setting for every Motion animation, and loads Motion's
 * features lazily (components use the lightweight `m.*` elements).
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}

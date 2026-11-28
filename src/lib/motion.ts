import type { Variants } from 'motion/react';

export const ease = { out: [0.16, 1, 0.3, 1], inOut: [0.76, 0, 0.24, 1] } as const;

export const duration = { micro: 0.25, reveal: 0.8, page: 0.6 } as const;

export const viewportOnce = { once: true, amount: 0.2 } as const;

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 40 },
  show: { opacity: 1, y: 0, transition: { duration: duration.reveal, ease: ease.out } },
};

/** Reduced-motion reveal: a plain 200 ms opacity fade. */
export const fadeOnly: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.2 } },
};

export const stagger: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };

export const cardRise: Variants = {
  hidden: { opacity: 0, y: 60 },
  show: { opacity: 1, y: 0, transition: { duration: duration.reveal, ease: ease.out } },
};

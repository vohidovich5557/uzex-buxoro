'use client';

import { m as motion, useReducedMotion } from 'motion/react';

/** Success card with an SVG check mark drawn by stroke animation. */
export function FormSuccess({
  title,
  text,
  again,
  onAgain,
}: {
  title: string;
  text: string;
  again: string;
  onAgain: () => void;
}) {
  const reduce = useReducedMotion();
  return (
    <div className="flex flex-col items-center py-10 text-center" role="status" aria-live="polite">
      <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden className="text-green-300">
        <motion.circle
          cx="48"
          cy="48"
          r="44"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        />
        <motion.path
          d="M30 50 l12 12 l24 -28"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.5, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
      <h3 className="text-h3 mt-8">{title}</h3>
      <p className="mt-3 max-w-sm text-slate-300">{text}</p>
      <button type="button" onClick={onAgain} className="ghost-link mt-8 min-h-11 text-teal-300">
        {again}
      </button>
    </div>
  );
}

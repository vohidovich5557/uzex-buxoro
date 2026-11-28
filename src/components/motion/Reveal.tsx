import type { CSSProperties } from 'react';
import { cn } from '@/lib/cn';

type Tag = 'div' | 'p' | 'li' | 'ul' | 'ol' | 'span' | 'section' | 'article' | 'figure' | 'dl';

/*
 * Reveal animations are pure CSS (styles/globals.css → "Reveal") triggered by a single
 * IntersectionObserver (<RevealObserver>), so these stay Server Components and add no
 * hydration cost. Content is only hidden when JS is running (html.js), and reduced motion
 * turns reveals into a 200 ms fade.
 */

const delayStyle = (delay?: number): CSSProperties | undefined =>
  delay ? ({ '--d': `${Math.round(delay * 1000)}ms` } as CSSProperties) : undefined;

/** Fades + rises once when it enters the viewport. `now` animates on page load (above the fold). */
export function Reveal({
  children,
  className,
  as = 'div',
  delay = 0,
  now,
  id,
}: {
  children: React.ReactNode;
  className?: string;
  as?: Tag;
  delay?: number;
  now?: boolean;
  id?: string;
}) {
  const Cmp = as;
  return (
    <Cmp
      id={id}
      data-reveal={now ? undefined : ''}
      className={cn(now ? 'rv-now' : 'rv', className)}
      style={delayStyle(delay)}
    >
      {children}
    </Cmp>
  );
}

/** Parent whose <StaggerItem> children enter 80 ms apart (max 6 staggered). */
export function Stagger({
  children,
  className,
  as = 'div',
  tilt,
}: {
  children: React.ReactNode;
  className?: string;
  as?: Tag;
  /** S8: on desktop the grid also rotates X 8° → 0° while entering. */
  tilt?: boolean;
}) {
  const Cmp = as;
  return (
    <Cmp data-reveal="" className={cn('rv-stagger', tilt && 'rv-tilt', className)}>
      {children}
    </Cmp>
  );
}

export function StaggerItem({
  children,
  className,
  as = 'div',
  rise = 40,
}: {
  children: React.ReactNode;
  className?: string;
  as?: Tag;
  /** Rise distance in px: 20, 40 (default) or 60 (cards). */
  rise?: 20 | 40 | 60;
}) {
  const Cmp = as;
  return (
    <Cmp className={cn('rv-item', rise === 60 && 'rv-60', rise === 20 && 'rv-20', className)}>
      {children}
    </Cmp>
  );
}

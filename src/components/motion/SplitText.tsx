import type { CSSProperties } from 'react';
import { cn } from '@/lib/cn';

type HeadingTag = 'h1' | 'h2' | 'h3' | 'p';

/**
 * S4 — words rise from a mask (overflow-hidden word wrappers), 60 ms stagger.
 * Pure CSS + the shared IntersectionObserver; `immediate` plays on page load (hero h1).
 * Screen readers get the plain sentence; the split words are aria-hidden.
 */
export function SplitText({
  text,
  as = 'h2',
  className,
  immediate,
  delay = 0,
  id,
}: {
  text: string;
  as?: HeadingTag;
  className?: string;
  immediate?: boolean;
  delay?: number;
  id?: string;
}) {
  const Cmp = as;
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <Cmp
      id={id}
      data-reveal={immediate ? undefined : ''}
      className={cn('split', immediate && 'split-now', className)}
      style={delay ? ({ '--d': `${Math.round(delay * 1000)}ms` } as CSSProperties) : undefined}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {words.map((word, i) => (
          <span key={i}>
            <span className="split-w">
              <span style={{ '--i': i } as CSSProperties}>{word}</span>
            </span>
            {i < words.length - 1 ? ' ' : null}
          </span>
        ))}
      </span>
    </Cmp>
  );
}

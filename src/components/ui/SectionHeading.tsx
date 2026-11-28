import { SplitText } from '@/components/motion/SplitText';
import { Reveal } from '@/components/motion/Reveal';
import { BrandRule } from './BrandRule';
import { cn } from '@/lib/cn';

/** Eyebrow + brand rule + split-text heading (+ optional lead paragraph). */
export function SectionHeading({
  eyebrow,
  title,
  text,
  as = 'h2',
  id,
  light,
  center,
  className,
}: {
  eyebrow: string;
  title: string;
  text?: string;
  as?: 'h1' | 'h2';
  id?: string;
  light?: boolean;
  center?: boolean;
  className?: string;
}) {
  return (
    <div className={cn('max-w-3xl', center && 'mx-auto text-center', className)}>
      <p className={cn('text-eyebrow', light ? 'text-teal-600' : 'text-teal-300')}>{eyebrow}</p>
      <BrandRule className={cn('mt-4', center && 'mx-auto')} />
      <SplitText
        as={as}
        id={id}
        text={title}
        immediate={as === 'h1'}
        className={cn('mt-6 text-balance', as === 'h1' ? 'text-display' : 'text-h2')}
      />
      {text ? (
        <Reveal
          as="p"
          className={cn('text-body-l mt-6', light ? 'text-ink-900/80' : 'text-slate-300')}
        >
          {text}
        </Reveal>
      ) : null}
    </div>
  );
}

import { cn } from '@/lib/cn';
import { Container } from './Container';

export function Section({
  id,
  light,
  className,
  containerClassName,
  children,
  bare,
  labelledBy,
}: {
  id?: string;
  light?: boolean;
  className?: string;
  containerClassName?: string;
  children: React.ReactNode;
  /** Skip the inner Container (for full-bleed sections). */
  bare?: boolean;
  labelledBy?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn('relative py-20 lg:py-32', light && 'section-light on-light', className)}
    >
      {bare ? children : <Container className={containerClassName}>{children}</Container>}
    </section>
  );
}

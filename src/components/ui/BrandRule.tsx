import { cn } from '@/lib/cn';

/** Green | blue | teal tri-stripe. S5: draws left → right when it enters the viewport (CSS). */
export function BrandRule({
  className,
  animate = true,
  width = 220,
}: {
  className?: string;
  animate?: boolean;
  width?: number;
}) {
  return (
    <span
      aria-hidden
      data-reveal={animate ? '' : undefined}
      className={cn(
        'flex h-1.5 max-w-full overflow-hidden rounded-[3px]',
        animate && 'rule-draw',
        className,
      )}
      style={{ width }}
    >
      <span className="h-full flex-1 bg-green-500" />
      <span className="h-full flex-1 bg-blue-600" />
      <span className="h-full flex-1 bg-teal-500" />
    </span>
  );
}

import { cn } from '@/lib/cn';

export function Badge({
  children,
  className,
  light,
}: {
  children: React.ReactNode;
  className?: string;
  light?: boolean;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-full border-[1.5px] px-4 py-2 text-sm font-semibold whitespace-nowrap',
        light
          ? 'text-ink-900 border-teal-600 bg-teal-300/10'
          : 'text-ivory border-teal-300 bg-teal-300/[0.08]',
        className,
      )}
    >
      {children}
    </span>
  );
}

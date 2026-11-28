import Image from 'next/image';
import { cn } from '@/lib/cn';

/** Transparent logo (504×718). Never recoloured or stretched. */
export function Logo({
  height = 44,
  className,
  priority,
}: {
  height?: number;
  className?: string;
  priority?: boolean;
}) {
  const width = Math.round((height * 504) / 718);
  return (
    <Image
      src="/brand/logo.png"
      alt=""
      width={width}
      height={height}
      priority={priority}
      loading={priority ? undefined : 'eager'}
      sizes={`${width}px`}
      className={cn('block h-auto select-none', className)}
      style={{ width, height }}
      draggable={false}
    />
  );
}

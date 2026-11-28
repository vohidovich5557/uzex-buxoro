import type { LucideIcon, LucideProps } from 'lucide-react';

/**
 * Client-side icon wrapper. Client components import the specific lucide icon they need
 * (tree-shaken), instead of the full <Icon name="…"> map used by server components.
 */
export function SvgIcon({
  icon: Cmp,
  size = 24,
  ...rest
}: { icon: LucideIcon; size?: number } & Omit<LucideProps, 'ref'>) {
  return <Cmp size={size} strokeWidth={1.75} aria-hidden focusable={false} {...rest} />;
}

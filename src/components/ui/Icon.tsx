import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Gavel,
  Landmark,
  Loader2,
  MapPin,
  Menu,
  PackageCheck,
  Pause,
  Phone,
  Play,
  Plus,
  RectangleHorizontal,
  Send,
  ShieldCheck,
  TrendingUp,
  Wallet,
  X,
  Zap,
  type LucideProps,
} from 'lucide-react';
import type { SVGProps } from 'react';

function Instagram(props: SVGProps<SVGSVGElement> & { size?: number }) {
  const { size = 24, ...rest } = props;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...rest}
    >
      <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
      <circle cx="12" cy="12" r="4.25" />
      <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
    </svg>
  );
}

const icons = {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Gavel,
  Landmark,
  Loader: Loader2,
  MapPin,
  Menu,
  PackageCheck,
  Pause,
  Phone,
  Play,
  Plus,
  RectangleHorizontal,
  Send,
  ShieldCheck,
  TrendingUp,
  Wallet,
  X,
  Zap,
  Instagram,
} as const;

export type IconKey = keyof typeof icons;

export function Icon({
  name,
  size = 24,
  className,
  ...rest
}: { name: IconKey; size?: number; className?: string } & Omit<LucideProps, 'ref'>) {
  const Cmp = icons[name] as React.ComponentType<LucideProps>;
  return (
    <Cmp
      size={size}
      strokeWidth={1.75}
      className={className}
      aria-hidden
      focusable={false}
      {...rest}
    />
  );
}

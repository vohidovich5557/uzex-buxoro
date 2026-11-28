import { useLocale } from 'next-intl';
import { hashHref, Link } from '@/i18n/navigation';
import type { Href } from '@/lib/seo';
import { cn } from '@/lib/cn';
import { MagneticButton } from '@/components/motion/MagneticButton';
import { Icon } from './Icon';

type Variant = 'primary' | 'secondary' | 'ghost';

function classes(variant: Variant, className?: string) {
  if (variant === 'ghost') return cn('ghost-link', className);
  return cn('btn', variant === 'primary' ? 'btn-primary' : 'btn-secondary', className);
}

/**
 * Link styled as a button. `href` is either a typed app route (localized by next-intl)
 * or a raw string for anchors (#request), tel:, mailto: and external URLs.
 */
export function ButtonLink({
  href,
  children,
  variant = 'primary',
  arrow = true,
  className,
  external,
  magnetic = variant === 'primary',
  hash,
}: {
  href: Href | `#${string}` | `?${string}` | `tel:${string}` | `http${string}`;
  children: React.ReactNode;
  variant?: Variant;
  arrow?: boolean;
  className?: string;
  external?: boolean;
  magnetic?: boolean;
  /** Adds #hash to a typed app route (e.g. contact page + #request). */
  hash?: string;
}) {
  const locale = useLocale();
  const content = (
    <>
      <span>{children}</span>
      {arrow ? <Icon name="ArrowRight" size={18} className="btn-arrow shrink-0" /> : null}
    </>
  );
  const isRaw = typeof href === 'string' && /^(#|\?|tel:|mailto:|http)/.test(href);
  const el =
    isRaw || hash ? (
      <a
        href={isRaw ? (href as string) : hashHref(locale, href as Href, hash!)}
        className={classes(variant, className)}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {content}
      </a>
    ) : (
      <Link href={href as Href} className={classes(variant, className)}>
        {content}
      </Link>
    );
  return magnetic ? <MagneticButton>{el}</MagneticButton> : el;
}

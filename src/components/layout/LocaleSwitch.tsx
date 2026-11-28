'use client';

import { useLocale } from 'next-intl';
import { useT } from '@/components/providers/Strings';
import { useParams } from 'next/navigation';
import { Link, usePathname } from '@/i18n/navigation';
import { routing, type Locale } from '@/i18n/routing';
import { services } from '@/content/services';
import type { Href } from '@/lib/seo';
import { cn } from '@/lib/cn';

/** Keeps the user on the equivalent page in the other locale (service slugs are translated too). */
export function useEquivalentHref(target: Locale): Href {
  const pathname = usePathname();
  const params = useParams<{ slug?: string }>();
  const locale = useLocale() as Locale;
  if (pathname === '/xizmatlar/[slug]' && params.slug) {
    const s = services.find((x) => x.slug[locale] === decodeURIComponent(params.slug!));
    return { pathname: '/xizmatlar/[slug]', params: { slug: s ? s.slug[target] : params.slug } };
  }
  return (routing.pathnames[pathname as keyof typeof routing.pathnames] ? pathname : '/') as Href;
}

export function LocaleSwitch({ className, large }: { className?: string; large?: boolean }) {
  const locale = useLocale() as Locale;
  const t = useT('ui');
  const uzHref = useEquivalentHref('uz');
  const ruHref = useEquivalentHref('ru');

  return (
    <nav aria-label={t('language')} className={cn('flex items-center', className)}>
      <ul
        className={cn(
          'border-ivory/20 flex items-center rounded-full border p-1',
          large && 'p-1.5',
        )}
      >
        {routing.locales.map((l) => {
          const active = l === locale;
          return (
            <li key={l}>
              <Link
                href={l === 'uz' ? uzHref : ruHref}
                locale={l}
                hrefLang={l === 'uz' ? 'uz-Latn' : 'ru'}
                aria-current={active ? 'true' : undefined}
                lang={l === 'uz' ? 'uz-Latn' : 'ru'}
                className={cn(
                  'tap grid min-h-9 min-w-11 place-items-center rounded-full px-3 text-xs font-bold tracking-[0.15em] uppercase transition-colors',
                  large && 'min-h-11 min-w-14 text-sm',
                  active ? 'bg-teal-600 text-white' : 'hover:text-ivory text-slate-300',
                )}
              >
                {l}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

import { createNavigation } from 'next-intl/navigation';
import { routing } from './routing';

export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);

/**
 * Localized path + #hash (typed hrefs can't carry a hash). Render it as a plain <a>:
 * same-page anchors scroll with Lenis, cross-page links go through the page transition.
 */
export function hashHref(
  locale: (typeof routing.locales)[number],
  href: Parameters<typeof getPathname>[0]['href'],
  hash: string,
) {
  return `${getPathname({ locale, href })}#${hash}`;
}

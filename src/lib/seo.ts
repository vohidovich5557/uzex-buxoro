import type { Metadata } from 'next';
import { getPathname } from '@/i18n/navigation';
import { routing, type Locale } from '@/i18n/routing';
import { company, isTodo, instagramUrl, telegramUrl } from '@/content/company';
import { services } from '@/content/services';
import { siteUrl } from './site';

export type Href = Parameters<typeof getPathname>[0]['href'];

/** Locale-aware href. For a service page, slugs differ per locale. */
export type PageRef =
  { kind: 'static'; href: Href } | { kind: 'service'; id: (typeof services)[number]['id'] };

function hrefFor(ref: PageRef, locale: Locale): Href {
  if (ref.kind === 'static') return ref.href;
  const s = services.find((x) => x.id === ref.id)!;
  return { pathname: '/xizmatlar/[slug]', params: { slug: s.slug[locale] } };
}

export function absoluteUrl(locale: Locale, ref: PageRef) {
  const path = getPathname({ locale, href: hrefFor(ref, locale) });
  return siteUrl + (path === `/${locale}/` ? `/${locale}` : path);
}

export function alternatesFor(locale: Locale, ref: PageRef): Metadata['alternates'] {
  const languages: Record<string, string> = {};
  for (const l of routing.locales) languages[l === 'uz' ? 'uz-Latn' : l] = absoluteUrl(l, ref);
  languages['x-default'] = absoluteUrl(routing.defaultLocale, ref);
  return { canonical: absoluteUrl(locale, ref), languages };
}

export function pageMetadata(opts: {
  locale: Locale;
  page: PageRef;
  title: string;
  description: string;
}): Metadata {
  const { locale, page, title, description } = opts;
  return {
    title: { absolute: title },
    description,
    alternates: alternatesFor(locale, page),
    openGraph: {
      title,
      description,
      url: absoluteUrl(locale, page),
      siteName: company.name,
      locale: locale === 'uz' ? 'uz_UZ' : 'ru_RU',
      alternateLocale: locale === 'uz' ? ['ru_RU'] : ['uz_UZ'],
      type: 'website',
    },
    twitter: { card: 'summary_large_image', title, description },
  };
}

export function localBusinessJsonLd(locale: Locale, description: string, city: string) {
  const sameAs = [
    !isTodo(company.instagram) ? instagramUrl(company.instagram) : null,
    company.telegram && !isTodo(company.telegram) ? telegramUrl(company.telegram) : null,
  ].filter((x): x is string => Boolean(x));
  const street = company.street[locale];
  return {
    '@context': 'https://schema.org',
    '@type': ['LocalBusiness', 'ProfessionalService'],
    '@id': `${siteUrl}/#business`,
    name: company.name,
    description,
    url: absoluteUrl(locale, { kind: 'static', href: '/' }),
    logo: `${siteUrl}/brand/logo.png`,
    image: `${siteUrl}/media/office/office-02-lounge-workspace.jpg`,
    address: {
      '@type': 'PostalAddress',
      addressLocality: city,
      addressCountry: 'UZ',
      ...(isTodo(street) ? {} : { streetAddress: street }),
    },
    geo: { '@type': 'GeoCoordinates', latitude: company.geo.lat, longitude: company.geo.lng },
    ...(isTodo(company.phone) ? {} : { telephone: company.phone }),
    ...(isTodo(company.openingHoursSchema) ? {} : { openingHours: company.openingHoursSchema }),
    ...(sameAs.length ? { sameAs } : {}),
  };
}

export function serviceJsonLd(opts: {
  name: string;
  description: string;
  url: string;
  area: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: opts.name,
    description: opts.description,
    url: opts.url,
    areaServed: opts.area,
    provider: { '@type': 'LocalBusiness', '@id': `${siteUrl}/#business`, name: company.name },
  };
}

/** Safe JSON for <script type="application/ld+json"> */
export function jsonLdString(data: unknown) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

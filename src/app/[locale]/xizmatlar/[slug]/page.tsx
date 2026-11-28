import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { routing, type Locale } from '@/i18n/routing';
import { ServiceHero } from '@/components/sections/ServiceHero';
import { ServiceDetails } from '@/components/sections/ServiceDetails';
import { CtaBand } from '@/components/sections/CtaBand';
import { ContactBlock } from '@/components/sections/ContactBlock';
import { RelatedServices } from '@/components/sections/RelatedServices';
import { getServiceBySlug, services } from '@/content/services';
import { absoluteUrl, jsonLdString, pageMetadata, serviceJsonLd } from '@/lib/seo';

type Props = { params: Promise<{ locale: Locale; slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    services.map((s) => ({ locale, slug: s.slug[locale] })),
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const service = getServiceBySlug(locale, decodeURIComponent(slug));
  if (!service) return {};
  const t = await getTranslations({ locale, namespace: 'services' });
  const tm = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({
    locale,
    page: { kind: 'service', id: service.id },
    title: `${t(`items.${service.id}.label`)} — ${tm('titleSuffix')}`,
    description: t(`items.${service.id}.intro`),
  });
}

export default async function ServicePage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const service = getServiceBySlug(locale, decodeURIComponent(slug));
  if (!service) notFound();
  const t = await getTranslations({ locale, namespace: 'services' });

  const jsonLd = serviceJsonLd({
    name: t(`items.${service.id}.title`),
    description: t(`items.${service.id}.intro`),
    url: absoluteUrl(locale, { kind: 'service', id: service.id }),
    area: locale === 'uz' ? 'Buxoro viloyati' : 'Бухарская область',
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }}
      />
      <ServiceHero locale={locale} service={service} />
      <ServiceDetails locale={locale} service={service} />
      <CtaBand locale={locale} />
      <ContactBlock locale={locale} defaultService={service.id} />
      <RelatedServices locale={locale} service={service} />
    </>
  );
}

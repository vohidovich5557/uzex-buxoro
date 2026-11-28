import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { ServicesGrid } from '@/components/sections/ServicesGrid';
import { ProcessSteps } from '@/components/sections/ProcessSteps';
import { PlatformsStrip } from '@/components/sections/PlatformsStrip';
import { CtaBand } from '@/components/sections/CtaBand';
import { pageMetadata } from '@/lib/seo';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({
    locale,
    page: { kind: 'static', href: '/xizmatlar' },
    title: t('services.title'),
    description: t('services.description'),
  });
}

export default async function ServicesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <>
      <ServicesGrid locale={locale} asPage />
      <ProcessSteps locale={locale} />
      <PlatformsStrip locale={locale} />
      <CtaBand locale={locale} toContact />
    </>
  );
}

import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { Hero } from '@/components/sections/Hero';
import { StatsBand } from '@/components/sections/StatsBand';
import { AboutTeaser } from '@/components/sections/AboutTeaser';
import { ServicesGrid } from '@/components/sections/ServicesGrid';
import { ProcessSteps } from '@/components/sections/ProcessSteps';
import { WhyUs } from '@/components/sections/WhyUs';
import { OfficeGallery } from '@/components/sections/OfficeGallery';
import { PlatformsStrip } from '@/components/sections/PlatformsStrip';
import { Faq } from '@/components/sections/Faq';
import { CtaBand } from '@/components/sections/CtaBand';
import { ContactBlock } from '@/components/sections/ContactBlock';
import { jsonLdString, localBusinessJsonLd, pageMetadata } from '@/lib/seo';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({
    locale,
    page: { kind: 'static', href: '/' },
    title: t('home.title'),
    description: t('home.description'),
  });
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'meta' });
  const tc = await getTranslations({ locale, namespace: 'contact' });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdString(localBusinessJsonLd(locale, t('home.description'), tc('city'))),
        }}
      />
      <Hero locale={locale} />
      <StatsBand locale={locale} />
      <AboutTeaser locale={locale} />
      <ServicesGrid locale={locale} />
      <ProcessSteps locale={locale} />
      <WhyUs locale={locale} />
      <OfficeGallery locale={locale} />
      <PlatformsStrip locale={locale} />
      <Faq locale={locale} />
      <CtaBand locale={locale} />
      <ContactBlock locale={locale} />
    </>
  );
}

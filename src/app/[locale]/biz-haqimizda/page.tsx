import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { PageHero } from '@/components/sections/PageHero';
import { StatsBand } from '@/components/sections/StatsBand';
import { WhyUs } from '@/components/sections/WhyUs';
import { OfficeGalleryGrid } from '@/components/sections/OfficeGallery';
import { CtaBand } from '@/components/sections/CtaBand';
import { Reveal } from '@/components/motion/Reveal';
import { BrandRule } from '@/components/ui/BrandRule';
import { ButtonLink } from '@/components/ui/Button';
import { Section } from '@/components/ui/Section';
import { getBackground } from '@/lib/media-server';
import { pageMetadata } from '@/lib/seo';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({
    locale,
    page: { kind: 'static', href: '/biz-haqimizda' },
    title: t('about.title'),
    description: t('about.description'),
  });
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'about' });
  const th = await getTranslations({ locale, namespace: 'hero' });

  return (
    <>
      <PageHero
        locale={locale}
        eyebrow={t('eyebrow')}
        title={t('title')}
        background={getBackground('about')}
        tall
      >
        <ButtonLink href="/aloqa" hash="request">
          {th('ctaPrimary')}
        </ButtonLink>
      </PageHero>

      <Section labelledBy="story-title">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <BrandRule />
            <h2 id="story-title" className="sr-only">
              {t('title')}
            </h2>
          </div>
          <div className="space-y-8 lg:col-span-8">
            <Reveal
              as="p"
              className="font-display text-ivory text-[1.5rem] leading-snug md:text-[2rem]"
            >
              {t('text1')}
            </Reveal>
            <Reveal as="p" className="text-body-l text-slate-300">
              {t('text2')}
            </Reveal>
            <Reveal>
              <ButtonLink href="/xizmatlar" variant="secondary" arrow={false}>
                {th('ctaSecondary')}
              </ButtonLink>
            </Reveal>
          </div>
        </div>
      </Section>

      <StatsBand locale={locale} />
      <WhyUs locale={locale} />
      <OfficeGalleryGrid locale={locale} />
      <CtaBand locale={locale} toContact />
    </>
  );
}

import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { Parallax } from '@/components/motion/Parallax';
import { Reveal } from '@/components/motion/Reveal';
import { ButtonLink } from '@/components/ui/Button';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';

export async function AboutTeaser({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'about' });
  const to = await getTranslations({ locale, namespace: 'office' });

  return (
    <Section id="about" labelledBy="about-title">
      <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:order-2 lg:col-span-6">
          <SectionHeading id="about-title" eyebrow={t('eyebrow')} title={t('title')} />
          <Reveal className="mt-8 space-y-5 text-slate-300">
            <p className="text-body-l text-ivory/90">{t('text1')}</p>
            <p>{t('text2')}</p>
          </Reveal>
          <Reveal className="mt-10">
            <ButtonLink href="/biz-haqimizda" variant="ghost" magnetic={false}>
              {t('link')}
            </ButtonLink>
          </Reveal>
        </div>
        <div className="relative lg:col-span-6">
          <div
            aria-hidden
            className="frame-double absolute -inset-3 rounded-[30px] opacity-60 md:-inset-4"
          />
          <Parallax className="aspect-[4/5] w-full shadow-[var(--shadow-dark)] sm:aspect-[4/3] lg:aspect-[4/5]">
            <Image
              src="/media/office/office-01-director-desk.jpg"
              alt={to('caption1')}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
            <div
              aria-hidden
              className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,21,48,.1),rgba(11,21,48,.5))]"
            />
          </Parallax>
        </div>
      </div>
    </Section>
  );
}

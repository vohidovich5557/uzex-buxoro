import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { HeroParallax, ScrollCue } from '@/components/motion/HeroParallax';
import { BackgroundMedia } from './BackgroundMedia';
import { SplitText } from '@/components/motion/SplitText';
import { Reveal } from '@/components/motion/Reveal';
import { BrandRule } from '@/components/ui/BrandRule';
import { ButtonLink } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { getBackground } from '@/lib/media-server';

export async function Hero({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'hero' });
  const tu = await getTranslations({ locale, namespace: 'ui' });
  const bg = getBackground('hero');

  return (
    <HeroParallax
      labelledBy="hero-title"
      className="grain h-[100svh] min-h-[640px] lg:min-h-[720px]"
      background={
        <>
          <BackgroundMedia
            poster={bg.poster}
            video={bg.video}
            labels={{ pause: tu('pauseVideo'), play: tu('playVideo') }}
            objectPosition="50% 55%"
          />
          {/* Navy grade + star pattern overlays */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(11,21,48,.55)_0%,rgba(11,21,48,.35)_35%,rgba(11,21,48,.9)_85%,#0B1530_100%)]"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_20%_60%,rgba(11,21,48,.7),transparent_70%)]"
          />
          <div
            aria-hidden
            className="bg-stars pointer-events-none absolute inset-0 opacity-[0.05]"
          />
        </>
      }
    >
      {/* Classic double frame */}
      <div
        aria-hidden
        className="frame-double pointer-events-none absolute inset-3 rounded-[20px] opacity-70 md:inset-6 lg:inset-8"
      />
      <Container className="relative flex h-full flex-col justify-end pt-28 pb-24 md:justify-center md:pb-16">
        <div className="max-w-4xl">
          <Reveal now>
            <p className="text-eyebrow text-teal-300">{t('eyebrow')}</p>
            <BrandRule className="mt-4" />
          </Reveal>
          <SplitText
            as="h1"
            id="hero-title"
            text={t('title')}
            immediate
            delay={0.15}
            className="text-display text-ivory mt-6 text-balance"
          />
          <Reveal now delay={0.5} as="p" className="text-body-l text-ivory/85 mt-6 max-w-2xl">
            {t('subtitle')}
          </Reveal>
          <Reveal now delay={0.7} className="mt-10 flex flex-col gap-4 sm:flex-row sm:flex-wrap">
            <ButtonLink href="#request">{t('ctaPrimary')}</ButtonLink>
            <ButtonLink href="/xizmatlar" variant="secondary" arrow={false}>
              {t('ctaSecondary')}
            </ButtonLink>
          </Reveal>
        </div>
      </Container>
      <ScrollCue label={t('scroll')} />
    </HeroParallax>
  );
}

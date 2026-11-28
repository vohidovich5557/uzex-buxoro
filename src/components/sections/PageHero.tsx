import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { HeroParallax } from '@/components/motion/HeroParallax';
import { Reveal } from '@/components/motion/Reveal';
import { SplitText } from '@/components/motion/SplitText';
import { BackgroundMedia } from './BackgroundMedia';
import type { VideoSources } from '@/components/motion/VideoBackground';
import { BrandRule } from '@/components/ui/BrandRule';
import { Container } from '@/components/ui/Container';

/** Inner-page hero with moving (or Ken Burns) office background. */
export async function PageHero({
  locale,
  eyebrow,
  title,
  text,
  background,
  children,
  tall,
}: {
  locale: Locale;
  eyebrow: string;
  title: string;
  text?: string;
  background: { poster: string; video: VideoSources | null };
  children?: React.ReactNode;
  tall?: boolean;
}) {
  const tu = await getTranslations({ locale, namespace: 'ui' });
  return (
    <HeroParallax
      labelledBy="page-title"
      className={tall ? 'grain min-h-[88svh]' : 'grain min-h-[72svh] lg:min-h-[640px]'}
      background={
        <>
          <BackgroundMedia
            poster={background.poster}
            video={background.video}
            labels={{ pause: tu('pauseVideo'), play: tu('playVideo') }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(11,21,48,.6)_0%,rgba(11,21,48,.55)_40%,rgba(11,21,48,.92)_85%,#0B1530_100%)]"
          />
          <div
            aria-hidden
            className="bg-stars pointer-events-none absolute inset-0 opacity-[0.05]"
          />
        </>
      }
    >
      <div
        aria-hidden
        className="frame-double pointer-events-none absolute inset-3 rounded-[20px] opacity-60 md:inset-6 lg:inset-8"
      />
      <Container
        className={`relative flex flex-col justify-end pt-36 pb-20 lg:pb-24 ${tall ? 'min-h-[88svh]' : 'min-h-[72svh] lg:min-h-[640px]'}`}
      >
        <div className="max-w-4xl">
          <Reveal now>
            <p className="text-eyebrow text-teal-300">{eyebrow}</p>
            <BrandRule className="mt-4" />
          </Reveal>
          <SplitText
            as="h1"
            id="page-title"
            text={title}
            immediate
            delay={0.1}
            className="text-display mt-6 text-balance"
          />
          {text ? (
            <Reveal now as="p" delay={0.4} className="text-body-l text-ivory/85 mt-6 max-w-2xl">
              {text}
            </Reveal>
          ) : null}
          {children ? (
            <Reveal now delay={0.55} className="mt-10">
              {children}
            </Reveal>
          ) : null}
        </div>
      </Container>
    </HeroParallax>
  );
}

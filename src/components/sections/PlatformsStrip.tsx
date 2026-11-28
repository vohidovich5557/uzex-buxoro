import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { Marquee } from '@/components/motion/Marquee';
import { Reveal } from '@/components/motion/Reveal';
import { Container } from '@/components/ui/Container';

/** Platform names as text chips (no third-party logos) + "not their official representative" note. */
export async function PlatformsStrip({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'platforms' });
  const items = t.raw('items') as string[];
  return (
    <section
      aria-labelledby="platforms-title"
      className="border-ivory/10 relative border-y py-16 lg:py-20"
    >
      <Container>
        <Reveal>
          <h2 id="platforms-title" className="text-eyebrow text-center !font-sans text-teal-300">
            {t('title')}
          </h2>
        </Reveal>
      </Container>
      <div className="mt-10">
        <Marquee items={items} />
      </div>
      <Container>
        <p className="mx-auto mt-10 max-w-2xl text-center text-sm text-slate-300">{t('note')}</p>
      </Container>
    </section>
  );
}

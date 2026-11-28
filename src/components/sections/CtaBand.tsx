import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { GradientSweep } from '@/components/motion/GradientSweep';
import { Reveal } from '@/components/motion/Reveal';
import { SplitText } from '@/components/motion/SplitText';
import { ButtonLink } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';

/**
 * Green→teal band with a scroll-driven gradient sweep (S13).
 * `toContact` links to the contact page instead of the in-page form.
 */
export async function CtaBand({ locale, toContact }: { locale: Locale; toContact?: boolean }) {
  const t = await getTranslations({ locale, namespace: 'cta' });
  return (
    <section aria-labelledby="cta-title" className="relative py-16 lg:py-20">
      <Container>
        <div className="relative overflow-hidden rounded-[24px] shadow-[var(--shadow-dark)]">
          <GradientSweep className="absolute inset-0" />
          <div aria-hidden className="bg-stars absolute inset-0 opacity-[0.08]" />
          <div
            aria-hidden
            className="absolute inset-0 bg-[linear-gradient(90deg,rgba(11,21,48,.35),rgba(11,21,48,0)_60%)]"
          />
          <div className="relative flex flex-col items-start gap-8 px-6 py-14 md:px-12 lg:flex-row lg:items-center lg:justify-between lg:px-16 lg:py-20">
            <div className="max-w-2xl">
              <SplitText id="cta-title" text={t('title')} className="text-h2 text-white" />
              <Reveal as="p" className="text-body-l mt-4 text-white/90">
                {t('text')}
              </Reveal>
            </div>
            <Reveal>
              <ButtonLink
                href={toContact ? '/aloqa' : '#request'}
                hash={toContact ? 'request' : undefined}
                className="!text-navy-800 hover:!bg-ivory !bg-white"
              >
                {t('button')}
              </ButtonLink>
            </Reveal>
          </div>
        </div>
      </Container>
    </section>
  );
}

import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { PinnedSteps, type Step } from '@/components/motion/PinnedSteps';
import { SectionHeading } from '@/components/ui/SectionHeading';

export async function ProcessSteps({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'process' });
  const steps = t.raw('steps') as Step[];

  return (
    <section
      id="process"
      aria-labelledby="process-title"
      className="section-light on-light py-20 lg:py-0"
    >
      <PinnedSteps
        steps={steps}
        heading={
          <SectionHeading id="process-title" light eyebrow={t('eyebrow')} title={t('title')} />
        }
      />
    </section>
  );
}

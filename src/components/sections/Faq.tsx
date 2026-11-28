import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { Reveal } from '@/components/motion/Reveal';
import { Accordion } from '@/components/ui/Accordion';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';

export async function Faq({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'faq' });
  const items = t.raw('items') as Array<{ q: string; a: string }>;
  return (
    <Section id="faq" light labelledBy="faq-title">
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SectionHeading id="faq-title" light eyebrow={t('eyebrow')} title={t('title')} />
        </div>
        <Reveal className="lg:col-span-8">
          <Accordion items={items} light />
        </Reveal>
      </div>
    </Section>
  );
}

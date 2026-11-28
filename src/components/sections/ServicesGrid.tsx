import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { Stagger, StaggerItem } from '@/components/motion/Reveal';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { services } from '@/content/services';
import { ServiceCard } from './ServiceCard';

export async function ServicesGrid({ locale, asPage }: { locale: Locale; asPage?: boolean }) {
  const t = await getTranslations({ locale, namespace: 'services' });

  return (
    <Section
      id="services"
      labelledBy="services-title"
      className={asPage ? 'pt-36 lg:pt-44' : undefined}
    >
      <SectionHeading
        id="services-title"
        as={asPage ? 'h1' : 'h2'}
        eyebrow={t('eyebrow')}
        title={t('title')}
      />
      <Stagger
        as="ul"
        tilt
        className="mt-14 grid gap-5 md:grid-cols-2 lg:mt-20 lg:gap-6 xl:grid-cols-3"
      >
        {services.map((s) => (
          <StaggerItem as="li" key={s.id} rise={60}>
            <ServiceCard
              service={s}
              locale={locale}
              title={t(`items.${s.id}.title`)}
              text={t(`items.${s.id}.short`)}
              more={t('more')}
              headingLevel={asPage ? 'h2' : 'h3'}
            />
          </StaggerItem>
        ))}
      </Stagger>
    </Section>
  );
}

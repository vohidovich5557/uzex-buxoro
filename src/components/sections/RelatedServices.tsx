import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { Stagger, StaggerItem } from '@/components/motion/Reveal';
import { BrandRule } from '@/components/ui/BrandRule';
import { Section } from '@/components/ui/Section';
import { getService, type ServiceDef } from '@/content/services';
import { ServiceCard } from './ServiceCard';

export async function RelatedServices({
  locale,
  service,
}: {
  locale: Locale;
  service: ServiceDef;
}) {
  const t = await getTranslations({ locale, namespace: 'services' });
  return (
    <Section labelledBy="related-title" className="!pt-8">
      <BrandRule />
      <h2 id="related-title" className="text-h2 mt-6">
        {t('related')}
      </h2>
      <Stagger as="ul" className="mt-12 grid gap-5 md:grid-cols-2 lg:gap-6">
        {service.related.map((id) => {
          const s = getService(id);
          return (
            <StaggerItem as="li" key={id} rise={60}>
              <ServiceCard
                service={s}
                locale={locale}
                title={t(`items.${id}.title`)}
                text={t(`items.${id}.short`)}
                more={t('more')}
              />
            </StaggerItem>
          );
        })}
      </Stagger>
    </Section>
  );
}

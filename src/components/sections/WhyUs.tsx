import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { Stagger, StaggerItem } from '@/components/motion/Reveal';
import { Icon, type IconKey } from '@/components/ui/Icon';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { cn } from '@/lib/cn';

const icons: IconKey[] = ['ShieldCheck', 'Wallet', 'Zap'];

export async function WhyUs({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'why' });
  const items = t.raw('items') as Array<{ title: string; text: string }>;

  return (
    <Section id="why" labelledBy="why-title">
      <SectionHeading id="why-title" eyebrow={t('eyebrow')} title={t('title')} center />
      <Stagger as="ul" className="mt-14 grid gap-5 md:grid-cols-3 lg:mt-20 lg:gap-6">
        {items.map((item, i) => (
          <StaggerItem as="li" key={item.title} rise={60}>
            <div
              className={cn('service-card relative h-full p-8 lg:p-10', i === 0 && 'frame-double')}
            >
              <span className="icon-draw grid h-16 w-16 place-items-center rounded-full border border-green-300/40 bg-green-300/[0.08] text-green-300">
                <Icon name={icons[i] ?? 'Check'} size={28} />
              </span>
              <h3 className="text-h3 mt-8 text-[1.5rem] lg:text-[1.75rem]">{item.title}</h3>
              <p className="mt-3 text-slate-300">{item.text}</p>
            </div>
          </StaggerItem>
        ))}
      </Stagger>
    </Section>
  );
}

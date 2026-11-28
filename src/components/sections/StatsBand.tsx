import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { CountUp } from '@/components/motion/CountUp';
import { Stagger, StaggerItem } from '@/components/motion/Reveal';
import { BrandRule } from '@/components/ui/BrandRule';
import { Container } from '@/components/ui/Container';

const keys = ['clients', 'uzex', 'services', 'office'] as const;

export async function StatsBand({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'stats' });

  return (
    <section id="stats" className="border-ivory/10 bg-navy-900/60 relative border-y py-16 lg:py-24">
      <Container>
        <Stagger as="dl" className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
          {keys.map((k) => {
            const raw = t(`${k}.value`);
            const match = /^(\d+)(\+?)$/.exec(raw);
            return (
              <StaggerItem key={k} className="stat-item flex flex-col-reverse justify-end gap-3">
                <dt className="text-ivory/90 text-sm leading-snug lg:text-base">
                  {t(`${k}.label`)}
                </dt>
                <dd className="flex flex-col gap-5">
                  <BrandRule width={72} />
                  <span className="stat-number block origin-left">
                    {match ? (
                      <CountUp
                        value={Number(match[1])}
                        suffix={match[2]}
                        className="text-stat block text-green-300"
                      />
                    ) : (
                      <span className="nums block text-[clamp(2rem,4.5vw,4.5rem)] leading-none font-bold text-green-300">
                        {raw}
                      </span>
                    )}
                  </span>
                </dd>
              </StaggerItem>
            );
          })}
        </Stagger>
      </Container>
    </section>
  );
}

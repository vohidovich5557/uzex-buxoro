import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { Reveal, Stagger, StaggerItem } from '@/components/motion/Reveal';
import { StepBadge } from '@/components/motion/PinnedSteps';
import { Badge } from '@/components/ui/Badge';
import { BrandRule } from '@/components/ui/BrandRule';
import { Container } from '@/components/ui/Container';
import { Icon } from '@/components/ui/Icon';
import type { ServiceDef } from '@/content/services';

type Fact = { name: string; text?: string };

/** Key facts block (+ example / stats when the service has them) and the process steps. */
export async function ServiceDetails({ locale, service }: { locale: Locale; service: ServiceDef }) {
  const t = await getTranslations({ locale, namespace: 'services' });
  const base = `items.${service.id}` as const;
  const facts = t.raw(`${base}.facts`) as Fact[];
  const steps = t.raw(`${base}.steps`) as string[];
  const example = t.has(`${base}.example`) ? t(`${base}.example`) : null;
  const stats = t.has(`${base}.stats`) ? t(`${base}.stats`) : null;
  const withText = facts.some((f) => f.text);

  return (
    <>
      <section aria-labelledby="facts-title" className="relative py-16 lg:py-24">
        <Container>
          <div className="frame-double bg-navy-700/70 rounded-[24px] p-6 sm:p-10 lg:p-14">
            <div className="grid gap-10 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <BrandRule />
                <h2 id="facts-title" className="text-h3 mt-6">
                  {t.has(`${base}.factsTitle`) ? t(`${base}.factsTitle`) : t('factsTitle')}
                </h2>
              </div>
              <div className="lg:col-span-8">
                {withText ? (
                  <Stagger as="ul" className="grid gap-4 md:grid-cols-2">
                    {facts.map((f) => (
                      <StaggerItem
                        as="li"
                        key={f.name}
                        className="bg-navy-800/60 rounded-[14px] border border-teal-300/25 p-6"
                      >
                        <p className="font-semibold text-teal-300">{f.name}</p>
                        {f.text ? <p className="mt-2 text-slate-300">{f.text}</p> : null}
                      </StaggerItem>
                    ))}
                  </Stagger>
                ) : (
                  <Stagger as="ul" className="flex flex-wrap gap-3">
                    {facts.map((f) => (
                      <StaggerItem as="li" key={f.name} rise={20}>
                        <Badge className="px-5 py-2.5 text-base">
                          <Icon name="Check" size={16} className="text-green-300" />
                          {f.name}
                        </Badge>
                      </StaggerItem>
                    ))}
                  </Stagger>
                )}
                {example ? (
                  <Reveal as="p" className="text-ivory/90 mt-8 flex items-start gap-3">
                    <Icon
                      name="RectangleHorizontal"
                      size={22}
                      className="mt-0.5 shrink-0 text-teal-300"
                    />
                    <span className="nums">{example}</span>
                  </Reveal>
                ) : null}
                {stats ? (
                  <Reveal as="p" className="text-ivory/90 mt-8 border-l-2 border-teal-300 pl-5">
                    {stats}
                  </Reveal>
                ) : null}
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section aria-labelledby="steps-title" className="section-light on-light py-20 lg:py-28">
        <Container>
          <p className="text-eyebrow text-teal-600">{t(`${base}.label`)}</p>
          <BrandRule className="mt-4" />
          <h2 id="steps-title" className="text-h2 mt-6">
            {t('stepsTitle')}
          </h2>
          <Stagger
            as="ol"
            className={`mt-14 grid gap-6 md:grid-cols-2 ${steps.length === 4 ? 'xl:grid-cols-4' : 'xl:grid-cols-3'}`}
          >
            {steps.map((s, i) => (
              <StaggerItem
                as="li"
                key={s}
                className="relative rounded-[14px] bg-white p-7 shadow-[var(--shadow-light)]"
              >
                <StepBadge n={i + 1} light />
                <p className="font-display text-ink-900 mt-6 text-[1.25rem] leading-snug font-semibold">
                  {s}
                </p>
              </StaggerItem>
            ))}
          </Stagger>
        </Container>
      </section>
    </>
  );
}

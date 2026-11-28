import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { Reveal } from '@/components/motion/Reveal';
import { SplitText } from '@/components/motion/SplitText';
import { BrandRule } from '@/components/ui/BrandRule';
import { ButtonLink } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Icon } from '@/components/ui/Icon';
import { serviceNumber, type ServiceDef } from '@/content/services';

/** Number, title, icon, intro + breadcrumb and CTA (preselects this service). */
export async function ServiceHero({ locale, service }: { locale: Locale; service: ServiceDef }) {
  const t = await getTranslations({ locale, namespace: 'services' });
  const tn = await getTranslations({ locale, namespace: 'nav' });
  const tu = await getTranslations({ locale, namespace: 'ui' });

  return (
    <section
      aria-labelledby="page-title"
      className="relative overflow-hidden pt-32 pb-16 lg:pt-44 lg:pb-24"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 -right-40 h-[560px] w-[560px] rounded-full bg-[radial-gradient(circle,rgba(34,60,120,.9),transparent_65%)]"
      />
      <Container className="relative">
        <nav aria-label={tu('breadcrumb')}>
          <ol className="flex flex-wrap items-center gap-2 text-sm text-slate-300">
            <li>
              <Link href="/" className="prose-link">
                {tn('home')}
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link href="/xizmatlar" className="prose-link">
                {tn('services')}
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="text-ivory">
              {t(`items.${service.id}.label`)}
            </li>
          </ol>
        </nav>

        <div className="mt-12 grid items-end gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <Reveal now className="flex items-center gap-5">
              <span
                className="nums font-display text-[4.5rem] leading-none font-bold text-teal-300/90 lg:text-[6rem]"
                style={{ fontFamily: 'var(--font-sans)' }}
              >
                {serviceNumber(service.id)}
              </span>
              <span className="icon-draw grid h-16 w-16 place-items-center rounded-full border border-teal-300/40 bg-teal-300/[0.08] text-teal-300 lg:h-20 lg:w-20">
                <Icon name={service.icon} size={32} />
              </span>
            </Reveal>
            <p className="text-eyebrow mt-8 text-teal-300">{t(`items.${service.id}.label`)}</p>
            <BrandRule className="mt-4" />
            <SplitText
              as="h1"
              id="page-title"
              text={t(`items.${service.id}.title`)}
              immediate
              className="text-display mt-6 text-balance"
            />
            <Reveal now as="p" delay={0.3} className="text-body-l text-ivory/85 mt-8 max-w-2xl">
              {t(`items.${service.id}.intro`)}
            </Reveal>
          </div>
          <Reveal now delay={0.45} className="lg:col-span-4 lg:justify-self-end">
            <ButtonLink href={`?service=${service.id}#request`}>{t('requestThis')}</ButtonLink>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}

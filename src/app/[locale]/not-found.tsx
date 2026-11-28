import { getLocale, getTranslations } from 'next-intl/server';
import { ButtonLink } from '@/components/ui/Button';
import { BrandRule } from '@/components/ui/BrandRule';
import { Container } from '@/components/ui/Container';

export default async function NotFound() {
  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: 'ui' });
  return (
    <section className="flex min-h-[80svh] items-center pt-32 pb-24">
      <Container>
        <p className="nums text-[clamp(5rem,16vw,11rem)] leading-none font-bold text-teal-300/80">
          404
        </p>
        <BrandRule className="mt-6" />
        <h1 className="text-h2 mt-8">{t('notFoundTitle')}</h1>
        <p className="text-body-l mt-4 max-w-xl text-slate-300">{t('notFoundText')}</p>
        <div className="mt-10">
          <ButtonLink href="/">{t('backHome')}</ButtonLink>
        </div>
      </Container>
    </section>
  );
}

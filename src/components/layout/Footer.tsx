import { getTranslations } from 'next-intl/server';
import { hashHref, Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { Container } from '@/components/ui/Container';
import { Logo } from '@/components/ui/Logo';
import { BrandRule } from '@/components/ui/BrandRule';
import { Icon } from '@/components/ui/Icon';
import { TodoValue } from '@/components/ui/TodoValue';
import { services } from '@/content/services';
import {
  company,
  instagramUrl,
  isTodo,
  phoneHref,
  showValue,
  telegramUrl,
} from '@/content/company';
import { navItems } from './navItems';

export async function Footer({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'footer' });
  const tn = await getTranslations({ locale, namespace: 'nav' });
  const ts = await getTranslations({ locale, namespace: 'services' });
  const tc = await getTranslations({ locale, namespace: 'contact' });
  const year = new Date().getFullYear();
  const street = company.street[locale];
  const hours = company.hours[locale];

  return (
    <footer className="footer-reveal bg-navy-900 relative overflow-hidden pt-20 pb-10 lg:pt-28">
      <div aria-hidden className="bg-stars pointer-events-none absolute inset-0 opacity-[0.04]" />
      <Container className="relative">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <Logo height={56} />
              <span className="font-display text-ivory text-2xl font-bold">UZEX Buxoro</span>
            </Link>
            <p className="mt-5 font-semibold text-teal-300">{t('tagline')}</p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-300">
              {t('disclaimer')}
            </p>
          </div>

          <nav aria-labelledby="footer-nav" className="lg:col-span-2">
            <h2 id="footer-nav" className="text-eyebrow !font-sans !text-xs text-slate-300">
              {t('navTitle')}
            </h2>
            <ul className="mt-5 space-y-1">
              {[{ key: 'home' as const, href: '/' as const, hash: undefined }, ...navItems].map(
                (n) => (
                  <li key={n.key}>
                    {n.hash ? (
                      <a
                        href={hashHref(locale, n.href, n.hash)}
                        className="ghost-link text-ivory/90 inline-flex min-h-11 items-center"
                      >
                        {tn(n.key)}
                      </a>
                    ) : (
                      <Link
                        href={n.href}
                        className="ghost-link text-ivory/90 inline-flex min-h-11 items-center"
                      >
                        {tn(n.key)}
                      </Link>
                    )}
                  </li>
                ),
              )}
            </ul>
          </nav>

          <nav aria-labelledby="footer-services" className="lg:col-span-3">
            <h2 id="footer-services" className="text-eyebrow !font-sans !text-xs text-slate-300">
              {t('servicesTitle')}
            </h2>
            <ul className="mt-5 space-y-1">
              {services.map((s) => (
                <li key={s.id}>
                  <Link
                    href={{ pathname: '/xizmatlar/[slug]', params: { slug: s.slug[locale] } }}
                    className="ghost-link text-ivory/90 inline-flex min-h-11 items-center"
                  >
                    {ts(`items.${s.id}.label`)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-3">
            <h2 className="text-eyebrow !font-sans !text-xs text-slate-300">{t('contactTitle')}</h2>
            <ul className="text-ivory/90 mt-5 space-y-4">
              <li className="flex gap-3">
                <Icon name="MapPin" size={20} className="mt-0.5 shrink-0 text-teal-300" />
                <span>
                  <span className="sr-only">{tc('addressLabel')}: </span>
                  {tc('city')}
                  {isTodo(street) ? <TodoValue label="address" prefix=", " /> : `, ${street}`}
                </span>
              </li>
              {showValue(company.phone) ? (
                <li className="flex gap-3">
                  <Icon name="Phone" size={20} className="mt-0.5 shrink-0 text-teal-300" />
                  <span className="sr-only">{tc('phoneLabel')}: </span>
                  {isTodo(company.phone) ? (
                    <TodoValue label="phone" />
                  ) : (
                    <a href={phoneHref(company.phone)} className="nums prose-link">
                      {company.phone}
                    </a>
                  )}
                </li>
              ) : null}
              {showValue(hours) ? (
                <li className="flex gap-3">
                  <Icon name="Clock" size={20} className="mt-0.5 shrink-0 text-teal-300" />
                  <span className="sr-only">{tc('hoursLabel')}: </span>
                  {isTodo(hours) ? <TodoValue label="hours" /> : <span>{hours}</span>}
                </li>
              ) : null}
            </ul>
            <ul className="mt-6 flex gap-3">
              {showValue(company.instagram) ? (
                <li>
                  {isTodo(company.instagram) ? (
                    <TodoValue label="instagram" />
                  ) : (
                    <a
                      href={instagramUrl(company.instagram)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${tc('instagramLabel')}: ${tc('instagram')}`}
                      className="tap grid h-11 w-11 place-items-center rounded-full border border-teal-300/50 text-teal-300 transition-colors hover:bg-teal-600 hover:text-white"
                    >
                      <Icon name="Instagram" size={20} />
                    </a>
                  )}
                </li>
              ) : null}
              {company.telegram && showValue(company.telegram) ? (
                <li>
                  {isTodo(company.telegram) ? (
                    <TodoValue label="telegram" />
                  ) : (
                    <a
                      href={telegramUrl(company.telegram)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={tc('telegramLabel')}
                      className="tap grid h-11 w-11 place-items-center rounded-full border border-teal-300/50 text-teal-300 transition-colors hover:bg-teal-600 hover:text-white"
                    >
                      <Icon name="Send" size={20} />
                    </a>
                  )}
                </li>
              ) : null}
            </ul>
          </div>
        </div>

        <div className="border-ivory/10 mt-16 flex flex-col gap-6 border-t pt-8 md:flex-row md:items-center md:justify-between">
          <BrandRule animate={false} />
          <p className="text-sm text-slate-300">{t('rights', { year })}</p>
        </div>
      </Container>
    </footer>
  );
}

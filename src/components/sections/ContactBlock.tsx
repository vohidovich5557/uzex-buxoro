import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { LazyLeadForm } from '@/components/forms/LazyLeadForm';
import { Reveal } from '@/components/motion/Reveal';
import { SplitText } from '@/components/motion/SplitText';
import { BrandRule } from '@/components/ui/BrandRule';
import { Container } from '@/components/ui/Container';
import { Icon, type IconKey } from '@/components/ui/Icon';
import { TodoValue } from '@/components/ui/TodoValue';
import {
  company,
  instagramUrl,
  isTodo,
  mapLinks,
  phoneHref,
  showValue,
  telegramUrl,
} from '@/content/company';
import { services } from '@/content/services';
import type { LeadServiceId } from '@/lib/lead-schema';
import { MapEmbed } from './MapEmbed';

function Row({
  icon,
  label,
  children,
}: {
  icon: IconKey;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <li className="flex gap-4">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-teal-300/40 bg-teal-300/[0.08] text-teal-300">
        <Icon name={icon} size={20} />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-semibold tracking-[0.2em] text-slate-300 uppercase">{label}</p>
        <div className="text-ivory mt-1 break-words">{children}</div>
      </div>
    </li>
  );
}

/**
 * Lead form (id="request") + contacts card + map. Used on Home, every service page
 * (with the service preselected) and the Contact page.
 */
export async function ContactBlock({
  locale,
  defaultService,
  formHeadingAs = 'h2',
}: {
  locale: Locale;
  defaultService?: LeadServiceId;
  formHeadingAs?: 'h1' | 'h2';
}) {
  const tf = await getTranslations({ locale, namespace: 'form' });
  const tc = await getTranslations({ locale, namespace: 'contact' });
  const ts = await getTranslations({ locale, namespace: 'services' });

  const options = [
    ...services.map((s) => ({ id: s.id as LeadServiceId, label: ts(`items.${s.id}.label`) })),
    { id: 'other' as LeadServiceId, label: tf('serviceOther') },
  ];
  const phone = isTodo(company.phone)
    ? null
    : { display: company.phone, href: phoneHref(company.phone) };
  const street = company.street[locale];
  const hours = company.hours[locale];

  return (
    <section
      id="request"
      aria-labelledby="request-title"
      className="relative scroll-mt-20 py-20 lg:py-28"
    >
      <Container>
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Form card */}
          <div className="frame-double bg-navy-800/90 relative rounded-[24px] p-6 shadow-[var(--shadow-dark)] backdrop-blur-sm sm:p-8 lg:col-span-7 lg:p-12">
            <p className="text-eyebrow text-teal-300">{tc('eyebrow')}</p>
            <BrandRule className="mt-4" />
            <SplitText
              as={formHeadingAs}
              id="request-title"
              text={tf('title')}
              immediate={formHeadingAs === 'h1'}
              className="text-h2 mt-6 text-balance"
            />
            <Reveal as="p" now={formHeadingAs === 'h1'} className="mt-4 text-slate-300">
              {tf('subtitle')}
            </Reveal>
            <div className="mt-10">
              <LazyLeadForm services={options} defaultService={defaultService} phone={phone} />
            </div>
          </div>

          {/* Contacts + map */}
          <div className="flex flex-col gap-6 lg:col-span-5">
            <Reveal className="bg-navy-700/80 rounded-[24px] border border-teal-300/25 p-6 sm:p-8 lg:p-10">
              <h2 className="text-h3">{tc('title')}</h2>
              <ul className="mt-8 space-y-6">
                <Row icon="MapPin" label={tc('addressLabel')}>
                  {tc('city')}
                  {isTodo(street) ? <TodoValue label="address" prefix=", " /> : `, ${street}`}
                </Row>
                {showValue(company.phone) ? (
                  <Row icon="Phone" label={tc('phoneLabel')}>
                    {phone ? (
                      <a href={phone.href} className="nums prose-link text-lg font-semibold">
                        {phone.display}
                      </a>
                    ) : (
                      <TodoValue label="phone" />
                    )}
                  </Row>
                ) : null}
                {showValue(hours) ? (
                  <Row icon="Clock" label={tc('hoursLabel')}>
                    {isTodo(hours) ? <TodoValue label="hours" /> : hours}
                  </Row>
                ) : null}
                <Row icon="Instagram" label={tc('instagramLabel')}>
                  {isTodo(company.instagram) ? (
                    <>
                      {tc('instagram')} <TodoValue label="instagram handle" />
                    </>
                  ) : (
                    <a
                      href={instagramUrl(company.instagram)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="prose-link"
                    >
                      @{company.instagram.replace(/^@/, '')}
                    </a>
                  )}
                </Row>
                {company.telegram && showValue(company.telegram) ? (
                  <Row icon="Send" label={tc('telegramLabel')}>
                    {isTodo(company.telegram) ? (
                      <TodoValue label="telegram" />
                    ) : (
                      <a
                        href={telegramUrl(company.telegram)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="prose-link"
                      >
                        @{company.telegram.replace(/^@/, '')}
                      </a>
                    )}
                  </Row>
                ) : null}
              </ul>
            </Reveal>

            <Reveal className="relative min-h-[320px] flex-1 overflow-hidden rounded-[24px] border border-teal-300/25">
              <MapEmbed src={mapLinks.yandexEmbed} title={tc('mapTitle')} />
              <a
                href={mapLinks.google}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary !bg-navy-900/80 absolute bottom-4 left-4 z-10 !min-h-11 !px-5 !py-2.5 text-sm backdrop-blur-md"
              >
                <Icon name="MapPin" size={16} />
                <span>{tc('map')}</span>
              </a>
            </Reveal>
          </div>
        </div>
      </Container>
    </section>
  );
}

import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';
import { ContactBlock } from '@/components/sections/ContactBlock';
import { Faq } from '@/components/sections/Faq';
import { jsonLdString, localBusinessJsonLd, pageMetadata } from '@/lib/seo';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({
    locale,
    page: { kind: 'static', href: '/aloqa' },
    title: t('contact.title'),
    description: t('contact.description'),
  });
}

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'meta' });
  const tc = await getTranslations({ locale, namespace: 'contact' });
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdString(localBusinessJsonLd(locale, t('contact.description'), tc('city'))),
        }}
      />
      <div className="pt-16 lg:pt-20">
        <ContactBlock locale={locale} formHeadingAs="h1" />
      </div>
      <Faq locale={locale} />
    </>
  );
}

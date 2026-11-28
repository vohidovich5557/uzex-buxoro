import { ImageResponse } from 'next/og';
import { getTranslations } from 'next-intl/server';
import { routing, type Locale } from '@/i18n/routing';
import { loadGoogleFont, logoDataUrl } from '@/lib/og';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'UZEX Buxoro';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

/** 1200×630 per locale: navy background, logo, tagline, brand rule. */
export default async function OgImage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  const tagline = t('ogTagline');
  const title = 'UZEX Buxoro';
  const [logo, display, sans] = await Promise.all([
    logoDataUrl(),
    loadGoogleFont('Playfair Display', 700, title),
    loadGoogleFont('Montserrat', 600, tagline),
  ]);
  const fonts = [
    ...(display
      ? [{ name: 'Playfair', data: display, weight: 700 as const, style: 'normal' as const }]
      : []),
    ...(sans
      ? [{ name: 'Montserrat', data: sans, weight: 600 as const, style: 'normal' as const }]
      : []),
  ];

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        padding: '0 96px',
        gap: 72,
        background:
          'radial-gradient(ellipse 90% 70% at 40% 40%, #223C78 0%, #14213F 58%, #0B1530 100%)',
        border: '2px solid rgba(59,184,189,.5)',
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={logo} width={252} height={359} alt="" />
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div
          style={{
            fontFamily: 'Playfair',
            fontSize: 96,
            fontWeight: 700,
            color: '#F4EEDF',
            lineHeight: 1,
          }}
        >
          {title}
        </div>
        <div
          style={{
            display: 'flex',
            width: 240,
            height: 8,
            marginTop: 36,
            borderRadius: 4,
            overflow: 'hidden',
          }}
        >
          <div style={{ flex: 1, background: '#0E8C47' }} />
          <div style={{ flex: 1, background: '#24408E' }} />
          <div style={{ flex: 1, background: '#1C8F94' }} />
        </div>
        <div
          style={{
            fontFamily: 'Montserrat',
            fontSize: 38,
            fontWeight: 600,
            color: '#3BB8BD',
            marginTop: 36,
            maxWidth: 640,
          }}
        >
          {tagline}
        </div>
      </div>
    </div>,
    { ...size, fonts: fonts.length ? fonts : undefined },
  );
}

import type { Metadata, Viewport } from 'next';
import { Montserrat, Playfair_Display } from 'next/font/google';
import { notFound } from 'next/navigation';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { routing, type Locale } from '@/i18n/routing';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { MotionProvider } from '@/components/providers/MotionConfig';
import { StringsProvider } from '@/components/providers/Strings';
import { DeferredAnalytics } from '@/components/providers/DeferredAnalytics';
import { SmoothScroll } from '@/components/providers/SmoothScroll';
import { Curtain, curtainScript } from '@/components/motion/Curtain';
import { CustomCursor } from '@/components/motion/CustomCursor';
import { RevealObserver } from '@/components/motion/RevealObserver';
import { PatternDrift } from '@/components/motion/PatternDrift';
import { TransitionShell } from '@/components/motion/PageTransition';
import { siteUrl } from '@/lib/site';
import '@/styles/globals.css';

const playfair = Playfair_Display({
  subsets: ['latin', 'latin-ext', 'cyrillic'],
  weight: ['400', '600', '700'],
  style: ['normal', 'italic'],
  display: 'swap',
  variable: '--font-playfair',
});

const montserrat = Montserrat({
  subsets: ['latin', 'latin-ext', 'cyrillic'],
  weight: ['500', '600', '700'],
  display: 'swap',
  variable: '--font-montserrat',
});

export const viewport: Viewport = {
  themeColor: '#14213F',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: 'meta' });
  return {
    metadataBase: new URL(siteUrl),
    title: { default: t('home.title'), template: `%s — ${t('titleSuffix')}` },
    description: t('home.description'),
    applicationName: 'UZEX Buxoro',
    formatDetection: { telephone: false },
    robots: { index: true, follow: true },
  };
}

/** Client components only receive the namespaces they need (plain strings, see Strings.tsx). */
const CLIENT_NAMESPACES = ['nav', 'ui', 'form', 'contact'] as const;

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const all = await getMessages();
  const clientMessages = Object.fromEntries(CLIENT_NAMESPACES.map((ns) => [ns, all[ns]]));
  const tu = await getTranslations({ locale, namespace: 'ui' });

  return (
    <html
      lang={locale === 'uz' ? 'uz-Latn' : 'ru'}
      className={`${playfair.variable} ${montserrat.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: curtainScript }} />
      </head>
      <body>
        <NextIntlClientProvider locale={locale} messages={null}>
          <StringsProvider messages={clientMessages}>
            <MotionProvider>
              <SmoothScroll>
                <a
                  href="#main"
                  className="sr-only fixed top-3 left-3 z-[100] rounded-[6px] bg-green-600 px-4 py-3 font-semibold text-white focus:not-sr-only"
                >
                  {tu('skipToContent')}
                </a>
                <Curtain />
                <Header />
                <main
                  id="main"
                  tabIndex={-1}
                  className="main-lift bg-navy-900 relative outline-none"
                >
                  <PatternDrift />
                  <div className="relative">
                    <TransitionShell>{children}</TransitionShell>
                  </div>
                </main>
                <Footer locale={locale as Locale} />
                <CustomCursor />
                <RevealObserver />
              </SmoothScroll>
            </MotionProvider>
          </StringsProvider>
        </NextIntlClientProvider>
        <DeferredAnalytics />
      </body>
    </html>
  );
}

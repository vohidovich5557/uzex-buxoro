import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['uz', 'ru'],
  defaultLocale: 'uz',
  localePrefix: 'always',
  pathnames: {
    '/': '/',
    '/xizmatlar': { uz: '/xizmatlar', ru: '/uslugi' },
    '/xizmatlar/[slug]': { uz: '/xizmatlar/[slug]', ru: '/uslugi/[slug]' },
    '/biz-haqimizda': { uz: '/biz-haqimizda', ru: '/o-nas' },
    '/aloqa': { uz: '/aloqa', ru: '/kontakty' },
  },
});

export type Locale = (typeof routing.locales)[number];
export type AppPathname = keyof typeof routing.pathnames;

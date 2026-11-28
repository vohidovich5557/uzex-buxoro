import type { MetadataRoute } from 'next';
import { routing } from '@/i18n/routing';
import { services } from '@/content/services';
import { absoluteUrl, type PageRef } from '@/lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: Array<{ ref: PageRef; priority: number }> = [
    { ref: { kind: 'static', href: '/' }, priority: 1 },
    { ref: { kind: 'static', href: '/xizmatlar' }, priority: 0.9 },
    ...services.map((s) => ({ ref: { kind: 'service', id: s.id } as PageRef, priority: 0.8 })),
    { ref: { kind: 'static', href: '/biz-haqimizda' }, priority: 0.6 },
    { ref: { kind: 'static', href: '/aloqa' }, priority: 0.7 },
  ];
  const lastModified = new Date();

  return pages.flatMap(({ ref, priority }) =>
    routing.locales.map((locale) => ({
      url: absoluteUrl(locale, ref),
      lastModified,
      changeFrequency: 'monthly' as const,
      priority,
      alternates: {
        languages: {
          'uz-Latn': absoluteUrl('uz', ref),
          ru: absoluteUrl('ru', ref),
          'x-default': absoluteUrl('uz', ref),
        },
      },
    })),
  );
}

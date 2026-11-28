import type { Href } from '@/lib/seo';

export type NavKey = 'services' | 'about' | 'office' | 'faq' | 'contact';

/** Header/footer navigation. Section anchors (office, faq) live on the home page. */
export const navItems: Array<{ key: NavKey; href: Href; hash?: string; match?: string[] }> = [
  { key: 'services', href: '/xizmatlar', match: ['/xizmatlar', '/xizmatlar/[slug]'] },
  { key: 'about', href: '/biz-haqimizda', match: ['/biz-haqimizda'] },
  { key: 'office', href: '/', hash: 'office' },
  { key: 'faq', href: '/', hash: 'faq' },
  { key: 'contact', href: '/aloqa', match: ['/aloqa'] },
];

/** Pages that contain the lead form (#request). */
export const pagesWithForm = ['/', '/xizmatlar/[slug]', '/aloqa'];

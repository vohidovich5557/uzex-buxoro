import type { Locale } from '@/i18n/routing';

export type ServiceId = 'sell' | 'buy' | 'plate' | 'auction' | 'state';
export type IconName = 'TrendingUp' | 'PackageCheck' | 'RectangleHorizontal' | 'Gavel' | 'Landmark';

export interface ServiceDef {
  id: ServiceId;
  icon: IconName;
  slug: Record<Locale, string>;
  related: ServiceId[];
}

/** Single source of truth for service ids, slugs, icons and order. Texts live in messages/*.json. */
export const services = [
  {
    id: 'sell',
    icon: 'TrendingUp',
    slug: { uz: 'birjaga-tovar-qoyish', ru: 'prodazha-na-birzhe' },
    related: ['buy', 'auction'],
  },
  {
    id: 'buy',
    icon: 'PackageCheck',
    slug: { uz: 'birjadan-tovar-olish', ru: 'pokupka-na-birzhe' },
    related: ['sell', 'state'],
  },
  {
    id: 'plate',
    icon: 'RectangleHorizontal',
    slug: { uz: 'avtoraqam', ru: 'avtonomera' },
    related: ['auction', 'state'],
  },
  {
    id: 'auction',
    icon: 'Gavel',
    slug: { uz: 'auksionda-qatnashish', ru: 'uchastie-v-auktsionah' },
    related: ['state', 'sell'],
  },
  {
    id: 'state',
    icon: 'Landmark',
    slug: { uz: 'davlat-auksionlari', ru: 'gosudarstvennye-auktsiony' },
    related: ['auction', 'buy'],
  },
] as const satisfies readonly ServiceDef[];

export const serviceIds = services.map((s) => s.id);

export function getServiceBySlug(locale: Locale, slug: string) {
  return services.find((s) => s.slug[locale] === slug);
}

export function getService(id: ServiceId) {
  return services.find((s) => s.id === id)!;
}

export function serviceNumber(id: ServiceId) {
  return String(services.findIndex((s) => s.id === id) + 1).padStart(2, '0');
}

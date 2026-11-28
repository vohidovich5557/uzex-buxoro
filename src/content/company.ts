/**
 * Company contact data. Every value marked 'TODO(company)' must be supplied by UZEX Buxoro
 * before launch — scripts/check-todos.ts fails production builds while any remain.
 * Never replace a TODO with an invented value.
 */
export const TODO = 'TODO(company)' as const;
export type MaybeTodo = string;

export const isTodo = (v: string | null | undefined): boolean => !v || v.includes(TODO);
/** Rows whose value is still TODO are shown (as a badge) only in development. */
export const showValue = (v: string | null | undefined): boolean =>
  !isTodo(v) || process.env.NODE_ENV !== 'production';

export const company = {
  name: 'UZEX Buxoro',
  /** Display format, e.g. '+998 XX XXX XX XX' */
  phone: 'TODO(company)' as MaybeTodo,
  /** Street part of the address, per locale. The city is in messages (contact.city). */
  street: { uz: 'TODO(company)' as MaybeTodo, ru: 'TODO(company)' as MaybeTodo },
  /** Working hours, per locale, e.g. 'Du–Sha 09:00–18:00' */
  hours: { uz: 'TODO(company)' as MaybeTodo, ru: 'TODO(company)' as MaybeTodo },
  /** schema.org openingHours, e.g. 'Mo-Sa 09:00-18:00' */
  openingHoursSchema: 'TODO(company)' as MaybeTodo,
  /** Instagram handle without @, e.g. 'uzex_buxoro' */
  instagram: 'TODO(company)' as MaybeTodo,
  /** Telegram username without @ (optional — leave '' if none) */
  telegram: 'TODO(company)' as MaybeTodo,
  /** Map pin from the company's Google Maps link — confirm exact pin */
  geo: { lat: 39.7647, lng: 64.4337 },
} as const;

export const phoneHref = (phone: string) => `tel:+${phone.replace(/\D/g, '')}`;
export const instagramUrl = (handle: string) => `https://instagram.com/${handle.replace(/^@/, '')}`;
export const telegramUrl = (handle: string) => `https://t.me/${handle.replace(/^@/, '')}`;

export const mapLinks = {
  yandexEmbed: `https://yandex.uz/map-widget/v1/?ll=${company.geo.lng}%2C${company.geo.lat}&z=16&pt=${company.geo.lng}%2C${company.geo.lat}%2Cpm2gnm`,
  google: `https://www.google.com/maps/search/?api=1&query=${company.geo.lat}%2C${company.geo.lng}`,
};

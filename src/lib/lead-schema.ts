import { z } from 'zod';

export const serviceIds = ['sell', 'buy', 'plate', 'auction', 'state', 'other'] as const;
export type LeadServiceId = (typeof serviceIds)[number];

/** Letters, spaces, apostrophes (ASCII ' and Uzbek ʻ ʼ) and hyphens. */
const NAME_RE = /^[\p{L}\s'ʻʼ‘’-]+$/u;

/** Shared by the form (client) and /api/lead (server). */
export const leadSchema = z.object({
  name: z.string().trim().min(2).max(60).regex(NAME_RE),
  phone: z
    .string()
    .transform((v) => v.replace(/\D/g, ''))
    .pipe(z.string().regex(/^998\d{9}$/)),
  service: z.enum(serviceIds),
  contactMethod: z.enum(['call', 'telegram']).default('call'),
  message: z.string().trim().max(500).optional().default(''),
  consent: z.literal(true),
  locale: z.enum(['uz', 'ru']),
  page: z.string().max(200),
  website: z.string().max(0).optional().default(''), // honeypot
  startedAt: z.number(),
});

export type Lead = z.output<typeof leadSchema>;
export type LeadInput = z.input<typeof leadSchema>;

/** The fields the visitor fills in (hidden fields are added on submit). */
export const leadFormSchema = leadSchema.pick({
  name: true,
  phone: true,
  service: true,
  contactMethod: true,
  message: true,
  consent: true,
});

export type LeadFormValues = z.input<typeof leadFormSchema>;

export type LeadErrorKey = 'name' | 'phone' | 'service' | 'consent' | 'message';

export function errorKeyFor(field: string): LeadErrorKey {
  if (field === 'phone' || field === 'service' || field === 'consent' || field === 'message')
    return field;
  return 'name';
}

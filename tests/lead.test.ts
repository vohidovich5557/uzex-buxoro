import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import { leadSchema } from '@/lib/lead-schema';
import { escapeHtml, formatLeadMessage } from '@/lib/telegram';
import { formatUzPhone } from '@/lib/phone';

const valid = {
  name: 'Gʻulom Oʻktamov',
  phone: '+998 90 123 45 67',
  service: 'plate',
  contactMethod: 'telegram',
  message: '',
  consent: true,
  locale: 'uz',
  page: '/uz',
  website: '',
  startedAt: Date.now() - 10_000,
};

describe('leadSchema', () => {
  it('accepts a valid lead and normalises the phone', () => {
    const r = leadSchema.safeParse(valid);
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.phone).toBe('998901234567');
  });

  it.each(['+998 90 123 45', '+7 900 123 45 67', '998 90 123 45 678', ''])(
    'rejects phone %s',
    (phone) => {
      expect(leadSchema.safeParse({ ...valid, phone }).success).toBe(false);
    },
  );

  it('accepts Russian names', () => {
    expect(leadSchema.safeParse({ ...valid, name: 'Анна-Мария' }).success).toBe(true);
  });

  it('rejects names with digits or too short', () => {
    expect(leadSchema.safeParse({ ...valid, name: 'A' }).success).toBe(false);
    expect(leadSchema.safeParse({ ...valid, name: 'Bot 3000' }).success).toBe(false);
  });

  it('requires consent', () => {
    expect(leadSchema.safeParse({ ...valid, consent: false }).success).toBe(false);
  });

  it('rejects a filled honeypot', () => {
    expect(leadSchema.safeParse({ ...valid, website: 'http://spam' }).success).toBe(false);
  });

  it('rejects unknown services and messages over 500 chars', () => {
    expect(leadSchema.safeParse({ ...valid, service: 'crypto' }).success).toBe(false);
    expect(leadSchema.safeParse({ ...valid, message: 'x'.repeat(501) }).success).toBe(false);
  });
});

describe('telegram message', () => {
  it('escapes HTML in user values', () => {
    expect(escapeHtml('<b>&</b>')).toBe('&lt;b&gt;&amp;&lt;/b&gt;');
  });

  it('formats the staff message in Uzbek', () => {
    const lead = leadSchema.parse({ ...valid, locale: 'ru', message: 'Нужен номер <80 A 777 AA>' });
    const text = formatLeadMessage(lead, new Date('2026-11-28T07:05:00Z'));
    expect(text).toContain('🆕 <b>Yangi ariza — UZEX Buxoro sayti</b>');
    expect(text).toContain('📞 <b>Telefon:</b> +998 90 123 45 67');
    expect(text).toContain('🛠 <b>Xizmat:</b> Avtoraqam');
    expect(text).toContain('💬 <b>Bogʻlanish:</b> Telegram');
    expect(text).toContain('&lt;80 A 777 AA&gt;');
    expect(text).toContain('🌐 Til: RU · Sahifa: /uz');
    expect(text).toContain('🕒 28.11.2026 12:05'); // Asia/Tashkent = UTC+5
  });

  it('shows a dash for an empty comment', () => {
    const text = formatLeadMessage(leadSchema.parse(valid));
    expect(text).toContain('📝 <b>Izoh:</b> —');
  });
});

describe('phone mask', () => {
  it('formats progressively', () => {
    expect(formatUzPhone('90')).toBe('+998 90');
    expect(formatUzPhone('901234567')).toBe('+998 90 123 45 67');
    expect(formatUzPhone('+998901234567999')).toBe('+998 90 123 45 67');
  });
});

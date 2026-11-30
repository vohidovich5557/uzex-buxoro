import 'server-only';
import uz from '../../messages/uz.json';
import type { Lead } from './lead-schema';
import { prettyUzPhone } from './phone';
import { siteUrl } from './site';

export function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function serviceLabelUz(id: Lead['service']): string {
  if (id === 'other') return uz.form.serviceOther;
  return uz.services.items[id].label;
}

/** Searchable hashtags in the chat (Telegram hashtags: letters, digits, underscore only). */
const serviceTag: Record<Lead['service'], string> = {
  sell: 'sotish',
  buy: 'xarid',
  plate: 'avtoraqam',
  auction: 'auksion',
  state: 'davlat_auksioni',
  other: 'maslahat',
};

const languageLabel: Record<Lead['locale'], string> = {
  uz: '🇺🇿 Oʻzbekcha',
  ru: '🇷🇺 Ruscha',
};

export function formatDateTashkent(date: Date): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Tashkent',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const get = (t: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === t)?.value ?? '';
  return `${get('day')}.${get('month')}.${get('year')} · ${get('hour')}:${get('minute')}`;
}

const DIVIDER = '━━━━━━━━━━━━━━━━━━';

function pageLine(page: string): string {
  const path = escapeHtml(page);
  // Only public https URLs become links (Telegram rejects localhost links).
  if (siteUrl.startsWith('https://')) return `<a href="${escapeHtml(siteUrl + page)}">${path}</a>`;
  return `<code>${path}</code>`;
}

/** Staff message (Telegram HTML) — always in Uzbek, with the visitor's language shown. */
export function formatLeadMessage(
  lead: Lead,
  { now = new Date(), ref }: { now?: Date; ref?: string } = {},
): string {
  const method =
    lead.contactMethod === 'telegram'
      ? `✈️ ${uz.form.contactMethodTelegram} orqali yozish`
      : `📞 ${uz.form.contactMethodCall} qilish`;
  const comment = lead.message
    ? `<blockquote expandable>${escapeHtml(lead.message)}</blockquote>`
    : '<i>Izoh qoldirilmagan</i>';

  return [
    `🔔 <b>YANGI ARIZA</b>${ref ? `  ·  <code>#${escapeHtml(ref.toUpperCase())}</code>` : ''}`,
    '<i>UZEX Buxoro veb-sayti orqali</i>',
    DIVIDER,
    '',
    '👤 <b>Mijoz</b>',
    `<blockquote><b>${escapeHtml(lead.name)}</b>\n📱 ${prettyUzPhone(lead.phone)}</blockquote>`,
    '',
    '🛠 <b>Xizmat</b>',
    `<blockquote>${escapeHtml(serviceLabelUz(lead.service))}</blockquote>`,
    '',
    '💬 <b>Bogʻlanish usuli</b>',
    `<blockquote>${method}</blockquote>`,
    '',
    '📝 <b>Izoh</b>',
    comment,
    '',
    DIVIDER,
    `🌐 <b>Til:</b> ${languageLabel[lead.locale]}`,
    `📄 <b>Sahifa:</b> ${pageLine(lead.page)}`,
    `🕒 <b>Vaqt:</b> ${formatDateTashkent(now)}`,
    '',
    `#ariza #${serviceTag[lead.service]}`,
  ].join('\n');
}

/** Buttons under the message: open a Telegram chat with the client, copy the number. */
export function leadKeyboard(lead: Lead) {
  const plus = `+${lead.phone}`;
  return {
    inline_keyboard: [
      [
        { text: '✈️ Telegramda yozish', url: `https://t.me/${plus}` },
        { text: '📋 Raqamni nusxalash', copy_text: { text: plus } },
      ],
    ],
  };
}

export type SendResult = { ok: true } | { ok: false; error: string };

export async function sendLeadToTelegram(lead: Lead, ref?: string): Promise<SendResult> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return { ok: false, error: 'telegram_not_configured' };

  const text = formatLeadMessage(lead, { ref });

  // Test mode: TELEGRAM_BOT_TOKEN=test → succeed without network (local dev, Playwright)
  if (token === 'test') {
    console.info('[lead] test mode — message not sent to Telegram:\n' + text);
    return { ok: true };
  }

  const send = (withButtons: boolean) =>
    fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        parse_mode: 'HTML',
        text,
        link_preview_options: { is_disabled: true },
        ...(withButtons ? { reply_markup: leadKeyboard(lead) } : {}),
      }),
      signal: AbortSignal.timeout(8000),
    });

  try {
    let res = await send(true);
    // A rejected button (e.g. an older client/API quirk) must never lose the lead: retry plain.
    if (res.status === 400) {
      const body = (await res.json().catch(() => ({}))) as { description?: string };
      console.warn(`[lead] buttons rejected (${body.description ?? 'unknown'}), resending plain`);
      res = await send(false);
    }
    if (!res.ok) {
      const body = (await res.json().catch(() => ({}))) as { description?: string };
      return { ok: false, error: `telegram_${res.status}: ${body.description ?? 'unknown'}` };
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.name : 'fetch_failed' };
  }
}

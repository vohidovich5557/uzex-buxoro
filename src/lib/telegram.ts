import 'server-only';
import uz from '../../messages/uz.json';
import type { Lead } from './lead-schema';
import { prettyUzPhone } from './phone';

export function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function serviceLabelUz(id: Lead['service']): string {
  if (id === 'other') return uz.form.serviceOther;
  return uz.services.items[id].label;
}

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
  return `${get('day')}.${get('month')}.${get('year')} ${get('hour')}:${get('minute')}`;
}

/** Staff message — always in Uzbek, with the visitor's language shown. */
export function formatLeadMessage(lead: Lead, now = new Date()): string {
  const method =
    lead.contactMethod === 'telegram' ? uz.form.contactMethodTelegram : uz.form.contactMethodCall;
  const message = lead.message ? escapeHtml(lead.message) : '—';
  return [
    '🆕 <b>Yangi ariza — UZEX Buxoro sayti</b>',
    '',
    `👤 <b>Ism:</b> ${escapeHtml(lead.name)}`,
    `📞 <b>Telefon:</b> ${prettyUzPhone(lead.phone)}`,
    `🛠 <b>Xizmat:</b> ${escapeHtml(serviceLabelUz(lead.service))}`,
    `💬 <b>Bogʻlanish:</b> ${method}`,
    `📝 <b>Izoh:</b> ${message}`,
    '',
    `🌐 Til: ${lead.locale.toUpperCase()} · Sahifa: ${escapeHtml(lead.page)}`,
    `🕒 ${formatDateTashkent(now)}`,
  ].join('\n');
}

export type SendResult = { ok: true } | { ok: false; error: string };

export async function sendLeadToTelegram(lead: Lead): Promise<SendResult> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return { ok: false, error: 'telegram_not_configured' };

  const text = formatLeadMessage(lead);

  // Test mode: TELEGRAM_BOT_TOKEN=test → succeed without network (local dev, Playwright)
  if (token === 'test') {
    console.info('[lead] test mode — message not sent to Telegram:\n' + text);
    return { ok: true };
  }

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      // tel: links are rejected in inline keyboards, so the phone stays plain text
      // (Telegram makes it tappable automatically).
      body: JSON.stringify({
        chat_id: chatId,
        parse_mode: 'HTML',
        text,
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      const body = (await res.json().catch(() => ({}))) as { description?: string };
      return { ok: false, error: `telegram_${res.status}: ${body.description ?? 'unknown'}` };
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.name : 'fetch_failed' };
  }
}

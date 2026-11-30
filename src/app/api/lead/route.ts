import { NextResponse, type NextRequest } from 'next/server';
import { leadSchema } from '@/lib/lead-schema';
import { rateLimit } from '@/lib/rate-limit';
import { sendLeadToTelegram } from '@/lib/telegram';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_BODY = 10 * 1024;
const MIN_FILL_MS = 3000;

function json(status: number, body: { ok: boolean; error?: string }) {
  return NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

function clientIp(req: NextRequest) {
  return (
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    'unknown'
  );
}

function originAllowed(req: NextRequest) {
  const origin = req.headers.get('origin');
  if (!origin) return false;
  let host: string;
  try {
    host = new URL(origin).host;
  } catch {
    return false;
  }
  const allowed = new Set<string>();
  const site = process.env.NEXT_PUBLIC_SITE_URL;
  if (site && !site.includes('TODO')) {
    try {
      const u = new URL(site);
      allowed.add(u.host);
      allowed.add(u.host.startsWith('www.') ? u.host.slice(4) : `www.${u.host}`);
    } catch {}
  }
  // The request's own host (covers Vercel preview URLs and same-origin posts)
  const selfHost = req.headers.get('x-forwarded-host') || req.headers.get('host');
  if (selfHost) allowed.add(selfHost);
  if (process.env.NODE_ENV !== 'production') {
    allowed.add('localhost:3000');
    allowed.add('127.0.0.1:3000');
  }
  return allowed.has(host);
}

export async function POST(req: NextRequest) {
  const requestId = crypto.randomUUID().slice(0, 8);

  if (!(req.headers.get('content-type') ?? '').includes('application/json')) {
    return json(415, { ok: false, error: 'content_type' });
  }
  if (!originAllowed(req)) return json(403, { ok: false, error: 'origin' });

  const length = Number(req.headers.get('content-length') ?? 0);
  if (length > MAX_BODY) return json(413, { ok: false, error: 'too_large' });

  let raw: string;
  try {
    raw = await req.text();
  } catch {
    return json(400, { ok: false, error: 'body' });
  }
  if (raw.length > MAX_BODY) return json(413, { ok: false, error: 'too_large' });

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return json(400, { ok: false, error: 'json' });
  }

  // Anti-spam: honeypot filled or submitted too fast → pretend success, drop silently.
  if (body && typeof body === 'object') {
    const b = body as { website?: unknown; startedAt?: unknown };
    const honeypot = typeof b.website === 'string' && b.website.length > 0;
    const tooFast = typeof b.startedAt === 'number' && Date.now() - b.startedAt < MIN_FILL_MS;
    if (honeypot || tooFast) {
      console.info(`[lead ${requestId}] dropped (spam check)`);
      return json(200, { ok: true });
    }
  }

  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) return json(400, { ok: false, error: 'validation' });

  if (!(await rateLimit(clientIp(req)))) return json(429, { ok: false, error: 'rate_limited' });

  const result = await sendLeadToTelegram(parsed.data, requestId);
  if (!result.ok) {
    // No PII in logs — only the request id and the error code.
    console.error(`[lead ${requestId}] delivery failed: ${result.error}`);
    return json(502, { ok: false, error: 'delivery' });
  }
  return json(200, { ok: true });
}

export function GET() {
  return json(405, { ok: false, error: 'method' });
}

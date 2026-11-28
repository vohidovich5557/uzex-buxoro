import 'server-only';

const WINDOW_SECONDS = 10 * 60;
const MAX_REQUESTS = 5;

const memory = new Map<string, { count: number; resetAt: number }>();

/** Upstash Redis REST (no SDK). Returns the hit count, or null when not configured/unreachable. */
async function upstashHit(key: string): Promise<number | null> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  try {
    const res = await fetch(`${url.replace(/\/$/, '')}/pipeline`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: JSON.stringify([
        ['INCR', key],
        ['EXPIRE', key, String(WINDOW_SECONDS), 'NX'],
      ]),
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as Array<{ result: number }>;
    return typeof data[0]?.result === 'number' ? data[0].result : null;
  } catch {
    return null;
  }
}

function memoryHit(key: string): number {
  const now = Date.now();
  if (memory.size > 5000) {
    for (const [k, v] of memory) if (v.resetAt < now) memory.delete(k);
  }
  const entry = memory.get(key);
  if (!entry || entry.resetAt < now) {
    memory.set(key, { count: 1, resetAt: now + WINDOW_SECONDS * 1000 });
    return 1;
  }
  entry.count += 1;
  return entry.count;
}

/** true when allowed — max 5 requests per IP per 10 minutes. */
export async function rateLimit(ip: string): Promise<boolean> {
  const key = `uzex-lead:${ip}`;
  const count = (await upstashHit(key)) ?? memoryHit(key);
  return count <= MAX_REQUESTS;
}

import 'server-only';
import fs from 'node:fs/promises';
import path from 'node:path';

export async function logoDataUrl() {
  const buf = await fs.readFile(path.join(process.cwd(), 'public', 'brand', 'logo.png'));
  return `data:image/png;base64,${buf.toString('base64')}`;
}

/**
 * Loads a Google font (TTF) for next/og so Cyrillic and Uzbek ʻ render correctly.
 * Returns null when offline — ImageResponse then falls back to its built-in font.
 */
export async function loadGoogleFont(
  family: string,
  weight: number,
  text: string,
): Promise<ArrayBuffer | null> {
  try {
    const url = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@${weight}&text=${encodeURIComponent(text)}`;
    const css = await (await fetch(url, { signal: AbortSignal.timeout(5000) })).text();
    const src = /src: url\((.+?)\) format\('(?:opentype|truetype)'\)/.exec(css)?.[1];
    if (!src) return null;
    const res = await fetch(src, { signal: AbortSignal.timeout(5000) });
    return res.ok ? await res.arrayBuffer() : null;
  } catch {
    return null;
  }
}

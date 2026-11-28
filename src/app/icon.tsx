import { ImageResponse } from 'next/og';
import { logoDataUrl } from '@/lib/og';

export const contentType = 'image/png';

const sizes = [32, 192, 512] as const;

export function generateImageMetadata() {
  return sizes.map((s) => ({ id: String(s), size: { width: s, height: s }, contentType }));
}

/** Favicons from the logo on the navy background (32, 192, 512). */
export default async function Icon({ id }: { id: Promise<string> | string }) {
  const s = Number(await id);
  const logo = await logoDataUrl();
  const h = Math.round(s * 0.86);
  const w = Math.round((h * 504) / 718);
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#14213F',
        borderRadius: s >= 192 ? s * 0.18 : 6,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={logo} width={w} height={h} alt="" />
    </div>,
    { width: s, height: s },
  );
}

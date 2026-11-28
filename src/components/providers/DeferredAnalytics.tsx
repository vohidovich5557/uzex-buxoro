'use client';

import dynamic from 'next/dynamic';

/** Vercel Analytics + Speed Insights, loaded after hydration (kept out of first-load JS). */
const Analytics = dynamic(() => import('@vercel/analytics/next').then((m) => m.Analytics), {
  ssr: false,
});
const SpeedInsights = dynamic(
  () => import('@vercel/speed-insights/next').then((m) => m.SpeedInsights),
  {
    ssr: false,
  },
);

/** Only on Vercel deployments (the scripts are served by Vercel). */
const onVercel = Boolean(process.env.NEXT_PUBLIC_VERCEL_ENV);

export function DeferredAnalytics() {
  if (!onVercel) return null;
  return (
    <>
      <Analytics />
      <SpeedInsights />
    </>
  );
}

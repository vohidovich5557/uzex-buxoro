/**
 * Public site URL used for canonical links, sitemap, OG images and JSON-LD.
 * Order: NEXT_PUBLIC_SITE_URL (real domain) → Vercel's production URL → this deployment's
 * Vercel URL → localhost. A value still containing "TODO" is ignored.
 */
function resolveSiteUrl() {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit && !explicit.includes('TODO')) return explicit;
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  if (vercel) return `https://${vercel}`;
  return 'http://localhost:3000';
}

export const siteUrl = resolveSiteUrl().replace(/\/$/, '');

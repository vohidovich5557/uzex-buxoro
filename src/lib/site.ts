const raw = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

/** Falls back to localhost while the domain is still TODO(company). */
export const siteUrl = (raw.includes('TODO') ? 'http://localhost:3000' : raw).replace(/\/$/, '');

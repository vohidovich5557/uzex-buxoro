import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

/** Locale routing: "/" → /uz (or /ru when the browser prefers Russian). */
export default createMiddleware(routing);

export const config = {
  // Everything except API routes, Next/Vercel internals, generated icons and files with an extension
  matcher: ['/((?!api|_next|_vercel|icon|apple-icon|.*\\..*).*)'],
};

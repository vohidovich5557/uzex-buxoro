'use client';

import NextError from 'next/error';

/** Fallback for requests outside any locale (middleware normally redirects these). */
export default function GlobalNotFound() {
  return (
    <html lang="uz-Latn">
      <body>
        <NextError statusCode={404} />
      </body>
    </html>
  );
}

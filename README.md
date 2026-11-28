# UZEX Buxoro — website

Marketing website for **UZEX Buxoro**, a private firm in Bukhara that provides services on the UZEX
commodity exchange and auction platforms. It is bilingual (Uzbek Latin by default, Russian as the
second language), heavily animated, and sends service requests straight to a Telegram group.

> UZEX Buxoro is **not** the official Uzbek Republican Commodity Exchange. Keep the "xususiy firma /
> частная компания" wording and the footer disclaimer.

## Stack

| | |
|---|---|
| Framework | Next.js 15 (App Router) · React 19 · TypeScript (strict) |
| Styling | Tailwind CSS 4 with brand tokens (`src/styles/globals.css`) |
| Motion | Motion (`motion/react`, lazy features) · Lenis smooth scroll · CSS scroll reveals |
| i18n | next-intl — `/uz/...` and `/ru/...` with translated slugs |
| Forms | react-hook-form + zod (one schema shared by browser and server) |
| Delivery | `/api/lead` → Telegram Bot API (token used on the server only) |
| Hosting | Vercel (+ Vercel Analytics / Speed Insights) |

## Getting started

Requirements: Node.js ≥ 20 and pnpm 9 (`npm i -g pnpm`).

```bash
pnpm install
cp .env.example .env.local      # then edit the values (see below)
pnpm dev                        # http://localhost:3000 → redirects to /uz
```

`pnpm dev` is the unoptimised development mode, so pages compile on first visit and feel slow.
To see real speed, run the production build locally:

```bash
pnpm build && pnpm start        # http://localhost:3000
```

## Environment variables

| Name | Where | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | all | Public URL (`https://uzexbuxoro.uz`): canonical URLs, sitemap, OG images, form origin check |
| `TELEGRAM_BOT_TOKEN` | **server only** | Token from @BotFather. Never prefix with `NEXT_PUBLIC_`. Set to `test` locally to log the message to the console instead of sending it |
| `TELEGRAM_CHAT_ID` | server only | Id of the group that receives requests (e.g. `-100…`) |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | optional | Durable rate limiting (5 requests / IP / 10 min). Without them an in-memory limiter is used |

### Telegram bot (one-time)

1. In Telegram open **@BotFather** → `/newbot` → name it "UZEX Buxoro Arizalar" → copy the token.
2. Create a group (e.g. "UZEX Buxoro — Arizalar"), add the staff, then add the bot.
3. Send any message in the group, open `https://api.telegram.org/bot<TOKEN>/getUpdates`, and copy `chat.id`.
4. Put both values in Vercel → Project → Settings → Environment Variables (Production + Preview).

## Company data still missing — `TODO(company)`

These values were not in the source documents and are **not invented**. Fill them in
`src/content/company.ts`:

- phone number · street address (uz/ru) · working hours (uz/ru + schema.org format)
- Instagram handle · Telegram username (set `telegram: ''` if there is none)
- confirm the map pin (`geo`, currently 39.7647, 64.4337)
- `NEXT_PUBLIC_SITE_URL` (the real domain)

While a value is missing, development shows an amber **TODO** badge in its place and production
builds simply hide that row (the address shows the city only). `scripts/check-todos.ts` runs before
every build and lists what is still missing. It only **warns** by default, so the site can go live
before the data arrives. To make deploys fail until everything is filled in, add the Vercel
environment variable `CHECK_TODOS=strict` (locally: `CHECK_TODOS=strict pnpm check:todos`).

If `NEXT_PUBLIC_SITE_URL` is not set, the site uses its Vercel production URL for canonical links,
the sitemap and OG images. Set it once the real domain is connected.

## Content

- Every text lives in `messages/uz.json` and `messages/ru.json`, taken from the content brief.
  Components contain no hard-coded copy.
- Uzbek uses ʻ (U+02BB) in oʻ/gʻ and ʼ (U+02BC). `pnpm check:messages` (also run before every
  build) checks key parity between languages, the apostrophes, and that the car-plate service is
  never called an auction.
- Services (ids, slugs per language, icons, order, related services): `src/content/services.ts`.

## Media

- Office photos: `public/media/office/` (served via `next/image` as AVIF/WebP).
- **Background videos:** drop the Higgsfield loops into `public/media/video/` using these names:
  `hero-desktop.mp4/.webm`, `hero-mobile.mp4/.webm`, `hero-desktop-poster.jpg`, and the same
  set for `about-*`. They are picked up automatically at build time. Until then the hero and
  About backgrounds use the still photos with a slow Ken Burns effect.
- Videos only load after the page `load` event, on fast connections (not Save-Data / 2G), and
  pause when off-screen. Reduced-motion users get the still poster.

## Scripts

| Command | What it does |
|---|---|
| `pnpm dev` | Development server |
| `pnpm build` | TODO + message checks, then production build |
| `pnpm start` | Serve the production build |
| `pnpm lint` / `pnpm typecheck` | ESLint / TypeScript |
| `pnpm test` | Unit tests (zod schema, Telegram message format, phone mask) |
| `pnpm test:e2e` | Playwright smoke tests (pages, form in both languages, preselect, locale switch, mobile menu) against `pnpm start` on port 3100 with Telegram mocked |
| `node scripts/audit-layout.mjs` | Checks every page at 360–1920 px for horizontal overflow, h1 count, alt texts and console errors (`BASE_URL=…`) |

To build next to a running `pnpm dev` without the two clashing, use a separate output folder:
`NEXT_DIST_DIR=.next-prod pnpm build && NEXT_DIST_DIR=.next-prod pnpm start -p 3100`.

## Deploying to Vercel

1. Import the GitHub repository in Vercel (framework: Next.js, install `pnpm install`, build `pnpm build`).
2. Add the environment variables above for **Production** and **Preview**.
3. Fill every `TODO(company)` value (missing ones are hidden on the live site until then).
4. Domains → add the domain, redirect `www` → apex. HTTPS is automatic.
5. Deploy, send one real test request, and confirm it arrives in the Telegram group.
6. Submit `https://<domain>/sitemap.xml` to Google Search Console and Yandex Webmaster.

## Project structure

```
messages/              uz.json, ru.json — every UI string
public/brand, media/   logo, office photos, (videos)
scripts/               check-todos, check-messages, audit-layout, shoot-sections
src/app/[locale]/      pages: home, xizmatlar (+[slug]), biz-haqimizda, aloqa, OG image
src/app/api/lead/      POST → validate → anti-spam → rate limit → Telegram
src/components/
  layout/              Header, MobileMenu, Footer, LocaleSwitch, ScrollProgress
  sections/            Hero, StatsBand, ServicesGrid, ProcessSteps, OfficeGallery, Faq, ContactBlock …
  motion/              Reveal, SplitText, Parallax, PinnedSteps, HorizontalGallery, Marquee, TiltCard …
  forms/               LeadForm (lazy-loaded), PhoneInput, FormSuccess
  ui/                  Button, Badge, BrandRule, Accordion, Icon, TodoValue …
src/content/           services, company (TODO values), media
src/lib/               lead-schema, telegram, rate-limit, seo, motion
tests/                 lead.test.ts (Vitest), smoke.spec.ts (Playwright)
```

import { defineConfig, devices } from '@playwright/test';

/**
 * Smoke tests run against a production build with Telegram mocked
 * (TELEGRAM_BOT_TOKEN=test → lib/telegram.ts succeeds without network).
 *
 *   pnpm build && pnpm test:e2e
 *
 * Uses the locally installed Google Chrome (`channel: 'chrome'`); run
 * `pnpm exec playwright install chromium` and remove `channel` to use the bundled browser.
 */
const PORT = Number(process.env.E2E_PORT || 3100);

export default defineConfig({
  testDir: './tests',
  testMatch: /.*\.spec\.ts/,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: `http://localhost:${PORT}`,
    channel: 'chrome',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel: 'chrome' } },
    { name: 'mobile', use: { ...devices['Pixel 7'], channel: 'chrome' } },
  ],
  webServer: {
    command: `pnpm exec next start -p ${PORT}`,
    url: `http://localhost:${PORT}/uz`,
    reuseExistingServer: true,
    timeout: 120_000,
    env: { TELEGRAM_BOT_TOKEN: 'test', TELEGRAM_CHAT_ID: 'test' },
  },
});

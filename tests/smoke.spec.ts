import { expect, test, type Page } from '@playwright/test';

test.beforeEach(async ({ context }) => {
  // Skip the first-load curtain
  await context.addInitScript(() => sessionStorage.setItem('uzex-curtain-seen', '1'));
});

const pages = [
  '/uz',
  '/ru',
  '/uz/xizmatlar',
  '/ru/uslugi',
  '/uz/xizmatlar/birjaga-tovar-qoyish',
  '/uz/xizmatlar/birjadan-tovar-olish',
  '/uz/xizmatlar/avtoraqam',
  '/uz/xizmatlar/auksionda-qatnashish',
  '/uz/xizmatlar/davlat-auksionlari',
  '/ru/uslugi/avtonomera',
  '/uz/biz-haqimizda',
  '/ru/o-nas',
  '/uz/aloqa',
  '/ru/kontakty',
];

for (const path of pages) {
  test(`loads ${path}`, async ({ page }) => {
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    // Footer disclaimer ("private firm, not the official exchange site") on every page
    await expect(page.locator('footer')).toContainText(path.startsWith('/ru') ? 'Не является официальным' : 'rasmiy sayti emas');
  });
}

test('root redirects to a locale', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/(uz|ru)$/);
});

async function fillAndSubmit(page: Page, name: string) {
  const form = page.locator('#request form');
  await form.waitFor();
  await form.getByLabel(/Ismingiz|Ваше имя/).fill(name);
  await form.getByLabel(/Telefon raqamingiz|Номер телефона/).click();
  await page.keyboard.type('901234567');
  const select = form.getByRole('combobox');
  if ((await select.textContent())?.match(/Tanlang|Выберите/)) {
    await select.click();
    await page.getByRole('option').first().click();
  }
  await form.locator('input[type=checkbox]').check({ force: true });
  await page.waitForTimeout(3200); // time-trap: humans take > 3 s
  await form.getByRole('button', { name: /Arizani yuborish|Отправить заявку/ }).click();
}

test('lead form shows validation errors (uz)', async ({ page }) => {
  await page.goto('/uz/aloqa');
  const form = page.locator('#request form');
  await form.waitFor();
  await form.getByRole('button', { name: 'Arizani yuborish' }).click();
  await expect(page.getByText('Ismingizni kiriting (kamida 2 ta harf)')).toBeVisible();
  await expect(page.getByText('Toʻgʻri telefon raqam kiriting: +998 XX XXX XX XX')).toBeVisible();
  await expect(page.getByText('Davom etish uchun rozilik bering')).toBeVisible();
});

test('lead form submits (uz)', async ({ page }) => {
  await page.goto('/uz/aloqa');
  await fillAndSubmit(page, 'Gʻulom');
  await expect(page.getByText('Arizangiz qabul qilindi!')).toBeVisible();
});

test('lead form submits (ru)', async ({ page }) => {
  await page.goto('/ru/kontakty');
  await fillAndSubmit(page, 'Анна');
  await expect(page.getByText('Заявка принята!')).toBeVisible();
});

test('service page preselects its service', async ({ page }) => {
  await page.goto('/uz/xizmatlar/avtoraqam#request');
  await expect(page.locator('#request form').getByRole('combobox')).toContainText(/Avtoraqam|Автономера/);
});

test('locale switch keeps the equivalent page', async ({ page, isMobile }) => {
  test.skip(isMobile, 'switch lives in the menu on small screens');
  await page.goto('/uz/xizmatlar/avtoraqam');
  await page.getByRole('link', { name: 'ru', exact: true }).first().click();
  await expect(page).toHaveURL(/\/ru\/uslugi\/avtonomera$/);
});

test('mobile menu opens and closes with Escape', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile only');
  await page.goto('/uz');
  await page.getByRole('button', { name: 'Menyuni ochish' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
});

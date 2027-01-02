import { expect, test, type Page } from '@playwright/test';

// Failing-if-broken: the radios, segments and fields come from @dawn-studio/components, work by keyboard on a
// 320px phone, follow the phone's light or dark setting, and follow a changed accent.
// Nothing leaves the machine: Puter, the providers and the quote API are answered here.

const LOOK = {
  light: { surface: 'rgb(255, 255, 255)', text: 'rgb(23, 23, 23)' },
  dark: { surface: 'rgb(10, 10, 10)', text: 'rgb(237, 237, 237)' },
};
const day = 86_400;
const candles = { c: [1, 2, 3], o: [1, 2, 3], h: [2, 3, 4], l: [1, 1, 2], v: [9, 9, 9], t: [1, 2, 3].map((n) => 1_767_000_000 + n * day), s: 'ok' };

async function open(page: Page, path = '/') {
  await page.route((url) => url.hostname !== 'localhost', (route) =>
    route.request().url().endsWith('/models')
      ? route.fulfill({ json: { data: [{ id: 'grok-4.7' }, { id: 'a-model-with-a-very-long-name-that-does-not-fit-a-small-phone' }] } })
      : route.abort());
  await page.route('**/api/finnhub/candles*', (route) => route.fulfill({ json: candles }));
  await page.goto(path);
}
const noSidewaysScroll = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`phone set to ${colorScheme}`, () => {
    test.use({ colorScheme });

    test('provider: arrow keys move the choice, and Tab leaves the group', async ({ page }) => {
      await open(page);
      const group = page.getByRole('radiogroup', { name: 'AI Provider' });
      await expect(group).toHaveClass(/dc-group/);
      const puter = group.getByRole('radio', { name: /puter/i });
      const gemini = group.getByRole('radio', { name: /gemini/i });
      await expect(puter).toBeChecked();
      await puter.focus();
      await page.keyboard.press('ArrowRight');
      await expect(gemini).toBeChecked();
      await expect(gemini).toBeFocused();
      await page.keyboard.press('ArrowLeft');
      await expect(puter).toBeChecked();
      await page.keyboard.press('Tab');
      await expect(page.getByLabel('Analysis Language')).toBeFocused();
      for (const radio of await group.getByRole('radio').all()) {
        const card = (await radio.locator('xpath=ancestor::label').boundingBox())!;
        expect(card.height).toBeGreaterThanOrEqual(44);
      }
      await noSidewaysScroll(page);
    });

    test('buy or sell: one choice, named, moved by arrow keys, and saved', async ({ page }) => {
      await open(page);
      await page.getByRole('button', { name: 'Add New Stock' }).click();
      const group = page.getByRole('radiogroup', { name: 'Transaction Type' });
      await expect(group).toHaveClass(/dc-segmented/);
      const buy = group.getByRole('radio', { name: 'Buy' });
      const sell = group.getByRole('radio', { name: 'Sell' });
      await expect(buy).toBeChecked();
      const paint = (radio: typeof buy) => radio.locator('xpath=..').evaluate((e) => getComputedStyle(e).backgroundColor);
      const bought = await paint(buy);
      await buy.focus();
      await page.keyboard.press('ArrowRight');
      await expect(sell).toBeChecked();
      await expect(sell).toBeFocused();
      expect(await paint(sell), 'sell is not painted as buy').not.toBe(bought);
      await page.getByLabel('Ticker Symbol').fill('tsla');
      await page.getByLabel('Quantity').fill('2');
      await page.getByLabel('Price per Share').fill('10');
      await noSidewaysScroll(page);
      await page.getByLabel('Price per Share').press('Enter');
      await expect(page.getByText('SELL', { exact: true })).toBeVisible();
    });

    test('fields wear the theme of the phone', async ({ page }) => {
      await open(page);
      await page.getByRole('button', { name: 'Add New Stock' }).click();
      await page.getByRole('radio', { name: /grok/i }).check();
      await page.getByLabel('Grok API Key').fill('k');
      await expect(page.getByText('2 models, listed live by Grok')).toBeVisible();
      for (const label of ['Ticker Symbol', 'Quantity', 'Price per Share', 'Grok API Key', 'Grok Model', 'Analysis Language', 'Additional Context (Optional)']) {
        const field = page.getByLabel(label, { exact: true });
        await expect(page.locator('.dc-field', { has: field }), label).toBeVisible();
        await expect(field, label).toHaveCSS('background-color', LOOK[colorScheme].surface);
        await expect(field, label).toHaveCSS('color', LOOK[colorScheme].text);
        await expect(field, label).toHaveCSS('color-scheme', colorScheme);
        expect((await field.boundingBox())!.height, label).toBeGreaterThanOrEqual(44);
      }
      await noSidewaysScroll(page);
    });

    test('a missing key is named on its field, which takes the focus', async ({ page }) => {
      await open(page);
      await page.getByRole('radio', { name: /gemini/i }).check();
      await page.getByRole('button', { name: 'Analyze Portfolio' }).click();
      const key = page.getByLabel('Gemini API Key');
      await expect(key).toBeFocused();
      await expect(key).toHaveAttribute('aria-invalid', 'true');
      await expect(key).toHaveAccessibleDescription(/Enter your Gemini API key.*Saved in this browser/);
      await expect(page.locator('.dc-error')).toBeVisible();
      await expect(page.getByRole('link', { name: 'Get a key' })).toBeVisible();
      await key.fill('k');
      await expect(key).toHaveAttribute('aria-invalid', 'false');
    });

    test('chart dates', async ({ page }) => {
      await open(page, '/stock/AAPL');
      for (const label of ['Start:', 'End:']) {
        const field = page.getByLabel(label);
        await expect(page.locator('.dc-field', { has: field })).toBeVisible();
        await expect(field).toHaveCSS('background-color', LOOK[colorScheme].surface);
      }
      await expect(page.getByLabel('End:')).toHaveAttribute('min', '2024-01-01');
      await noSidewaysScroll(page);
    });

    test('the chosen provider follows a changed accent', async ({ page }) => {
      await open(page);
      const chosen = page.getByRole('radio', { name: /puter/i });
      const card = chosen.locator('xpath=ancestor::label');
      await page.evaluate(() => document.documentElement.style.setProperty('--color-primary', 'rgb(0, 128, 0)'));
      await expect(chosen).toHaveCSS('accent-color', 'rgb(0, 128, 0)');
      await expect(card).toHaveCSS('border-top-color', 'rgb(0, 128, 0)');
    });
  });
}

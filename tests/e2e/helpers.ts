import { expect, test as base, type Locator, type Page } from '@playwright/test';

export { expect };

/**
 * Playwright's WebKit (27.2, on macOS 26) never delivers mouse clicks, even to a page with one button.
 * There, press Enter instead, once nothing covers the element.
 */
function clickWithKeyboard(page: Page): void {
  const proto = Object.getPrototypeOf(page.locator('body')) as Locator;
  proto.click = async function (this: Locator) {
    await expect(this).toBeVisible();
    await expect(this).toBeEnabled();
    await this.scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        this.evaluate((element) => {
          const { x, y, width, height } = element.getBoundingClientRect();
          const top = document.elementFromPoint(x + width / 2, y + height / 2);
          return !!top && (element.contains(top) || top.contains(element));
        }),
      )
      .toBe(true);
    await this.press('Enter');
  };
}

/** Vercel serves its analytics script only once the site is deployed there. */
export const test = base.extend({
  page: async ({ page, browserName }, use) => {
    if (browserName === 'webkit' && process.platform === 'darwin') clickWithKeyboard(page);
    await page.route('/_vercel/**', (route) =>
      route.fulfill({ contentType: 'text/javascript', body: '' }),
    );
    await use(page);
  },
});

export const PHONE = { width: 390, height: 844 };
export const LAPTOP = { width: 1440, height: 900 };

export const painting = (page: Page) => page.locator('[data-painting]');

/** Everything the page asks for that only a moving painting needs. */
export function watchEngine(page: Page): string[] {
  const asked: string[] = [];
  page.on('request', (request) => {
    if (/\.(wasm|cycz)/.test(request.url())) asked.push(request.url());
  });
  return asked;
}

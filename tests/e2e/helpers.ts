import { test as base, type Page } from '@playwright/test';

export { expect } from '@playwright/test';

/** Vercel serves its analytics script only once the site is deployed there. */
export const test = base.extend({
  page: async ({ page }, use) => {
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

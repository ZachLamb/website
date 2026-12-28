import { expect, test } from './helpers';

const message = { Name: 'Ada', Email: 'ada@example.com', Message: 'Hello there' };

test.beforeEach(async ({ page }) => {
  await page.route('/api/contact', (route) => route.abort()); // Never the real one.
  await page.goto('/en');
  for (const [label, value] of Object.entries(message)) await page.getByLabel(label).fill(value);
});

test('sends the message, says so, and offers another', async ({ page }) => {
  let sent: unknown;
  await page.route('/api/contact', async (route) => {
    sent = route.request().postDataJSON();
    await new Promise((resolve) => setTimeout(resolve, 300));
    await route.fulfill({ json: { success: true } });
  });
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.locator('form button')).toBeDisabled();
  await expect(page.getByText('Message sent')).toBeFocused();
  expect(sent).toEqual({ name: 'Ada', email: 'ada@example.com', message: 'Hello there' });
  await expect(page.locator('form')).toBeHidden();
  await page.locator('[data-sent] button').click();
  await expect(page.getByLabel('Name')).toBeFocused();
  await expect(page.getByLabel('Message')).toHaveValue('');
});

test("says it in the page's language after too many messages, and keeps what was typed", async ({
  page,
}) => {
  await page.route('/api/contact', (route) =>
    route.fulfill({ status: 429, json: { error: 'Too many attempts.' } }),
  );
  await page.goto('/de');
  for (const [name, value] of Object.entries(message)) {
    await page.locator(`form [name=${name.toLowerCase()}]`).fill(value);
  }
  await page.locator('form button').click();
  await expect(page.locator('form [role=status]')).toHaveText(
    'Zu viele Nachrichten. Bitte versuche es in 15 Minuten erneut.',
  );
  await expect(page.locator('form [name=message]')).toHaveValue('Hello there');
  await expect(page.locator('form button')).toBeEnabled();
});

test('takes a half-written message along to another language, once', async ({ page }) => {
  await page
    .locator('[popovertarget=languages]:visible, [popovertarget=menu]:visible')
    .press('Enter');
  await page.locator('[data-language=de]:visible').press('Enter');
  await expect(page).toHaveURL(/\/de/);
  await expect(page.locator('form [name=message]')).toHaveValue('Hello there');
  await expect(page.locator('form [name=email]')).toHaveValue('ada@example.com');
  expect(await page.evaluate(() => sessionStorage.length)).toBe(0);
});

test('asks for a whole email address before sending', async ({ page }) => {
  let sent = false;
  await page.route('/api/contact', (route) => {
    sent = true;
    return route.fulfill({ json: { success: true } });
  });
  await page.getByLabel('Email').fill('ada@example');
  await page.getByRole('button', { name: 'Send message' }).click();
  const email = page.getByLabel('Email');
  await expect(email).toBeFocused();
  expect(await email.evaluate((e: HTMLInputElement) => e.validationMessage)).toBe(
    'Add the whole address, like name@company.com.',
  );
  expect(sent).toBe(false);
  await page.getByLabel('Email').fill('ada@example.com');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByText('Message sent')).toBeFocused();
});

test('says which box is only spaces, before sending', async ({ page }) => {
  let sent = false;
  await page.route('/api/contact', (route) => {
    sent = true;
    return route.fulfill({ json: { success: true } });
  });
  const box = page.getByLabel('Message');
  await box.fill('   ');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(box).toBeFocused();
  expect(await box.evaluate((e: HTMLTextAreaElement) => e.validationMessage)).toBe(
    'Write something here first.',
  );
  expect(sent).toBe(false);
  await box.fill('Hello');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByText('Message sent')).toBeFocused();
});

test('says what to do when the connection drops', async ({ page }) => {
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByRole('button', { name: 'Send message' })).toBeFocused();
  const fallback = await page.locator('[data-contact]').getAttribute('data-failed');
  await expect(page.locator('form [role=status]')).toHaveText(fallback!);
  await expect(page.locator('form [role=status]')).toHaveAttribute('data-failed', '');
  await expect(page.getByLabel('Message')).toHaveValue('Hello there');
  await expect(page.getByRole('button', { name: 'Send message' })).toBeEnabled();
});

test.describe('without scripts', () => {
  test('the email link takes the form’s place', async ({ browser }) => {
    const page = await browser.newPage({ javaScriptEnabled: false });
    await page.goto('/en');
    await expect(page.locator('form')).toBeHidden();
    await expect(page.locator('#contact a[href^="mailto:"]')).toBeVisible();
    await page.close();
  });
});

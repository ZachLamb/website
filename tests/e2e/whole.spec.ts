import { expect, LAPTOP, painting, PHONE, test } from './helpers';

const see = { name: 'See the whole painting' } as const;
const back = { name: 'Show the words' } as const;

for (const [viewport, shape] of [
  [PHONE, 600 / 800],
  [{ width: 844, height: 390 }, 1100 / 616],
  [LAPTOP, 1100 / 616],
] as const) {
  test(`the painting can be seen whole at ${viewport.width} px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/en');
    const button = page.getByRole('banner').getByRole('button', see);
    await button.click();
    await expect(page.locator('h1')).toBeHidden();
    await expect(page.locator('footer')).toBeHidden();
    const box = (await painting(page).boundingBox())!;
    expect(box.width / box.height).toBeCloseTo(shape, 1); // Nothing is cropped.
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(viewport.width);
    const name = (await page.locator('.place:visible').first().boundingBox())!;
    // Under the painting, or beside it.
    expect(name.y >= box.y + box.height || name.x + name.width <= box.x).toBe(true);
    expect(name.y + name.height).toBeLessThanOrEqual(viewport.height);
    await page.getByRole('button', back).click();
    await expect(page.locator('h1')).toBeVisible();
  });
}

test('the words come back where they were, by Escape or a tap', async ({ page }) => {
  await page.goto('/en');
  const button = page.locator('[data-see-whole]');
  await button.scrollIntoViewIfNeeded();
  await button.click();
  await expect(button).toBeHidden();
  await expect(page.getByRole('button', back)).toBeFocused();
  const before = await page.evaluate(() => scrollY);
  await page.keyboard.press('Escape');
  await expect(button).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBe(before);
  await button.click();
  await painting(page).evaluate(() =>
    document
      .elementFromPoint(innerWidth / 2, innerHeight / 2)!
      .dispatchEvent(new MouseEvent('click', { bubbles: true })),
  );
  await expect(button).toBeVisible();
});

test('scrolling still goes from place to place with the words away', async ({ page }) => {
  await page.goto('/en');
  await page.getByRole('banner').getByRole('button', see).click();
  await page.locator('#proof').evaluate((e) => e.scrollIntoView({ behavior: 'instant' }));
  await expect(painting(page)).toHaveAttribute('data-place', 'columbine-lake');
  await expect(page.locator('.place:visible').first()).toContainText('Columbine Lake');
});

for (const height of [568, 659, 844]) {
  test(`a link leaves no place's name under the header at ${height} px`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height });
    await page.goto('/en');
    for (const id of ['experience', 'endorsements', 'projects']) {
      await page.locator(`#${id}`).evaluate((e) => e.scrollIntoView({ behavior: 'instant' }));
      const bottoms = await page
        .locator(`section:has(#${id}) .place`)
        .evaluateAll((all) => all.map((e) => e.getBoundingClientRect().bottom));
      expect(Math.max(...bottoms), id).toBeLessThanOrEqual(64);
    }
  });
}

import { expect, LAPTOP, painting, PHONE, test, watchEngine } from './helpers';

test.use({ viewport: LAPTOP });

const place = (name: string) => ({ name, exact: true }) as const;

test.describe('stays a still picture', () => {
  test.describe('without scripts', () => {
    test.use({ javaScriptEnabled: false });
    test('the picture is in the page', async ({ page }) => {
      await page.goto('/en');
      const still = painting(page).locator('img:visible');
      await expect(still).toHaveCount(1);
      await expect
        .poll(() => still.evaluate((img: HTMLImageElement) => img.naturalWidth))
        .toBe(1100);
    });
  });

  const reasons = {
    'less motion': () => {
      const real = window.matchMedia.bind(window);
      window.matchMedia = (query) => real(query.includes('reduced-motion') ? 'all' : query);
    },
    'data saver': () =>
      Object.defineProperty(navigator, 'connection', { value: { saveData: true } }),
    'no WebGPU': () => Object.defineProperty(navigator, 'gpu', { value: undefined }),
  };
  for (const [reason, setUp] of Object.entries(reasons)) {
    test(`with ${reason}, and downloads nothing for it`, async ({ page }) => {
      const asked = watchEngine(page);
      await page.addInitScript(setUp);
      await page.goto('/en');
      await page.waitForTimeout(800);
      expect(asked).toEqual([]);
      await expect(painting(page)).toHaveAttribute('data-state', 'still');
      await expect(page.locator('[data-pause]:visible')).toHaveCount(0);
      // Choosing a place and the night both still work.
      await page.getByRole('button', place('Fitz Roy')).click();
      await expect(painting(page).locator('[data-still=fitz-roy] img').first()).toBeVisible();
      await page.locator('#contact').scrollIntoViewIfNeeded();
      await expect(
        painting(page).locator('[data-still=fitz-roy][data-light=night] img'),
      ).toBeVisible();
    });
  }

  test('when the engine cannot load, without an error', async ({ page }) => {
    const errors: Error[] = [];
    page.on('pageerror', (error) => errors.push(error));
    await page.route('**/*.wasm', (route) => route.abort());
    const warned = page.waitForEvent('console', (m) => m.text().includes('stays still'));
    await page.goto('/en');
    await warned;
    await expect(painting(page)).toHaveAttribute('data-state', 'still');
    expect(errors).toEqual([]);
  });
});

test('stays still when less motion is asked for while it loads', async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route('**/*.cycz', async (route) => {
    await held;
    await route.continue();
  });
  const asked = page.waitForRequest('**/*.cycz');
  await page.goto('/en');
  await asked;
  await page.emulateMedia({ reducedMotion: 'reduce' });
  release();
  await page.waitForTimeout(3500);
  await expect(painting(page)).toHaveAttribute('data-state', 'still');
});

test.describe('moves', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      const mine = window as unknown as { submits: number; device?: GPUDeviceLike };
      type GPUDeviceLike = { destroy(): void };
      const { GPUAdapter, GPUQueue } = window as unknown as Record<
        string,
        { prototype: Record<string, (...args: unknown[]) => unknown> }
      >;
      mine.submits = 0;
      const submit = GPUQueue!.prototype.submit!;
      GPUQueue!.prototype.submit = function (...args) {
        mine.submits++;
        return submit.apply(this, args);
      };
      const requestDevice = GPUAdapter!.prototype.requestDevice!;
      GPUAdapter!.prototype.requestDevice = async function (...args) {
        return (mine.device = (await requestDevice.apply(this, args)) as GPUDeviceLike);
      };
    });
    await page.goto('/en');
    await expect(painting(page)).toHaveAttribute('data-state', 'moving', { timeout: 20_000 });
  });

  const submits = 'window.submits';

  test('until paused, and again when played', async ({ page }) => {
    await page.getByRole('button', place('Pause')).click();
    const play = page.getByRole('button', place('Play'));
    await expect(play).toBeVisible();
    await page.waitForTimeout(200);
    const before = await page.evaluate(submits);
    await page.waitForTimeout(400);
    expect(await page.evaluate(submits)).toBe(before);
    await play.click();
    await expect.poll(() => page.evaluate(submits)).toBeGreaterThan(before as number);
  });

  test('from place to place as the page scrolls, and back', async ({ page }) => {
    const walk = [
      ['about', 'columbine-lake'],
      ['experience', 'enchantments'],
      ['contact', 'fitz-roy'],
      ['experience', 'enchantments'],
      ['about', 'columbine-lake'],
    ];
    for (const [id, there] of walk) {
      await page.locator(`#${id}`).evaluate((e) => e.scrollIntoView({ behavior: 'instant' }));
      await expect(painting(page)).toHaveAttribute('data-place', there!);
    }
  });

  test('without fetching the stills it covers', async ({ page }) => {
    const stills: string[] = [];
    page.on('request', (request) => {
      if (/-(wide|upright)-(day|night)\./.test(request.url())) stills.push(request.url());
    });
    await page.locator('#contact').evaluate((e) => e.scrollIntoView({ behavior: 'instant' }));
    await expect(painting(page)).toHaveAttribute('data-place', 'fitz-roy');
    await page.waitForTimeout(500);
    // The small pictures on the buttons come from the same files, but are 320 wide.
    const covered = await page
      .locator('[data-still="fitz-roy"] img, [data-still="fitz-roy"] source')
      .evaluateAll((all) => all.map((e) => (e.getAttribute('src') ?? e.getAttribute('srcset'))!));
    expect(covered.length).toBeGreaterThan(0);
    expect(stills.filter((url) => covered.includes(new URL(url).pathname))).toEqual([]);
  });

  test('with the time of day, and can show only the colors that cycle', async ({ page }) => {
    await page.getByRole('button', place('Pause')).click();
    const clock = page.getByRole('slider', { name: 'Time of day' });
    await clock.scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    const noon = await page.screenshot();
    await clock.fill('22');
    await expect(clock).toHaveAttribute('aria-valuetext', '10:00 PM');
    await page.waitForTimeout(400);
    const night = await page.screenshot();
    expect(noon.equals(night)).toBe(false);
    const only = page.getByRole('button', { name: 'Show only the colors that move' });
    await only.click();
    await expect(only).toHaveAttribute('aria-pressed', 'true');
    const box = { clip: { x: 1100, y: 200, width: 300, height: 200 } }; // Beside the controls.
    await page.waitForTimeout(400);
    const gray = await page.screenshot(box);
    await only.click();
    await page.waitForTimeout(400);
    expect(gray.equals(await page.screenshot(box))).toBe(false);
  });

  test('to the last place chosen, when an earlier one arrives late', async ({ page }) => {
    let release = () => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    await page.route('**/enchantments/wide.cycz', async (route) => {
      await held;
      await route.continue();
    });
    await page.getByRole('button', place('Pause')).click();
    await page.getByRole('button', place('The Enchantments')).click();
    await page.getByRole('button', place('Fitz Roy')).click();
    await expect(painting(page)).toHaveAttribute('data-place', 'fitz-roy');
    await page.waitForTimeout(800);
    const beside = { clip: { x: 1000, y: 100, width: 400, height: 400 } }; // The painting without words.
    const fitzRoy = await page.screenshot(beside);
    const late = page.waitForResponse('**/enchantments/wide.cycz');
    release();
    await (await late).finished();
    await page.waitForTimeout(400);
    expect(fitzRoy.equals(await page.screenshot(beside))).toBe(true);
    await expect(painting(page)).toHaveAttribute('data-place', 'fitz-roy');
    await expect(page.getByRole('button', place('Fitz Roy'))).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(page.locator('.scene-projects [role=status]')).toContainText('Los Glaciares');
    await expect(page.locator('.scene-projects [role=status]')).not.toContainText('Cascade', {
      useInnerText: true,
    });
  });

  test('to the next place while paused, once its picture arrives', async ({ page }) => {
    let release = () => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    await page.route('**/fitz-roy/wide.cycz', async (route) => {
      await held;
      await route.continue();
    });
    const go = (id: string) =>
      page.locator(id).evaluate((e) => e.scrollIntoView({ behavior: 'instant' }));
    await go('#experience'); // Asks for the next place ahead of time.
    await expect(painting(page)).toHaveAttribute('data-place', 'enchantments');
    await page.getByRole('button', place('Pause')).click();
    await go('#contact');
    await page.waitForTimeout(500);
    await expect(painting(page)).toHaveAttribute('data-place', 'enchantments');
    release();
    await expect(painting(page)).toHaveAttribute('data-place', 'fitz-roy');
  });

  test('back to the still when the graphics chip drops its work', async ({ page }) => {
    await page.evaluate('window.device.destroy()');
    await expect(painting(page)).toHaveAttribute('data-state', 'still');
  });

  test('where it is when a picture fails to load, until another is chosen', async ({ page }) => {
    let asked = 0;
    await page.route('**/enchantments/wide.cycz', (route) => {
      asked++;
      return route.abort();
    });
    await page.getByRole('button', place('The Enchantments')).click();
    await page.waitForTimeout(1000);
    expect(asked).toBe(1);
    await expect(painting(page)).toHaveAttribute('data-place', 'columbine-lake');
    await page.getByRole('button', place('Fitz Roy')).click();
    await expect(painting(page)).toHaveAttribute('data-place', 'fitz-roy');
  });

  test('after a second try, when the first picture fails to load', async ({ page }) => {
    let asked = 0;
    await page.route('**/columbine-lake/*.cycz', (route) =>
      ++asked === 1 ? route.abort() : route.continue(),
    );
    await page.reload();
    await expect(painting(page)).toHaveAttribute('data-state', 'moving', { timeout: 20_000 });
    expect(asked).toBe(2);
  });

  test('to the upright picture on a narrow window, in the same place', async ({ page }) => {
    await page.getByRole('button', place('Fitz Roy')).click();
    await expect(painting(page)).toHaveAttribute('data-place', 'fitz-roy');
    const upright = page.waitForResponse('**/fitz-roy/upright.cycz');
    await page.setViewportSize(PHONE);
    await upright;
    await expect(painting(page)).toHaveAttribute('data-state', 'moving');
    await expect(painting(page)).toHaveAttribute('data-place', 'fitz-roy');
  });
});

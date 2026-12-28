import { expect, LAPTOP, painting, PHONE, test, watchEngine } from './helpers';

test.use({ viewport: LAPTOP });

const place = (name: string) => ({ name, exact: true }) as const;

test.describe('stays a still picture', () => {
  test.describe('without scripts', () => {
    test.use({ javaScriptEnabled: false });
    test('the picture is in the page', async ({ page }) => {
      await page.goto('/en');
      const still = painting(page).locator('[data-still] img:visible');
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

test.describe('the opening', () => {
  test('has a picture, its words and its buttons before anything else arrives', async ({
    page,
  }) => {
    await page.route(/\/_astro\/.*\.(avif|br|js)/, () => {}); // Never answered.
    await page.goto('/en', { waitUntil: 'commit' });
    const first = painting(page).locator('.first img');
    await expect
      .poll(() => first.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0);
    await expect(page.locator('.title-card .button')).toHaveCSS('opacity', '1');
    const running = await page
      .locator('.title-card > :not(.shade)')
      .evaluateAll((all) => all.flatMap((e) => e.getAnimations()).length);
    expect(running).toBe(0);
  });

  test('does not stir when the engine is late', async ({ page }) => {
    await page.route('**/*.scene.*.br', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 2500));
      await route.continue();
    });
    await page.goto('/en');
    await page.getByRole('button', place('Pause')).waitFor({ state: 'attached' });
    await expect(painting(page)).toHaveAttribute('data-state', 'moving', { timeout: 20_000 });
    await page.waitForTimeout(700); // Faded in. An entrance would still be under way.
    const clip = { x: 700, y: 200, width: 500, height: 400 };
    const soon = (await page.screenshot({ clip })).length;
    await page.waitForTimeout(1500);
    const later = (await page.screenshot({ clip })).length;
    // Big pixels and another crop compress very differently. Moving water hardly shows.
    expect(Math.abs(soon - later) / later).toBeLessThan(0.05);
  });

  test('gives the name to the header once its own has gone', async ({ page }) => {
    await page.goto('/en');
    const name = page.locator('header [data-name]');
    await expect(name).toBeHidden();
    await page.locator('#about').evaluate((e) => e.scrollIntoView({ behavior: 'instant' }));
    await expect(name).toBeVisible();
  });
});

test('names each place clear of the words', async ({ page }) => {
  for (const [width, height] of [
    [320, 640],
    [390, 659],
    [1024, 700],
    [1440, 900],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.goto('/de'); // Longer than English.
    const touching = await page.locator('.place').evaluateAll((all) =>
      all
        .filter((place) => {
          const a = place.getBoundingClientRect();
          const words = place.parentElement!.querySelector('.stage-words, .words')!;
          const b = words.getBoundingClientRect();
          return a.bottom > b.top || a.right > innerWidth;
        })
        .map((place) => place.textContent),
    );
    expect(touching, `${width} by ${height}`).toEqual([]);
  }
});

test('the menu on a phone pauses the painting and plays it again', async ({ page }) => {
  test.skip(!!process.env.CI, 'needs a graphics chip, to keep the painting moving');
  await page.setViewportSize(PHONE);
  await page.goto('/en');
  await expect(painting(page)).toHaveAttribute('data-state', 'moving', { timeout: 20_000 });
  await page.getByRole('button', place('Menu')).click();
  await page.getByRole('button', place('Pause')).click();
  await expect(page.locator('html')).not.toHaveAttribute('data-moving');
  await page.getByRole('button', place('Play')).click();
  await expect(page.locator('html')).toHaveAttribute('data-moving');
});

test('ends on a morning, not a night', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/en');
  await page.locator('#projects').evaluate((e) => e.scrollIntoView({ behavior: 'instant' }));
  await expect(painting(page)).toHaveAttribute('data-place', 'avalanche-lake');
  await expect(painting(page)).toHaveAttribute('data-light', 'day');
});

test('stays still when less motion is asked for while it loads', async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route('**/*.scene.*.br', async (route) => {
    await held;
    await route.continue();
  });
  const asked = page.waitForRequest('**/*.scene.*.br');
  await page.goto('/en');
  await asked;
  await page.emulateMedia({ reducedMotion: 'reduce' });
  release();
  await page.waitForTimeout(3500);
  await expect(painting(page)).toHaveAttribute('data-state', 'still');
});

test.describe('moves', () => {
  // Drawn in software, the painting falls back to its still partway through.
  test.skip(!!process.env.CI, 'needs a graphics chip');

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
      ['about', 'avalanche-lake'],
      ['proof', 'columbine-lake'],
      ['experience', 'enchantments'],
      ['contact', 'fitz-roy'],
      ['projects', 'avalanche-lake'],
      ['experience', 'enchantments'],
      ['about', 'avalanche-lake'],
    ];
    for (const [id, there] of walk) {
      await page.locator(`#${id}`).evaluate((e) => e.scrollIntoView({ behavior: 'instant' }));
      await expect(painting(page)).toHaveAttribute('data-place', there!);
      // Only the name of the place that is showing, wherever on the page it is.
      const named = page.locator('.place:visible');
      await expect(named.first()).toHaveAttribute('data-at', there!);
      await expect
        .poll(() => named.evaluateAll((all) => new Set(all.map((e) => e.dataset.at)).size))
        .toBe(1);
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
    await page.route('**/enchantments-wide.scene.*.br', async (route) => {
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
    const late = page.waitForResponse('**/enchantments-wide.scene.*.br');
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
    await page.route('**/fitz-roy-wide.scene.*.br', async (route) => {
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
    await page.route('**/enchantments-wide.scene.*.br', (route) => {
      asked++;
      return route.abort();
    });
    await page.getByRole('button', place('The Enchantments')).click();
    await page.waitForTimeout(1000);
    expect(asked).toBe(1);
    await expect(painting(page)).toHaveAttribute('data-place', 'avalanche-lake');
    await page.getByRole('button', place('Fitz Roy')).click();
    await expect(painting(page)).toHaveAttribute('data-place', 'fitz-roy');
  });

  test('after a second try, when the first picture fails to load', async ({ page }) => {
    let asked = 0;
    await page.route('**/avalanche-lake-*.scene.*.br', (route) =>
      ++asked === 1 ? route.abort() : route.continue(),
    );
    await page.reload();
    await expect(painting(page)).toHaveAttribute('data-state', 'moving', { timeout: 20_000 });
    expect(asked).toBe(2);
  });

  test('to the upright picture on a narrow window, in the same place', async ({ page }) => {
    await page.getByRole('button', place('Fitz Roy')).click();
    await expect(painting(page)).toHaveAttribute('data-place', 'fitz-roy');
    const upright = page.waitForResponse('**/fitz-roy-upright.scene.*.br');
    await page.setViewportSize(PHONE);
    await upright;
    await expect(painting(page)).toHaveAttribute('data-state', 'moving');
    await expect(painting(page)).toHaveAttribute('data-place', 'fitz-roy');
  });
});

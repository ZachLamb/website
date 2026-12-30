import { gzipSync } from 'node:zlib';
import type { Page } from '@playwright/test';
import { expect, hasMoved, LAPTOP, painting, PHONE, test } from './helpers';

const LOCALES = ['en', 'es', 'de', 'it', 'ja', 'zh'];
const SIZES = [
  { width: 320, height: 640 },
  PHONE,
  { width: 768, height: 1024 },
  LAPTOP,
  { width: 1920, height: 1080 },
];

for (const viewport of SIZES) {
  test.describe(`at ${viewport.width} px`, () => {
    test.use({ viewport, contextOptions: { reducedMotion: 'reduce' } });

    for (const locale of LOCALES) {
      test(`${locale} fits, and opens with the name, role and first step`, async ({ page }) => {
        await page.goto(`/${locale}`);
        // Less motion hides the painting's controls, but they have to fit too.
        await page
          .locator('[data-needs-engine]')
          .evaluateAll((all: HTMLElement[]) => all.forEach((e) => (e.hidden = false)));
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
          viewport.width,
        );
        for (const part of ['h1', '[data-words] p >> nth=0', '#top a[href="#contact"]']) {
          const box = (await page.locator(part).boundingBox())!;
          expect(box.y).toBeGreaterThanOrEqual(64);
          expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
        }
      });
    }

    test('header links land clear of the header', async ({ page }) => {
      await page.goto('/en');
      const menu = page.getByRole('button', { name: /menu/i });
      // The menu has every section; the wide header only the three a recruiter looks for.
      const ids = (await menu.isVisible())
        ? ['about', 'experience', 'endorsements', 'skills', 'contact', 'projects']
        : ['experience', 'skills', 'contact'];
      for (const id of ids) {
        if (await menu.isVisible()) await menu.click();
        await page.locator(`header a[href="#${id}"]:visible`).click();
        await expect
          .poll(async () => Math.round((await page.locator(`#${id}`).boundingBox())!.y))
          .toBeLessThanOrEqual(viewport.height / 4);
        const heading = (await page.locator(`#${id} h2`).boundingBox())!;
        expect(heading.y).toBeGreaterThanOrEqual(80);
      }
    });
  });
}

test('header links stay on one line where the full menu begins', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 700 });
  for (const locale of LOCALES) {
    await page.goto(`/${locale}`);
    const heights = await page
      .locator('header nav:not([popover]) a')
      .evaluateAll((all) => all.map((link) => link.getBoundingClientRect().height));
    expect(Math.max(...heights), locale).toBeLessThanOrEqual(45);
  }
});

test('header links stay where they are while the page loads', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const left = () =>
    page
      .locator('header nav a')
      .first()
      .evaluate((e) => e.getBoundingClientRect().left);
  await page.route(/\/_astro\/.*\.js/, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    await route.continue();
  });
  await page.goto('/en', { waitUntil: 'commit' });
  await page.locator('footer').waitFor();
  await page.evaluate(() => document.fonts.ready);
  const before = await left();
  await page.waitForLoadState('load');
  await page.waitForTimeout(300);
  expect(await left()).toBe(before);
});

test('the results section is never cut off while it is held in view', async ({ page }) => {
  for (const [width, height] of [
    [320, 568],
    [375, 553],
    [844, 390],
    [1024, 700],
    [1366, 650],
  ] as const) {
    await page.setViewportSize({ width, height });
    for (const locale of LOCALES) {
      await page.goto(`/${locale}`);
      const room = await page.locator('.stage').evaluate((stage) => {
        // From the heading's foot to the box, and from the box's foot to the stage's.
        const box = stage.querySelector('.plate')!.getBoundingClientRect();
        const heading = stage.querySelector('h2')!.getBoundingClientRect();
        return Math.min(
          box.top - heading.bottom,
          stage.getBoundingClientRect().bottom - box.bottom,
        );
      });
      expect(room, `${locale} at ${width} by ${height}`).toBeGreaterThanOrEqual(0);
    }
  }
});

test('changing language keeps the section being read', async ({ page }) => {
  await page.goto('/en#skills');
  await expect(page.locator('header nav a[href="#skills"]').first()).toHaveAttribute(
    'aria-current',
    'location',
  );
  await page
    .locator('[popovertarget=languages]:visible, [popovertarget=menu]:visible')
    .press('Enter');
  await page.locator('[data-language=de]:visible').press('Enter');
  await expect(page).toHaveURL(/\/de#skills$/);
});

test('only the translated addresses say the policy is in English', async ({ page }) => {
  await page.goto('/en/privacy');
  await expect(page.locator('.policy [role=note]')).toHaveCount(0);
  await page.goto('/de/privacy');
  await expect(page.locator('.policy [role=note]')).toBeVisible();
});

test('has one h1 and skips no heading level', async ({ page }) => {
  for (const path of ['/en', '/en/privacy', '/en/resume']) {
    await page.goto(path);
    const levels = await page
      .locator('h1,h2,h3,h4,h5,h6')
      .evaluateAll((all) => all.map((heading) => Number(heading.tagName[1])));
    expect(levels.filter((level) => level === 1)).toHaveLength(1);
    levels.reduce((before, level) => {
      expect(level).toBeLessThanOrEqual(before + 1);
      return level;
    }, 0);
  }
});

test('a link to a section from another page stays there once the painting moves', async ({
  page,
}) => {
  await page.setViewportSize(LAPTOP);
  await page.goto('/en#experience');
  await hasMoved(page);
  // The page glides there, so wait for it to arrive.
  await expect
    .poll(() =>
      page.locator('#experience').evaluate((e) => Math.abs(e.getBoundingClientRect().top)),
    )
    .toBeLessThan(100);
});

for (const viewport of [LAPTOP, PHONE]) {
  test(`the name sits small in the lower left corner at ${viewport.width} px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/en');
    const card = (await page.locator('.title-card').boundingBox())!;
    expect(card.x).toBeLessThan(viewport.width * 0.15);
    expect(card.y).toBeGreaterThan(viewport.height * 0.4);
    expect(card.y + card.height).toBeLessThan(viewport.height);
    const size = await page
      .locator('h1')
      .evaluate((h1) => parseFloat(getComputedStyle(h1).fontSize));
    expect(size).toBeLessThanOrEqual(64);
  });
}

for (const width of [320, 390, 430]) {
  test(`the box leaves the falls clear on a ${width} px phone`, async ({ page }) => {
    await page.setViewportSize({ width, height: 659 });
    await page.goto('/en');
    const painted = (await painting(page).boundingBox())!;
    const card = (await page.locator('.title-card').boundingBox())!;
    // The upright painting is 600 by 800, kept to its top. The falls end at 370, the far shore is at 410.
    const scale = Math.max(painted.width / 600, painted.height / 800);
    expect(card.y).toBeGreaterThan(painted.y + 370 * scale);
    // The narrowest phones need the room for a second row of buttons.
    if (width >= 390) expect(card.y).toBeGreaterThan(painted.y + 410 * scale + 20);
  });
}

test('the box is solid, then lets the lake through until it is pointed at or focused', async ({
  page,
  browserName,
}) => {
  await page.goto('/en');
  const card = page.locator('.title-card');
  const opacity = () =>
    card.locator('.shade').evaluate((shade) => Number(getComputedStyle(shade).opacity));
  expect(await opacity()).toBe(1);
  await expect.poll(opacity, { timeout: 8000 }).toBe(0.35);
  // Phones have nothing to point with, and Playwright's WebKit on macOS never delivers the mouse.
  if (
    browserName !== 'webkit' &&
    (await page.evaluate(() => matchMedia('(hover: hover)').matches))
  ) {
    await card.hover();
    await expect.poll(opacity).toBe(1);
    await page.mouse.move(5, 200);
    await expect.poll(opacity).toBe(0.35);
  }
  await page.keyboard.press('Tab'); // So that focus counts as the keyboard's.
  await card.locator('.button').focus();
  await expect.poll(opacity).toBe(1);
});

test('the opening fits a phone held sideways', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto('/de');
  const action = (await page.locator('#top a[href="#contact"]').boundingBox())!;
  expect(action.y + action.height).toBeLessThanOrEqual(390);
});

test('words enter as they are scrolled to, and then stay', async ({ page }) => {
  await page.goto('/en');
  const heading = page.locator('#experience h2');
  await expect(heading).toHaveCSS('opacity', '0');
  await heading.evaluate((e) => e.scrollIntoView({ behavior: 'instant', block: 'center' }));
  await expect(heading).toHaveCSS('opacity', '1');
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await expect(heading).toHaveCSS('opacity', '1');
});

test('every word is there at once with less motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/en');
  const hidden = await page
    .locator('[data-enter]')
    .evaluateAll((all) => all.filter((e) => getComputedStyle(e).opacity !== '1').length);
  expect(hidden).toBe(0);
});

test('the menu closes with Escape and gives focus back', async ({ page, browserName }) => {
  await page.setViewportSize(PHONE);
  await page.goto('/en');
  const menu = page.getByRole('button', { name: /menu/i });
  await menu.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#menu')).toBeVisible();
  // Safari's Tab passes links by, unless Option is held or a setting is changed.
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
  await expect(page.locator('#menu a').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('#menu')).toBeHidden();
  await expect(menu).toBeFocused();
});

test('the menu offers the resume and marks the section being read', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto('/en');
  const current = page.locator('#menu nav [aria-current]');
  await expect(current).toHaveCount(0);
  await page.locator('#experience').evaluate((e) => e.scrollIntoView({ behavior: 'instant' }));
  await expect(current).toHaveText('Experience');
  // Each job is a scene of its own, but still that section.
  await page.locator('#purple').evaluate((e) => e.scrollIntoView({ behavior: 'instant' }));
  await expect(current).toHaveText('Experience');
  await page.getByRole('button', { name: /menu/i }).click();
  await expect(page.locator('#menu').getByRole('link', { name: /resume/i })).toBeVisible();
});

test('the resume prints as the page alone, dark on white', async ({ page }) => {
  await page.goto('/en/resume');
  await expect(page.getByRole('button', { name: 'Print or save as PDF' })).toBeVisible();
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('body > header')).toBeHidden();
  await expect(page.locator('footer')).toBeHidden();
  await expect(page.locator('[data-print]')).toBeHidden();
  await expect(page.locator('.resume')).toContainText('Circadence');
  await expect(page.locator('html')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
});

test('the language menu opens under its button on a wide window', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/en');
  const button = page.getByRole('button', { name: 'English' });
  await button.click();
  const { x, width } = (await button.boundingBox())!;
  const menu = (await page.locator('#languages').boundingBox())!;
  expect(menu.x).toBeLessThan(x + width);
  expect(menu.x + menu.width).toBeGreaterThan(x);
});

test('on a phone the header is one button, and the menu has the rest', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto('/en');
  await expect(painting(page)).toHaveAttribute('data-state', /moving|still/);
  await expect(page.locator('header .wrap').first().locator('button:visible')).toHaveCount(1);
  await page.getByRole('button', { name: 'Menu' }).click();
  const menu = page.locator('#menu');
  await expect(menu.getByRole('link', { name: 'Paintings in full screen' })).toHaveAttribute(
    'href',
    'https://places.snacks-account.workers.dev',
  );
  await menu.getByRole('link', { name: 'Deutsch' }).click();
  await expect(page).toHaveURL(/\/de$/);
});

test('each place named on the way opens its own painting full screen', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto('/en');
  const plate = page.locator('#starbucks .place');
  await plate.evaluate((e) => e.scrollIntoView({ behavior: 'instant', block: 'center' }));
  const link = plate.getByRole('link', { name: /View full screen\s+The Enchantments/ });
  await expect(link).toBeVisible({ timeout: 20_000 });
  await expect(link).toHaveAttribute('href', /workers\.dev\/enchantments\/$/);
});

test('choosing a language is remembered', async ({ page, context }) => {
  await page.setViewportSize(LAPTOP);
  await page.goto('/en');
  await page.getByRole('button', { name: 'English' }).click();
  await page.locator('#languages').getByRole('link', { name: 'Deutsch' }).click();
  await expect(page).toHaveURL(/\/de$/);
  expect(await context.cookies()).toContainEqual(
    expect.objectContaining({ name: 'NEXT_LOCALE', value: 'de' }),
  );
  await page.goto('/');
  await expect(page).toHaveURL(/\/de$/);
});

test('a missing page says so, and leads home', async ({ page }) => {
  for (const path of ['/en/nope', '/resume.html']) {
    const response = await page.goto(path);
    expect(response!.status()).toBe(404);
    expect(response!.headers()['content-security-policy']).toContain("frame-ancestors 'none'");
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('This page doesn’t exist');
  }
  await page.getByRole('link', { name: 'Go to home page' }).click();
  await expect(page).toHaveURL(/\/en$/);
});

test('a missing page speaks the language of its address', async ({ page }) => {
  await page.goto('/de/nope');
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Diese Seite gibt es nicht');
  await page.getByRole('link', { name: 'Zur Startseite' }).click();
  await expect(page).toHaveURL(/\/de$/);
});

test('high contrast marks only the chosen place', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  await page.goto('/en');
  test.skip(!(await page.evaluate(() => matchMedia('(forced-colors: active)').matches)));
  const outlined = await page
    .locator('[data-choose] img')
    .evaluateAll((all) => all.filter((e) => getComputedStyle(e).outlineStyle !== 'none').length);
  expect(outlined).toBe(1);
});

test('loads under its content policy, with little script before the painting', async ({ page }) => {
  const problems: string[] = [];
  page.on('console', (m) => m.type() === 'error' && problems.push(m.text()));
  page.on('pageerror', (error) => problems.push(error.message));
  let bytes = 0;
  const counted: Promise<void>[] = [];
  page.on('response', (response) => {
    if (response.request().resourceType() !== 'script' || /cycle_web/.test(response.url())) return;
    counted.push(response.body().then((body) => void (bytes += gzipSync(body).length)));
  });
  const response = await page.goto('/en');
  expect(response!.headers()['content-security-policy']).toContain("frame-ancestors 'none'");
  await hasMoved(page);
  await Promise.all(counted);
  const inline = await page
    .locator('script:not([src]):not([type="application/ld+json"])')
    .evaluateAll((all) => all.map((script) => script.textContent).join(''));
  expect(bytes + gzipSync(inline).length).toBeLessThan(30_000);
  expect(problems).toEqual([]);
});

const SCENES = [
  '#top',
  '#about',
  '#experience',
  '#starbucks',
  '#stellarfi',
  '#purple',
  '#regis-company',
  '#endorsements',
  '#skills',
  '#contact',
  '#projects',
  '.controls',
];
for (const viewport of [LAPTOP, { width: 1024, height: 700 }, PHONE]) {
  test(`every scene's words are legible at ${viewport.width} px`, async ({ page }) => {
    test.skip(!!process.env.CI, 'needs a graphics chip, to keep the painting moving');
    test.setTimeout(60_000);
    await page.setViewportSize(viewport);
    await page.goto('/en');
    await expect(painting(page)).toHaveAttribute('data-state', 'moving', { timeout: 20_000 });
    // The box at its thinnest.
    await page.locator('.title-card').evaluate(async (card) => {
      await Promise.all(card.getAnimations({ subtree: true }).map((a) => a.finished));
    });
    const show = (opacity: string) =>
      page.evaluate((value) => {
        // The words, but not the shade behind them.
        const words = '.plate > *, .label > *, .title-card > :not(.shade), .place > p';
        for (const e of document.querySelectorAll<HTMLElement>(words)) e.style.opacity = value;
      }, opacity);
    for (const id of SCENES) {
      await page.locator(id).evaluate((e) => e.scrollIntoView({ behavior: 'instant' }));
      await page.waitForTimeout(1800); // The light and the place settle.
      const words = await page.locator(id).evaluate((scene) =>
        [...scene.querySelectorAll('h1, h2, h3, p, dt, dd, li, label, a.link')].flatMap((word) => {
          const text = document.createRange();
          text.selectNodeContents(word);
          const unseen = word.querySelector('.sr-only');
          if (unseen) text.setEndBefore(unseen);
          const { x, y, width, height } = text.getBoundingClientRect();
          const style = getComputedStyle(word);
          // Under the header, off the screen, or only for screen readers.
          if (y < 92 || y + height > innerHeight || width < 8 || height < 8) return [];
          return {
            clip: { x, y, width, height },
            color: style.color.match(/[\d.]+/g)!.map(Number),
            needs: parseFloat(style.fontSize) >= 24 ? 3 : 4.5,
            text: word.textContent!.trim().slice(0, 40),
          };
        }),
      );
      expect(words.length, id).toBeGreaterThan(0);
      await show('0');
      const picture = (await page.screenshot()).toString('base64');
      await show('');
      const results = await page.evaluate(
        async ([base64, all]) => {
          const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
          const bitmap = await createImageBitmap(new Blob([bytes]));
          const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d')!;
          context.drawImage(bitmap, 0, 0);
          const linear = (v: number) =>
            v <= 10 ? v / 3294.6 : Math.pow((v / 255 + 0.055) / 1.055, 2.4);
          const light = (r: number, g: number, b: number) =>
            0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b) + 0.05;
          const scale = bitmap.width / innerWidth;
          return all.map(({ clip, color, needs, text }) => {
            const ink = light(color[0]!, color[1]!, color[2]!);
            const { data } = context.getImageData(
              clip.x * scale,
              clip.y * scale,
              clip.width * scale,
              clip.height * scale,
            );
            let good = 0;
            for (let i = 0; i < data.length; i += 4) {
              if (ink / light(data[i]!, data[i + 1]!, data[i + 2]!) >= needs) good++;
            }
            return { text, good: good / (data.length / 4) };
          });
        },
        [picture, words] as const,
      );
      for (const { text, good } of results)
        expect.soft(good, `${id}: ${text}`).toBeGreaterThanOrEqual(0.95);
    }
  });
}

for (const width of [320, 393, 1024, 1440]) {
  test(`skills, figures and place names are whole at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 659 });
    await page.goto('/en');
    const cut = await page.evaluate(() =>
      [
        ...document.querySelectorAll<HTMLElement>(
          '#skills dl > div, .plate h2, .company, .figure, [data-choose] span',
        ),
      ]
        .filter((el) => {
          const range = document.createRange();
          range.selectNodeContents(el);
          const { left, right } = range.getBoundingClientRect();
          const box = el.getBoundingClientRect();
          // The places are a row to swipe on touch screens, so only their own box counts.
          const swiped = el.closest('.swipe') !== null;
          return (!swiped && (left < 0 || right > innerWidth)) || right > box.right + 1;
        })
        .map((el) => el.textContent),
    );
    expect(cut).toEqual([]);
    const tops = await page
      .locator('#experience .figure')
      .evaluateAll((all) => all.map((el) => Math.round(el.getBoundingClientRect().top)));
    expect(new Set(tops).size).toBe(2); // Two figures, and one below them.
    // "Enchantments" in one piece: two lines at most, for its two words.
    const name = page.locator('[data-choose=enchantments] span');
    const lines = await name.evaluate(
      (el) => el.clientHeight / parseFloat(getComputedStyle(el).lineHeight),
    );
    expect(Math.round(lines)).toBeLessThanOrEqual(2);
  });
}

test('the box of a job is there before its words are', async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 659 });
  await page.goto('/en');
  const box = page.locator('#starbucks .plate');
  await expect(box.locator('h3')).toHaveCSS('opacity', '0');
  await expect(box).toHaveCSS('opacity', '1');
});

test("the browser's own bar takes the header's colour", async ({ page }) => {
  await page.goto('/en');
  await page.locator('#contact').evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
  await expect(page.locator('meta[name=theme-color]')).toHaveAttribute('content', '#070f24');
});

test.describe('the portrait', () => {
  const portrait = '[data-portrait]';
  const middle = (page: Page) =>
    page
      .locator('.photo')
      .evaluate((e) => e.scrollIntoView({ behavior: 'instant', block: 'center' }));

  test('sharpens into the photo while its box is pointed at', async ({ page, browserName }) => {
    test.skip(browserName === 'webkit', "Playwright's WebKit on macOS never delivers the mouse");
    await page.setViewportSize(LAPTOP);
    await page.goto('/en');
    test.skip(await page.evaluate(() => matchMedia('(hover: none)').matches));
    await expect(page.locator(portrait)).toHaveAttribute('data-across', '4');
    await middle(page);
    await expect(page.locator(portrait)).toBeHidden(); // The painted picture is whole.
    await page.locator('#about h2').hover();
    await expect(page.locator(portrait)).toHaveAttribute('data-across', '512');
    await expect(page.locator(portrait)).toBeVisible();
    await page.mouse.move(5, 300);
    await expect(page.locator(portrait)).toBeHidden();
  });

  test.describe('on a touch screen', () => {
    test.use({ viewport: PHONE, hasTouch: true, isMobile: true });
    test.skip(({ browserName }) => browserName === 'firefox', 'Firefox has no phone to imitate');

    test('sharpens in the middle of the window, and at a tap', async ({ page }) => {
      await page.goto('/en');
      await middle(page);
      await expect(page.locator(portrait)).toHaveAttribute('data-across', '512');
      await page.locator('.photo').tap();
      await expect(page.locator(portrait)).toBeHidden();
      await page.locator('.photo').tap();
      await expect(page.locator(portrait)).toBeVisible();
      await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
      await expect(page.locator(portrait)).toBeHidden();
    });

    test('sharpens on a phone held sideways', async ({ page }) => {
      await page.setViewportSize({ width: 844, height: 390 });
      await page.goto('/en');
      await middle(page);
      await expect(page.locator(portrait)).toHaveAttribute('data-across', '512');
    });
  });

  test('stays as painted when the photo fails to load', async ({ page }) => {
    await page.setViewportSize(LAPTOP);
    await page.route(/\/photo\..*webp$/, (route) => route.abort());
    await page.goto('/en');
    await expect(page.locator(portrait)).toHaveAttribute('data-across', '4');
    // What pointing at it does, in browsers where the tests have no mouse.
    await page.locator('#about .plate').dispatchEvent('pointerenter', { pointerType: 'mouse' });
    await middle(page);
    await expect(page.locator(portrait)).toBeHidden();
    await page.waitForTimeout(500);
    await expect(page.locator(portrait)).toBeHidden();
  });

  test('swaps without the steps in between with less motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/en');
    await expect(page.locator(portrait)).toBeHidden();
    await expect(page.locator('.photo img')).toBeVisible();
  });
});

test('goes from job to job, and lists them all at once', async ({ page }) => {
  await page.setViewportSize(LAPTOP);
  await page.goto('/en');
  const near = (id: string) =>
    expect
      .poll(() => page.locator(id).evaluate((e) => Math.abs(e.getBoundingClientRect().top)))
      .toBeLessThan(100);
  await page.locator('#experience').getByRole('link', { name: 'Next: Starbucks' }).click();
  await near('#starbucks');
  await page.locator('#starbucks').getByRole('link', { name: 'Previous: Circadence' }).click();
  await near('#experience');
  await page.locator('#experience').getByRole('button', { name: 'See all' }).click();
  const all = page.getByRole('dialog', { name: 'Experience' });
  await expect(all.getByRole('button', { name: 'Close' })).toBeFocused();
  await expect(all.getByRole('listitem')).toHaveCount(11);
  await expect(all.getByRole('link', { name: 'See all on LinkedIn' })).toHaveAttribute(
    'href',
    /linkedin\.com\/in\/lambzachary/,
  );
  await all.getByRole('link', { name: 'Purple' }).click();
  await expect(all).toBeHidden();
  await near('#purple');
});

test('shows every word of a job that is held in view, down to its buttons', async ({ page }) => {
  for (const [width, height] of [
    [768, 1024],
    [1920, 1080],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.goto('/en');
    await page.locator('#experience').evaluate((e) => e.scrollIntoView({ behavior: 'instant' }));
    const all = page.locator('#experience').getByRole('button', { name: 'See all' });
    await expect(all).toBeInViewport({ ratio: 1 });
    await expect(page.locator('#experience .plate > p').last()).toHaveCSS('opacity', '1');
  }
});

import { test, expect, type Page } from '@playwright/test';

/**
 * Verso acceptance criteria (docs/experiences/03-verso.md), asserted.
 */

const ROUTE = '/verso';

async function gotoVerso(page: Page) {
  await page.goto(ROUTE);
  await page.evaluate(() => document.fonts.ready);
}

/** Scroll by steps so ScrollTrigger and Lenis both see real scroll events. */
async function scrollToY(page: Page, y: number) {
  await page.evaluate((target) => window.scrollTo(0, target), y);
  await page.waitForTimeout(700);
}

test.describe('motion allowed', () => {
  test.use({ reducedMotion: 'no-preference', viewport: { width: 1440, height: 900 } });

  test('masthead splits into characters after the fonts load', async ({ page }) => {
    await gotoVerso(page);
    await expect(page.locator('h1 .split-char').first()).toBeAttached();
    expect(await page.locator('h1 .split-char').count()).toBe('Verso'.length);
  });

  test('the masthead entrance actually animates, not a one-frame jump', async ({ page }) => {
    // Every other check here passed while the entrance was broken: the tween
    // was created at the end of a long task, `lagSmoothing(0)` let GSAP see
    // the whole stall at once, and the characters snapped from hidden to rest
    // in a single frame. Sample the real motion instead.
    await page.goto(ROUTE);
    const offsets = await page.evaluate(
      () =>
        new Promise<number[]>((resolve) => {
          const out: number[] = [];
          const t0 = performance.now();
          const tick = () => {
            const c = document.querySelector('h1 .split-char');
            if (c) out.push(parseFloat(getComputedStyle(c).transform.split(',')[5] ?? '0'));
            if (performance.now() - t0 < 3500) requestAnimationFrame(tick);
            else resolve(out);
          };
          tick();
        }),
    );
    const midMotion = offsets.filter((y) => y > 1 && y < 150);
    expect(midMotion.length).toBeGreaterThan(8);
  });

  test('the masthead keeps one accessible name, not five fragments', async ({ page }) => {
    await gotoVerso(page);
    await expect(page.locator('h1 .split-char').first()).toBeAttached();
    await expect(page.getByRole('heading', { level: 1, name: 'Verso' })).toBeVisible();
  });

  test('the reading paragraph splits by lines, never by characters', async ({ page }) => {
    await gotoVerso(page);
    const section = page.locator('section[aria-labelledby="reading-heading"]');
    await section.scrollIntoViewIfNeeded();
    await expect(section.locator('.split-line').first()).toBeAttached();
    expect(await section.locator('.split-line').count()).toBeGreaterThan(2);
    expect(await section.locator('.split-char').count()).toBe(0);
  });

  test('the specimen pins and the scroll drives the weight axis', async ({ page }) => {
    await gotoVerso(page);
    const stage = page.locator('[data-stage-active]');
    await expect(stage).toHaveCount(1);

    const top = await stage.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    const readout = page.locator('output');

    await scrollToY(page, top + 20);
    const early = Number(await readout.textContent());

    await scrollToY(page, top + 900);
    const later = Number(await readout.textContent());

    expect(early).toBeGreaterThanOrEqual(400);
    expect(later).toBeGreaterThan(early);
    expect(later).toBeLessThanOrEqual(900);

    // What the eye sees, not what the inline style says: the rendered weight
    // changed, and it is coming from the variable face, which has loaded.
    const rendered = await page
      .locator('[data-stage-active] span')
      .first()
      .evaluate((el) => getComputedStyle(el).fontWeight);
    expect(Number(rendered)).toBe(later);

    const variableLoaded = await page.evaluate(() =>
      [...document.fonts].some((f) => f.weight === '400 900' && f.status === 'loaded'),
    );
    expect(variableLoaded).toBe(true);
  });

  test('only the static display face is preloaded', async ({ request }) => {
    const html = await (await request.get(ROUTE)).text();
    const preloads = html.match(/<link[^>]+rel="preload"[^>]+as="font"/g) ?? [];
    expect(preloads).toHaveLength(1);
  });

  test('the variable face waits until the specimen is near', async ({ page }) => {
    // A short viewport puts the specimen outside the prefetch margin at load.
    // On a typical desktop it starts inside it, and is fetched straight after
    // hydration — after LCP, never preloaded — which is the intended trade.
    //
    // The margin this is measured against is `SceneMount`'s, and it has moved
    // twice: 400px stopped being short enough when the type scale was rebuilt,
    // and 200% stopped being the margin when it was widened to 300% to give a
    // WebGL compile a bigger window in which to find a pause. Both times this
    // test failed for a reason that was not a regression. The precondition is
    // therefore asserted against the *current* margin rather than assumed,
    // because a version of this test that quietly stops exercising the lazy
    // path is worse than one that fails.
    await page.setViewportSize({ width: 1440, height: 300 });

    const variableLoaded = () =>
      page.evaluate(() =>
        [...document.fonts].some((f) => f.weight === '400 900' && f.status !== 'unloaded'),
      );

    await gotoVerso(page);

    const outOfRange = await page.evaluate(() => {
      const el = document.querySelector('#specimen-heading');
      if (!el) return false;
      // 300%, matching SceneMount's rootMargin default.
      return el.getBoundingClientRect().top > window.innerHeight * 3;
    });
    expect(outOfRange, 'the specimen must start outside the prefetch margin').toBe(true);

    await page.waitForTimeout(600);
    expect(await variableLoaded()).toBe(false);

    await page.locator('#specimen-heading').scrollIntoViewIfNeeded();
    await expect.poll(variableLoaded).toBe(true);
  });

  test('a width change re-splits the lines and does not replay the reveal', async ({ page }) => {
    await gotoVerso(page);
    const section = page.locator('section[aria-labelledby="reading-heading"]');
    await section.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1500); // let the reveal finish
    const wide = await section.locator('.split-line').count();

    await page.setViewportSize({ width: 390, height: 900 });
    await page.waitForTimeout(800);
    await section.scrollIntoViewIfNeeded();

    const narrow = await section.locator('.split-line').count();
    expect(narrow).toBeGreaterThan(wide);

    // Every line is at rest — none was reset to its hidden position.
    const hidden = await section
      .locator('.split-line')
      .evaluateAll((lines) =>
        lines.filter((l) => {
          const t = getComputedStyle(l).transform;
          return t !== 'none' && t !== 'matrix(1, 0, 0, 1, 0, 0)';
        }).length,
      );
    expect(hidden).toBe(0);
  });

  test('navigating away and back does not accumulate split nodes', async ({ page }) => {
    await gotoVerso(page);
    await expect(page.locator('h1 .split-char').first()).toBeAttached();
    const first = await page.locator('.split-char, .split-line').count();

    await page.getByRole('link', { name: /Motion Lab/ }).first().click();
    await page.waitForURL('/');
    await page.getByRole('link', { name: /Verso/ }).first().click();
    await page.waitForURL(ROUTE);
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('h1 .split-char').first()).toBeAttached();
    await page.waitForTimeout(500);

    expect(await page.locator('.split-char, .split-line').count()).toBe(first);
  });
});

test.describe('prefers-reduced-motion: reduce', () => {
  test.use({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });

  test('SplitText is never applied anywhere on the page', async ({ page }) => {
    await gotoVerso(page);
    await page.waitForTimeout(800);
    expect(await page.locator('.split-char, .split-line').count()).toBe(0);
  });

  test('the specimen does not pin and rests at its mid weight', async ({ page }) => {
    await gotoVerso(page);
    await page.locator('#specimen-heading').scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    expect(await page.locator('[data-stage-active]').count()).toBe(0);
    await expect(page.locator('output')).toHaveText('650');
    const word = page.locator('output').locator('xpath=ancestor::div[2]').locator('span').first();
    await expect
      .poll(() => word.evaluate((el) => getComputedStyle(el).fontWeight))
      .toBe('650');
  });

  test('the glyph grid is its final state, with no scroll animation', async ({ page }) => {
    await gotoVerso(page);
    const cell = page.locator('.glyph-cell').first();
    await cell.scrollIntoViewIfNeeded();
    expect(await cell.evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
    expect(await cell.evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
  });

  test('every marquee sample is readable, not clipped off a frozen strip', async ({ page }) => {
    await gotoVerso(page);
    const group = page.getByRole('group', { name: 'Sample settings' });
    await group.scrollIntoViewIfNeeded();
    const box = await group.boundingBox();
    const offscreen = await group.locator(':scope > div > span').evaluateAll(
      (spans, right) => spans.filter((s) => s.getBoundingClientRect().right > (right as number) + 1).length,
      (box?.x ?? 0) + (box?.width ?? 0),
    );
    expect(offscreen).toBe(0);
  });
});

test('the server HTML carries every heading, paragraph and catalogue row', async ({ request }) => {
  const html = await (await request.get(ROUTE)).text();
  for (const text of [
    'Letters with a temper.',
    'The weight axis',
    'Set for reading, not for looking',
    'third paragraph',
    'Verso Stencil',
    'Logotype modification rights',
  ]) {
    expect(html).toContain(text);
  }
});

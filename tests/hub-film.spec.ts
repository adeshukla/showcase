import { test, expect, type Page } from '@playwright/test';
import { hub } from '../content/hub';

/**
 * The hub film. Every assertion samples the film doing something, because a
 * WebGL scene that fails to compile still leaves a canvas of the right size in
 * the DOM (tests/webgl-pages.spec.ts says the same, for the same reason).
 */

async function filmReady(page: Page) {
  await page.goto('/');
  // The film starts on the reader's first sign of intent, never on load —
  // and the listener exists only once the page has hydrated, which the
  // film's (empty) layer is the proof of.
  await page.locator('.hub-film').waitFor({ state: 'attached', timeout: 30_000 });
  await page.mouse.move(40, 40);
  await page.mouse.move(60, 80);
  await page.waitForFunction(() => document.querySelector('.hub-film')?.getAttribute('data-state') === 'ready', undefined, {
    timeout: 45_000,
  });
}

const frames = (page: Page) => page.evaluate(() => Number(document.getElementById('cinema')?.dataset.frames ?? 0));

async function scrollFilm(page: Page, progress: number) {
  await page.evaluate((p) => {
    const film = document.getElementById('film');
    if (!film) return;
    const top = film.getBoundingClientRect().top + window.scrollY;
    window.scrollTo(0, top + (film.offsetHeight - innerHeight) * p);
  }, progress);
  await page.waitForTimeout(1800);
}

test.describe('the hub film', () => {
  test.setTimeout(120_000);

  test('mounts behind a headline that never waited for it, and keeps drawing', async ({ page }, info) => {
    await page.goto('/');
    // The headline is server HTML and visible before any of the film exists.
    await expect(page.locator('h1')).toHaveText(hub.hero.heading);
    await expect(page.locator('h1')).toBeVisible();

    // Nothing heavy has been requested before anyone moved.
    await page.waitForTimeout(1500);
    await expect(page.locator('.hub-film')).toHaveAttribute('data-state', 'off');
    await filmReady(page);
    const a = await frames(page);
    await page.waitForTimeout(1500);
    const b = await frames(page);
    expect(b, 'the frame counter did not move: the render loop is not running').toBeGreaterThan(a);

    // Two captures a moment apart differ: the film is moving, not a still.
    const one = await page.screenshot();
    await page.waitForTimeout(700);
    const two = await page.screenshot();
    expect(Buffer.compare(one, two)).not.toBe(0);
    await info.attach('hero', { body: two, contentType: 'image/png' });
    await page.screenshot({ path: info.outputPath('hero.png') });
  });

  test('names the page the reel is showing, from the reel’s own clock', async ({ page }) => {
    await filmReady(page);
    const seen = new Set<string>();
    for (let i = 0; i < 10; i += 1) {
      await page.waitForTimeout(2200);
      const caption = await page.locator('.reel-caption').textContent();
      if (caption) seen.add(caption.trim());
    }
    expect(seen.size, `the caption never changed: ${[...seen][0]}`).toBeGreaterThan(2);
  });

  test('the hall: a lower third with a real link, and every screen is clickable', async ({ page }, info) => {
    await filmReady(page);
    await scrollFilm(page, 0.55);

    const hud = page.locator('.hub-film-hud[data-live="1"]');
    await expect(hud).toBeVisible({ timeout: 15_000 });
    const href = await hud.locator('a').getAttribute('href');
    expect(href).toMatch(/^\/[a-z]+$/);
    await info.attach('hall', { body: await page.screenshot({ path: info.outputPath('hall.png') }), contentType: 'image/png' });

    // Sweep the pointer until it is over a screen, then click it.
    const { width, height } = page.viewportSize() ?? { width: 1280, height: 720 };
    let pointing = false;
    for (let y = 0.25; y <= 0.6 && !pointing; y += 0.05) {
      for (let x = 0.08; x <= 0.92 && !pointing; x += 0.06) {
        await page.mouse.move(width * x, height * y);
        await page.waitForTimeout(60);
        pointing = await page.evaluate(() => document.documentElement.classList.contains('film-pointing'));
      }
    }
    expect(pointing, 'no screen in the hall reacted to the pointer').toBe(true);
    await page.mouse.down();
    await page.mouse.up();
    await page.waitForURL((url) => url.pathname !== '/', { timeout: 15_000 });
  });

  test('ends on the reader’s own frame times', async ({ page }, info) => {
    await filmReady(page);
    await page.locator('#budget-heading').scrollIntoViewIfNeeded();
    await page.waitForTimeout(2500);
    await expect(page.locator('#budget-heading')).toBeVisible();
    await info.attach('end', { body: await page.screenshot({ path: info.outputPath('end.png') }), contentType: 'image/png' });
  });
});

test.describe('the hub film under reduced motion', () => {
  test('is never loaded: no canvas, no reel, and the sections are ordinary sections', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const asked: string[] = [];
    page.on('request', (request) => {
      if (/hub-reel\.(webm|mp4)|sequences\/aether/.test(request.url())) asked.push(request.url());
    });
    await page.goto('/');
    await page.waitForTimeout(3000);

    await expect(page.locator('.hub-film')).toHaveCount(0);
    expect(asked, 'a reader who asked for stillness downloaded the film').toEqual([]);
    expect(await page.evaluate(() => document.getElementById('cinema')?.dataset.film)).toBeUndefined();
    // Every beat is readable in the flow, at an ordinary height.
    for (const beat of hub.film.beats) await expect(page.getByRole('heading', { name: beat.heading })).toBeVisible();
    const tallest = await page.evaluate(() => Math.max(...[...document.querySelectorAll<HTMLElement>('.hub-beat')].map((b) => b.offsetHeight)));
    expect(tallest).toBeLessThan(800);
  });
});

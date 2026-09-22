import { test, expect, type Page } from '@playwright/test';

/**
 * A phone must get the motion, not a poster of it.
 *
 * Heavy scenes were gated behind a 1024px viewport floor, so every phone
 * served a static image on every route — the site's whole reason for existing
 * switched off for most of its visitors, and no test noticed because every
 * test ran at desktop width. The gate is `allowsHeavyScene`, and it now asks
 * about capability (save-data, connection, cores) rather than screen size.
 * docs/DECISIONS.md, 2026-09-23.
 */

const PHONE = { width: 390, height: 844 };

/** Scroll far enough for a below-fold scene to mount and take the flow. */
async function scrollThrough(page: Page) {
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let i = 0; i < 40; i++) {
    await page.mouse.wheel(0, Math.ceil(total / 30));
    await page.waitForTimeout(80);
  }
}

for (const route of ['/aether', '/tidepool', '/monolith']) {
  test(`${route} runs its heavy scene on a phone`, async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(route);
    await page.evaluate(() => document.fonts.ready);
    await scrollThrough(page);

    const scene = page.locator('[data-scene]').first();
    await expect(scene).toHaveAttribute('data-scene-state', 'ready', { timeout: 15_000 });
    await expect(page.locator('canvas')).toHaveCount(1);
  });
}

/**
 * Mounting is not running. These two scrub a 2D canvas, so the pixels are
 * readable: sample a row across the middle of the frame at every scroll step
 * and count how many distinct frames were actually drawn. A scene that mounts
 * and then paints one frame forever passes every check but this one.
 */
for (const route of ['/aether', '/tidepool']) {
  test(`${route} scrubs through its frames on a phone`, async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(route);
    await page.evaluate(() => document.fonts.ready);
    // Tidepool's scrub is the second pinned section on a very long page; give
    // the first one room and let the scene mount before sampling.
    await page.waitForTimeout(1500);

    // Cross the pin SLOWLY. This is the part that took three attempts: the
    // scrub carries over a second of catch-up smoothing, so a fast pass draws
    // only a handful of frames however far it scrolls. Sizing the step to the
    // page and waiting a real beat between ticks gives the scrub time to
    // resolve, and going 2.5x the page length means it cannot under-run.
    const signatures = new Set<number>();
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    const step = Math.ceil(total / 60);
    for (let i = 0; i < 150; i++) {
      await page.mouse.wheel(0, step);
      await page.waitForTimeout(80);
      const hash = await page.evaluate(() => {
        const canvas = document.querySelector('canvas');
        const ctx = canvas?.getContext('2d');
        if (!canvas?.width || !ctx) return null;
        const row = ctx.getImageData(0, Math.floor(canvas.height / 2), canvas.width, 1).data;
        let h = 2166136261;
        for (let k = 0; k < row.length; k += 16) {
          h ^= row[k]!;
          h = Math.imul(h, 16777619) >>> 0;
        }
        return h;
      });
      if (hash !== null) signatures.add(hash);
    }

    expect(signatures.size).toBeGreaterThan(10);
  });
}

/** The portrait frame set exists and is the one a tall viewport fetches. */
for (const [route, slug] of [['/aether', 'aether'], ['/tidepool', 'tidepool']] as const) {
  test(`${route} fetches the portrait frame set on a phone`, async ({ page }) => {
    await page.setViewportSize(PHONE);
    const requested: string[] = [];
    page.on('request', (r) => {
      if (r.url().includes(`/sequences/${slug}/`)) requested.push(r.url());
    });
    await page.goto(route);
    await scrollThrough(page);

    expect(requested.length).toBeGreaterThan(0);
    expect(requested.every((u) => u.includes('/portrait/'))).toBe(true);
  });
}

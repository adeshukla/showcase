import { test, expect, type Page } from '@playwright/test';

/**
 * A page opened from a link starts at its top.
 *
 * It did not: Lenis lives in the root layout and outlives the route, and the
 * CSS `scroll-behavior: smooth` turned the route change's own jump to the top
 * into a scroll animation from the previous page's position. A reader who
 * clicked a page in the hub's index arrived on that page's last section and
 * watched it rewind. docs/DECISIONS.md, 2026-10-19.
 *
 * Sampled frame by frame after arrival, because the bug was never the final
 * position — it settled at 0 — it was every frame on the way there.
 */

/** Real wheel input, so Lenis is the thing doing the scrolling. */
async function wheelTo(page: Page, selector: string) {
  // Hydrated first: the film's sections take their full height only then, and
  // a target measured before it is in the wrong place.
  await page.waitForFunction(() => document.getElementById('cinema')?.dataset.film === 'on', undefined, {
    timeout: 20_000,
  });
  await page.mouse.move(400, 400);
  for (let i = 0; i < 400; i += 1) {
    const [y, target] = await page.evaluate((s) => {
      const el = document.querySelector(s);
      return [window.scrollY, el ? el.getBoundingClientRect().top + window.scrollY - 200 : 0];
    }, selector);
    if (y >= target) break;
    await page.mouse.wheel(0, 600);
    await page.waitForTimeout(30);
  }
}

/** scrollY on every frame for `ms` after the new route has rendered. */
async function arrival(page: Page, path: string, ms = 1500) {
  await page.waitForURL((url) => url.pathname === path);
  return page.evaluate(
    (duration) =>
      new Promise<number[]>((resolve) => {
        const ys: number[] = [];
        const t0 = performance.now();
        const frame = () => {
          ys.push(window.scrollY);
          if (performance.now() - t0 < duration) requestAnimationFrame(frame);
          else resolve(ys);
        };
        requestAnimationFrame(frame);
      }),
    ms,
  );
}

test.describe('arriving on a page', () => {
  test.setTimeout(90_000);

  test('from the bottom of the hub, the new page opens at its top', async ({ page }) => {
    await page.goto('/');
    await wheelTo(page, '#index');
    await page.waitForTimeout(800); // settled: Lenis is idle
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(5000);

    await page.locator('#index a[href="/aether"]').click();
    const ys = await arrival(page, '/aether');
    expect(Math.max(...ys), `opened at ${Math.max(...ys)}px and rewound`).toBeLessThan(5);
  });

  test('clicking while the page is still gliding does not carry the glide over', async ({ page }) => {
    await page.goto('/');
    await wheelTo(page, '#index');
    // No settle: one more turn of the wheel, and click mid-glide.
    await page.mouse.wheel(0, 1200);
    await page.locator('#index a[href="/verso"]').click();
    const ys = await arrival(page, '/verso');
    expect(Math.max(...ys.slice(2)), 'the previous page’s glide continued on the new one').toBeLessThan(5);
  });

  test('from the end of a page, the back pill opens the hub at its top', async ({ page }) => {
    await page.goto('/aether');
    await page.mouse.move(400, 400);
    for (let i = 0; i < 60; i += 1) await page.mouse.wheel(0, 800);
    await page.waitForTimeout(800);
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(2000);

    // The fixed back-to-hub pill every experience carries.
    await page.locator('.experience-shell > a[href="/"]').click();
    const ys = await arrival(page, '/');
    expect(Math.max(...ys), `the hub opened at ${Math.max(...ys)}px`).toBeLessThan(5);
  });

  test('back returns to where the reader left the hub', async ({ page }) => {
    await page.goto('/');
    await wheelTo(page, '#index');
    await page.waitForTimeout(800);
    const left = await page.evaluate(() => window.scrollY);

    await page.locator('#index a[href="/tidepool"]').click();
    await page.waitForURL('**/tidepool');
    await page.waitForTimeout(600);
    await page.goBack();
    await page.waitForURL((url) => url.pathname === '/');
    await page.waitForTimeout(1200);
    const back = await page.evaluate(() => window.scrollY);
    // Not the top, and not a glide from the other page's position: where it was.
    expect(Math.abs(back - left), `left the hub at ${left}, came back to ${back}`).toBeLessThan(400);
  });
});

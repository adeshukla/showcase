import { test, expect, type Page } from '@playwright/test';
import { nocturne } from '../content/verticals/nocturne';
import { settle } from './settle';

/** Read every poster's current translateY, in document order. */
async function offsets(page: Page) {
  return page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('[data-rate]')].map((el) => {
      const match = /translate3d\(0px, (-?[\d.]+)px/.exec(el.style.transform);
      return match ? Number(match[1]) : 0;
    }),
  );
}

test.describe('the poster wall', () => {
  test('separates into layers instead of travelling as one slab', async ({ page }) => {
    await page.goto('/nocturne');
    await settle(page);

    await page.evaluate(() => document.querySelector('#wall-heading')?.scrollIntoView());
    await page.waitForTimeout(400);

    const sample = await offsets(page);
    expect(sample.length).toBe(nocturne.posters.length);

    // The point of the technique: not one shared offset, and not all the same
    // sign. Two things moving the same way at different speeds reads as lag.
    const distinct = new Set(sample.map((n) => n.toFixed(1)));
    expect(distinct.size, `every poster sat at the same offset: ${sample.join(', ')}`).toBeGreaterThan(3);
    expect(sample.some((n) => n > 0.5)).toBe(true);
    expect(sample.some((n) => n < -0.5)).toBe(true);
  });

  test('keeps moving as the page does', async ({ page }) => {
    await page.goto('/nocturne');
    await settle(page);

    const seen = new Set<string>();
    for (const y of [900, 1300, 1700, 2100]) {
      await page.evaluate((to) => window.scrollTo(0, to), y);
      await page.waitForTimeout(250);
      seen.add((await offsets(page))[0]?.toFixed(1) ?? 'none');
    }

    expect(seen.size, `the first poster never moved: ${[...seen].join(', ')}`).toBeGreaterThan(2);
  });

  test('is still and complete under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/nocturne');
    await page.evaluate(() => window.scrollTo(0, 1400));
    await page.waitForTimeout(400);

    expect((await offsets(page)).every((n) => n === 0)).toBe(true);
    for (const poster of nocturne.posters) {
      await expect(page.getByRole('heading', { name: poster.act, exact: true })).toBeVisible();
    }
  });
});

test('every act name is in the server HTML, not painted by JavaScript', async ({ request }) => {
  const html = await (await request.get('/nocturne')).text();
  const missing = nocturne.posters.filter((p) => !html.includes(p.act)).map((p) => p.act);
  expect(missing).toEqual([]);
});

test('the lineup hides nothing — every row is at full opacity by default', async ({ page }) => {
  await page.goto('/nocturne');
  await settle(page);

  const faded = await page.evaluate(() =>
    [...document.querySelectorAll('.lineup__row')]
      .filter((el) => Number(getComputedStyle(el).opacity) < 0.99)
      .length,
  );

  // The hover dims *siblings*; it must never be the only way to read a row.
  expect(faded).toBe(0);
});

import { test, expect, type Page } from '@playwright/test';
import { meridian } from '../content/verticals/meridian';
import { settle } from './settle';

const LINE = 'path[stroke-dasharray="1"]';

function offset(page: Page) {
  return page.locator(LINE).evaluate((el) => Number(el.getAttribute('stroke-dashoffset')));
}

test('the route draws as the page scrolls, over many frames', async ({ page }) => {
  await page.goto('/meridian');
  await settle(page);

  const seen = new Set<string>();
  for (const y of [1600, 2000, 2400, 2800, 3200]) {
    await page.evaluate((to) => window.scrollTo(0, to), y);
    await page.waitForTimeout(350);
    seen.add((await offset(page)).toFixed(2));
  }

  // A dash offset that only ever reads 1 and 0 is a route that snaps.
  expect(seen.size, `the line held still: ${[...seen].join(', ')}`).toBeGreaterThan(2);
});

test('pointing at a day runs the line out to that day', async ({ page }) => {
  await page.goto('/meridian');
  await settle(page);
  await page.evaluate(() => document.querySelector('#route-heading')?.scrollIntoView());
  await page.waitForTimeout(400);

  const second = meridian.legs[1]!;
  const last = meridian.legs[meridian.legs.length - 1]!;

  await page.getByRole('button', { name: new RegExp(second.place) }).hover();
  await page.waitForTimeout(600);
  const near = await offset(page);

  await page.getByRole('button', { name: new RegExp(last.place) }).hover();
  await page.waitForTimeout(600);
  const far = await offset(page);

  // Further along the route means less of the line is still hidden.
  expect(far).toBeLessThan(near);
  // And the last stop is the end of the route, so the line is fully out.
  expect(far).toBeLessThan(0.05);
});

test('the whole route is drawn, and stays drawn, under reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/meridian');
  await page.evaluate(() => window.scrollTo(0, 2200));
  await page.waitForTimeout(400);

  expect(await offset(page)).toBe(0);
});

test('every stop, ascent and departure is in the server HTML', async ({ request }) => {
  const html = await (await request.get('/meridian')).text();
  const missing = [
    ...meridian.legs.map((l) => l.place),
    ...meridian.legs.map((l) => l.ascent),
    ...meridian.rows.items.map((r) => r.name),
  ].filter((text) => !html.includes(text));

  expect(missing, 'the map is a picture; the schedule beside it is the content').toEqual([]);
});

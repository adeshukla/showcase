import { test, expect, devices } from '@playwright/test';
import { liveExperiences } from '../content';
import { verticals } from '../content/verticals';

/**
 * The hub index has two forms and the pointer decides which: a cursor
 * follower where there is a cursor, and the same pictures inline where there
 * is not. This file exists purely so the device profile can be declared at the
 * top level — `test.use` inside a `describe` forces a new worker, and building
 * the context by hand inside the test launches a whole extra browser, which
 * timed out under six parallel workers while passing on its own.
 */
test.use({ ...devices['Pixel 7'] });

test('every preview is inline, and there is no cursor follower', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);

  expect(await page.evaluate(() => matchMedia('(pointer: coarse)').matches)).toBe(true);

  // A phone has no cursor for a preview to follow, so the pictures have to be
  // in the list. Hiding them is the *hover* case, not the default.
  // Derived, not hard-coded: adding a page should not fail this test, and
  // the twelfth time it did was the thirteenth page.
  const pages = liveExperiences.length + verticals.length;
  await expect(page.locator('.hub-index__inline img')).toHaveCount(pages);
  await expect(page.locator('.hub-index__float')).toHaveCount(0);
  expect(
    await page.locator('.hub-index__inline').first().evaluate((el) => getComputedStyle(el).display),
  ).not.toBe('none');
});

test('the cursor ring is never mounted on a touch device', async ({ page }) => {
  await page.goto('/nocturne');
  await page.waitForTimeout(300);
  await expect(page.locator('.cursor-ring')).toHaveCount(0);
});

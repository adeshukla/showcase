import { test, expect, type Page } from '@playwright/test';

/**
 * The reduced-motion contract, asserted rather than eyeballed.
 *
 * docs/04-animation-system.md §2 is the most important section in the project
 * and the easiest to regress silently — a primitive that animates under
 * `reduce` looks fine to whoever wrote it. These tests fail instead.
 */

const DEV = '/_dev/primitives';

/**
 * Navigate and wait for hydration. Reading computed styles before the client
 * takes over returns empty strings from a detached node, because React replaces
 * the server DOM as it hydrates.
 */
async function gotoReady(page: Page) {
  await page.goto(DEV);
  await page.locator('[data-motion-ready]').waitFor();
}

test.describe('prefers-reduced-motion: reduce', () => {
  test.use({ reducedMotion: 'reduce' });

  test('the provider reports reduce', async ({ page }) => {
    await gotoReady(page);
    await expect(page.getByText('reduce', { exact: true })).toBeVisible();
  });

  test('SplitLines never splits', async ({ page }) => {
    await gotoReady(page);
    expect(await page.locator('.split-line').count()).toBe(0);
    expect(await page.locator('.split-char').count()).toBe(0);
  });

  test('SplitLines text is present, plain and final', async ({ page }) => {
    await gotoReady(page);
    await expect(page.getByRole('heading', { name: 'Letters with a temper' })).toBeVisible();
  });

  test('StickyStage does not pin', async ({ page }) => {
    await gotoReady(page);
    expect(await page.locator('[data-stage-active]').count()).toBe(0);
  });

  test('StickyStage still reports a final progress of 0', async ({ page }) => {
    await gotoReady(page);
    await expect(page.locator('output')).toHaveText('0.000');
  });

  test('Marquee never moves', async ({ page }) => {
    await gotoReady(page);
    const track = page.locator('[role="group"] > div').first();
    await track.scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);
    const before = await track.evaluate((el) => getComputedStyle(el).transform);
    expect(before).toBe('none');
    await page.waitForTimeout(600);
    expect(await track.evaluate((el) => getComputedStyle(el).transform)).toBe(before);
  });

  test('Reveal content is visible without scrolling to it', async ({ page }) => {
    await gotoReady(page);
    // Under reduce, Reveal renders no Motion element, so nothing starts hidden.
    const opacity = await page
      .getByText('The quick brown fox jumps over the lazy dog.')
      .first()
      .evaluate((el) => getComputedStyle(el).opacity);
    expect(opacity).toBe('1');
  });
});

test.describe('prefers-reduced-motion: no-preference', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('SplitLines splits after the fonts settle', async ({ page }) => {
    await gotoReady(page);
    await expect(page.locator('.split-char').first()).toBeAttached({ timeout: 10_000 });
    expect(await page.locator('.split-line').count()).toBeGreaterThan(0);
  });

  test('split spans are hidden from assistive tech, the original string is not', async ({
    page,
  }) => {
    await gotoReady(page);
    await expect(page.locator('.split-char').first()).toBeAttached({ timeout: 10_000 });
    // One accessible name for the whole heading, not one per fragment.
    await expect(page.getByRole('heading', { name: 'Letters with a temper' })).toBeVisible();
  });

  test('StickyStage pins', async ({ page }) => {
    await gotoReady(page);
    await expect(page.locator('[data-stage-active]')).toHaveCount(1);
  });

  test('Marquee moves, and stops on hover', async ({ page }) => {
    await gotoReady(page);
    const group = page.locator('[role="group"]');
    const track = group.locator('> div').first();

    await track.scrollIntoViewIfNeeded();
    const start = await track.evaluate((el) => getComputedStyle(el).transform);
    await page.waitForTimeout(400);
    const moved = await track.evaluate((el) => getComputedStyle(el).transform);
    expect(moved).not.toBe(start);

    await group.hover();
    await page.waitForTimeout(100);
    const paused = await track.evaluate((el) => getComputedStyle(el).transform);
    await page.waitForTimeout(400);
    expect(await track.evaluate((el) => getComputedStyle(el).transform)).toBe(paused);
  });
});

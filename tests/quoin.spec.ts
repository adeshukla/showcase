import { test, expect, type Page } from '@playwright/test';
import { quoin } from '../content/verticals/quoin';
import { settle, walkTo } from './settle';

/**
 * /quoin's signature is a video whose *rate* is the scroll, not its position —
 * the opposite end of the same idea from /wheelhouse, where the scroll sets an
 * absolute time. The distinction is the whole reason both pages exist, so
 * these assert the behaviour only this mechanism has: the film advances while
 * the reader moves and holds still when they stop, which a scrub can never do
 * because a scrub has no notion of speed.
 */

/** Put the press section in view and let the observer arm the clip. */
async function reachPress(page: Page) {
  await page.goto('/quoin');
  await settle(page);
  const top = await page.evaluate(() => {
    const el = document.querySelector('#press-heading');
    return el ? el.getBoundingClientRect().top + window.scrollY : 0;
  });
  await walkTo(page, top);
  await page.waitForFunction(
    () => {
      const video = document.querySelector<HTMLVideoElement>('.press video');
      return !!video && video.readyState >= 2;
    },
    undefined,
    { timeout: 20_000 },
  );
  return top;
}

/**
 * Work the page the way a reader does — back and forth over the section —
 * rather than scrolling away from it. The rate is driven by |distance moved|,
 * so oscillating keeps the press in view *and* running, which is the only
 * state worth measuring. Scrolling a thousand pixels past it measures the
 * observer instead.
 */
async function work(page: Page, centre: number, ms: number) {
  const until = Date.now() + ms;
  for (let i = 0; Date.now() < until; i += 1) {
    await walkTo(page, centre + (i % 2 === 0 ? 150 : 0));
    await page.waitForTimeout(60);
  }
}

test.describe('the press', () => {
  test('runs while the reader moves and stops when they stop', async ({ page }) => {
    test.setTimeout(120_000);
    const top = await reachPress(page);

    const at = () =>
      page.evaluate(
        () => document.querySelector<HTMLVideoElement>('.press video')?.currentTime ?? -1,
      );

    // Moving: the film has to advance.
    const before = await at();
    await work(page, top + 120, 1500);
    const moving = await at();
    expect(moving, `the press never turned: ${before} then ${moving}`).toBeGreaterThan(before);

    // Still: the machine stops. This is the assertion that separates this page
    // from /wheelhouse — a scrub would sit at a frame too, but it would not
    // have been *playing* a moment earlier.
    // Long enough for the smoothing to decay past STILL (~0.4s) and then some.
    await page.waitForTimeout(1200);
    const stoppedAt = await at();
    await page.waitForTimeout(1200);
    const stillThere = await at();
    expect(
      Math.abs(stillThere - stoppedAt),
      `the press kept running with nobody scrolling: ${stoppedAt} then ${stillThere}`,
    ).toBeLessThan(0.15);

    // And the caption says so, in words, rather than only in the picture.
    await expect(page.locator('.press figcaption')).toContainText('stopped');
  });

  test('the impression counter is driven off the film, not a timer', async ({ page }) => {
    test.setTimeout(120_000);
    const top = await reachPress(page);

    const count = () =>
      page.evaluate(() => {
        const caption = document.querySelector('.press figcaption');
        const spans = caption?.querySelectorAll('span span') ?? [];
        return Number(spans[1]?.textContent?.replace(/[^0-9]/g, '') ?? -1);
      });

    // Standing still for two seconds must not print anything: a wall-clock
    // counter would tick here and the picture would disagree with the number.
    await page.waitForTimeout(2000);
    expect(await count()).toBe(0);

    // One impression is 3600/1,100 = 3.27 seconds of machine time, so this
    // has to be real work, not a nudge.
    await work(page, top + 120, 9000);
    expect(await count(), 'the counter did not move while the press ran').toBeGreaterThan(0);
  });

  test('no clip is fetched under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const asked: string[] = [];
    page.on('request', (request) => {
      if (/quoin\/press\.(mp4|webm)/.test(request.url())) asked.push(request.url());
    });
    await page.goto('/quoin');
    await page.waitForTimeout(1200);

    await expect(page.locator('.press video')).toHaveCount(0);
    expect(asked, 'a reader who asked for stillness downloaded the press').toEqual([]);
    await expect(page.getByRole('img', { name: quoin.press.alt })).toBeVisible();
  });
});

test('the poster is finished in the HTML, before any pass animates', async ({ request }) => {
  const html = (await (await request.get('/quoin')).text()).replaceAll('&amp;', '&');
  // Every ink's note and Pantone, server-rendered: the build is a reveal of
  // something already there, never the thing itself.
  const missing = quoin.passes.items.filter(
    (pass) => !html.includes(pass.note) || !html.includes(pass.pantone),
  );
  expect(missing.map((p) => p.ink)).toEqual([]);
  // And the drawing itself, not just its caption.
  expect(html).toContain('class="pass"');
});

test('every stock carries type that reads on it', async ({ page }) => {
  await page.goto('/quoin');
  await settle(page);

  /**
   * The label colour on a sheet is chosen from the sheet's own colour, and
   * that choice has now been wrong twice — once keyed off paper *weight*
   * (4.41:1 on the terracotta board) and once off a luminance threshold,
   * which sends that same mid-tone stock to white at 3.48:1. A ratio between
   * two colours cannot be decided by looking at one of them. So measure it.
   */
  const ratios = await page.evaluate(() => {
    const srgb = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    const lum = (css: string) => {
      const [r, g, b] = (css.match(/[\d.]+/g) ?? ['0', '0', '0']).map(Number) as [
        number,
        number,
        number,
      ];
      return 0.2126 * srgb(r / 255) + 0.7152 * srgb(g / 255) + 0.0722 * srgb(b / 255);
    };
    return [...document.querySelectorAll<HTMLElement>('.sheet__edge')].map((el) => {
      const style = getComputedStyle(el);
      const [a, b] = [lum(style.color), lum(style.backgroundColor)];
      return Number(
        ((Math.max(a!, b!) + 0.05) / (Math.min(a!, b!) + 0.05)).toFixed(2),
      );
    });
  });

  expect(ratios).toHaveLength(quoin.papers.items.length);
  for (const [i, ratio] of ratios.entries()) {
    expect(ratio, `${quoin.papers.items[i]!.name} reads at ${ratio}:1`).toBeGreaterThanOrEqual(4.5);
  }
});

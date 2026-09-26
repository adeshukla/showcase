import { test, expect, type Page } from '@playwright/test';
import { meridian } from '../content/verticals/meridian';
import { walkTo } from './settle';

/**
 * /meridian's scroll is the walk. These assert that it *is* a walk — that the
 * numbers move continuously, that the day follows the distance rather than the
 * section, and that everything on screen is driven by the same figure.
 *
 * A test that checked "the scene mounted" would pass just as happily against a
 * scene that showed day one for ever.
 */
/**
 * Read the walk's figures once they have stopped changing.
 *
 * Lenis keeps easing after the scroll instruction lands, so a fixed wait can
 * catch the readout mid-flight: the first sample of a run came back as 11 km
 * when the page was at the very top, and the test reported that the distance
 * had gone backwards. Waiting for the number to settle is the honest fix.
 */
async function settledReadout(page: Page) {
  let previous = await readout(page);
  for (let i = 0; i < 12; i += 1) {
    await page.waitForTimeout(140);
    const next = await readout(page);
    if (Math.abs(next.km - previous.km) < 0.05) return next;
    previous = next;
  }
  return previous;
}

async function readout(page: Page) {
  return page.evaluate(() => {
    const nums = [...document.querySelectorAll('.trail-dark [class*="tabular-nums"]')].map(
      (el) => el.textContent?.trim() ?? '',
    );
    return { alt: Number(nums[0]), km: Number(nums[1]), day: Number(nums[2]) };
  });
}


/**
 * The scene's scroll range, measured after the page has settled.
 *
 * Measuring it straight after `fonts.ready` gives an offset from before the
 * photographs have claimed their space, and sampling a fixed number of fixed
 * steps from a stale offset stops short of the last day — which reads as a
 * walk that skips day six rather than as a test that stopped early.
 */
async function range(page: Page): Promise<{ top: number; travel: number }> {
  await walkTo(page, 10_000_000);
  await page.waitForTimeout(400);
  await walkTo(page, 0);
  await page.waitForTimeout(300);
  return page.evaluate(() => {
    const el = document.querySelector('.trail-dark')?.parentElement;
    if (!el) return { top: 0, travel: 0 };
    return {
      top: el.getBoundingClientRect().top + window.scrollY,
      travel: Math.max(1, el.getBoundingClientRect().height - window.innerHeight),
    };
  });
}

test.describe('the walk', () => {
  test('climbs and descends as the ground does, not in one direction', async ({ page }) => {
    await page.goto('/meridian');
    await page.evaluate(() => document.fonts.ready);

    const { top, travel } = await range(page);

    const altitudes: number[] = [];
    for (let i = 0; i <= 12; i += 1) {
      await walkTo(page, top + (travel * i) / 12);
      altitudes.push((await settledReadout(page)).alt);
    }

    // It must go up *and* down. A profile that only rises is a progress bar.
    const rises = altitudes.some((a, i) => i > 0 && a > altitudes[i - 1]!);
    const falls = altitudes.some((a, i) => i > 0 && a < altitudes[i - 1]!);
    expect(rises, `never climbed: ${altitudes.join(', ')}`).toBe(true);
    expect(falls, `never descended: ${altitudes.join(', ')}`).toBe(true);

    // And it reaches the route's real high point, near enough.
    const high = Math.max(...meridian.legs.flatMap((l) => l.profile));
    expect(Math.max(...altitudes)).toBeGreaterThan(high - 400);
  });

  test('the distance only ever goes forward, and reaches the whole route', async ({ page }) => {
    await page.goto('/meridian');
    await page.evaluate(() => document.fonts.ready);
    const { top, travel } = await range(page);

    const seen: number[] = [];
    for (let i = 0; i <= 10; i += 1) {
      await walkTo(page, top + (travel * i) / 10);
      seen.push((await settledReadout(page)).km);
    }

    for (let i = 1; i < seen.length; i += 1) {
      expect(seen[i]!, `distance went backwards: ${seen.join(', ')}`).toBeGreaterThanOrEqual(
        seen[i - 1]! - 0.2,
      );
    }
    const total = meridian.legs.reduce((sum, l) => sum + l.km, 0);
    expect(Math.max(...seen)).toBeGreaterThan(total * 0.95);
  });

  test('the day follows the distance, and every day is passed through', async ({ page }) => {
    // Thirty positions, each waited on until its readout settles, on a page
    // whose walk is 660svh. It takes about twenty seconds alone and longer
    // when it is sharing six workers with the hub's thirty-six-second cycle
    // test — the default thirty was timing it out and calling that a failure
    // of the walk.
    test.setTimeout(120_000);
    await page.goto('/meridian');
    await page.evaluate(() => document.fonts.ready);
    const { top, travel } = await range(page);

    const days = new Set<number>();
    for (let i = 0; i <= 30; i += 1) {
      await walkTo(page, top + (travel * i) / 30);
      days.add((await settledReadout(page)).day);
    }

    // All six, or the walk is skipping days the reader paid for.
    expect([...days].sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  test('the photograph changes with the day', async ({ page }) => {
    await page.goto('/meridian');
    await page.evaluate(() => document.fonts.ready);
    const { top, travel } = await range(page);

    const visible = async () =>
      page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('.trail-dark > div[aria-hidden="true"]')]
          .map((el, i) => (Number(getComputedStyle(el).opacity) > 0.5 ? i : -1))
          .filter((i) => i >= 0)
          .join(','),
      );

    await walkTo(page, top + travel * 0.05);
    await page.waitForTimeout(500);
    const first = await visible();
    await walkTo(page, top + travel * 0.75);
    await page.waitForTimeout(900);
    const later = await visible();

    expect(later).not.toBe(first);
  });
});

test('under reduced motion it is six days of ordinary content', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/meridian');
  await page.waitForTimeout(400);

  // The scene never pins, so there is no dark stage at all.
  await expect(page.locator('.trail-dark')).toHaveCount(0);
  for (const leg of meridian.legs) {
    await expect(page.getByRole('heading', { name: leg.place, exact: true })).toBeVisible();
  }
});

test('every day, distance and ascent is in the server HTML', async ({ request }) => {
  const html = await (await request.get('/meridian')).text();
  const missing = [
    ...meridian.legs.map((l) => l.place),
    ...meridian.legs.map((l) => l.ascent),
    ...meridian.rows.items.map((r) => r.name),
  ].filter((text) => !html.includes(text));

  expect(missing, 'the walk is the experience; the schedule is the content').toEqual([]);
});

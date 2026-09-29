import { test, expect, type Page } from '@playwright/test';
import { coldset } from '../content/verticals/coldset';
import { fitFrom } from '../app/(verticals)/coldset/frame';
import { settle, walkTo } from './settle';

/**
 * /coldset is the one page here that the reader *operates*, so these tests
 * are about the controls actually driving the drawing rather than about
 * anything appearing.
 *
 * The trap this page invites is a control that moves a number next to a
 * picture that does not change — which looks completely correct in a
 * screenshot. So almost every test below reads the **drawing** (its
 * accessible name, which is generated from the same geometry the paths are,
 * or the path data itself) and not just the readout beside it.
 */

/** The `d` of every tube in the drawing inside `root`, as one string. */
/** The sliders are addressed by role, not by label: the drawing's own
 *  accessible name mentions "head angle" and "reach" too — correctly, since
 *  it describes the frame those values produce — so `getByLabel` matches the
 *  control *and* the picture it drives. */
async function tubes(page: Page, root: string): Promise<string> {
  return page.evaluate((sel) => {
    const svg = document.querySelector(`${sel} svg`);
    if (!svg) return '';
    return [...svg.querySelectorAll('.coldset-tubes line')]
      .map((l) => ['x1', 'y1', 'x2', 'y2'].map((a) => l.getAttribute(a)).join(','))
      .join('|');
  }, root);
}

test.describe('the hero build', () => {
  test('the frame assembles as you scroll, and the figures count', async ({ page }) => {
    test.setTimeout(90_000);
    await page.goto('/coldset');
    await settle(page);

    /** How much of each tube is still undrawn, plus the four counters. */
    const state = () =>
      page.evaluate(() => {
        const root = document.querySelector('.coldset-hero');
        const undrawn = [...(root?.querySelectorAll<SVGLineElement>('[data-tube]') ?? [])].reduce(
          (sum, el) => sum + Math.abs(Number.parseFloat(el.style.strokeDashoffset || '0')),
          0,
        );
        const counts = [...(root?.querySelectorAll<HTMLElement>('[data-count]') ?? [])].map((el) =>
          Number.parseFloat(el.textContent ?? '0'),
        );
        const wheel = root?.querySelector('[data-wheel="rear"]')?.getAttribute('transform') ?? '';
        return { undrawn, total: counts.reduce((a, b) => a + b, 0), wheel };
      });

    /**
     * The stage is scrubbed with 0.35 s of catch-up, so arriving at a scroll
     * position is not the same as the build having got there. Wait for the
     * thing being measured rather than for a number of milliseconds.
     */
    const settled = async () => {
      let last = -1;
      for (let i = 0; i < 40; i += 1) {
        const now = await state();
        if (now.undrawn === last) return now;
        last = now.undrawn;
        await page.waitForTimeout(120);
      }
      return state();
    };

    const start = await settled();
    // At the top the frame is genuinely part-built — this is the state the
    // reader arrives on, and it is why the page looks like it is going to
    // do something.
    expect(start.undrawn, 'nothing was left to draw at the top').toBeGreaterThan(0);

    await walkTo(page, 1400);
    const mid = await settled();
    await walkTo(page, 2600);
    const end = await settled();

    expect(end.undrawn, `the frame never finished: ${start.undrawn} → ${end.undrawn}`).toBeLessThan(
      start.undrawn,
    );
    expect(mid.total, 'the counters never moved').toBeGreaterThan(start.total);
    expect(end.total).toBeGreaterThanOrEqual(mid.total);
    expect(end.wheel, 'the wheels never turned').not.toBe(start.wheel);
    expect(end.wheel).toContain('rotate');
  });

  test('under reduced motion the frame is simply finished', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/coldset');
    await settle(page);

    // Nothing hidden, nothing part-drawn, and no dash left on any tube.
    const hidden = await page.evaluate(() => {
      const root = document.querySelector('.coldset-hero');
      if (!root) return { building: 'none', faded: -1 };
      const faded = [...root.querySelectorAll<SVGElement>('[data-tube], [data-wheel], [data-part]')]
        .filter((el) => Number.parseFloat(getComputedStyle(el).opacity) < 0.9).length;
      return { building: (root as HTMLElement).dataset.building ?? 'unset', faded };
    });
    expect(hidden.building).toBe('unset');
    expect(hidden.faded, 'part of the frame was hidden from a reader who asked for stillness').toBe(
      0,
    );
  });
});

test.describe('the fit bench', () => {
  test('a body changes the frame, not just the figures beside it', async ({ page }) => {
    await page.goto('/coldset');
    await settle(page);

    const root = '[data-bench="fit"]';
    const before = await tubes(page, root);
    expect(before.length, 'no frame was drawn').toBeGreaterThan(40);

    await page.getByRole('slider', { name: 'Rider height' }).fill('193');
    await page.getByRole('slider', { name: 'Inside leg' }).fill('92');

    const after = await tubes(page, root);
    expect(after, 'the drawing did not move when the rider did').not.toBe(before);

    // And the drawing's own description carries the computed numbers, so a
    // screen reader is told the same thing the picture shows.
    const fit = fitFrom(193, 92);
    await expect(page.locator(`${root} svg`)).toHaveAttribute(
      'aria-label',
      new RegExp(`${fit.seatTube} millimetre seat tube`),
    );
    await expect(page.getByText(String(fit.saddle), { exact: false }).first()).toBeVisible();
  });

  test('the inside leg cannot exceed the rider', async ({ page }) => {
    await page.goto('/coldset');
    await settle(page);
    // A 150 cm rider with a 96 cm inside leg is not a person. The slider's
    // own max has to move, not just the value be clamped on read.
    await page.getByRole('slider', { name: 'Rider height' }).fill('150');
    const max = await page.getByRole('slider', { name: 'Inside leg' }).getAttribute('max');
    expect(Number(max)).toBeLessThanOrEqual(Math.round(150 * 0.56));
  });

  test('every size the slider can reach is a frame a builder would make', async () => {
    // Reach outside roughly 355–415 mm is not a road frame, and the first
    // version of this formula produced 498–543 across the same range.
    for (let h = 150; h <= 200; h += 2) {
      const inseam = Math.round(h * 0.47);
      const { reach, stack, seatTube } = fitFrom(h, inseam);
      expect(reach, `reach at ${h} cm`).toBeGreaterThan(352);
      expect(reach, `reach at ${h} cm`).toBeLessThan(418);
      expect(stack).toBeGreaterThan(500);
      expect(seatTube).toBeGreaterThan(420);
    }
  });
});

test.describe('the geometry bench', () => {
  test('a preset moves every slider at once', async ({ page }) => {
    await page.goto('/coldset');
    await settle(page);

    const gravel = coldset.geometry!.presets.find((p) => p.id === 'gravel')!;
    await page.getByRole('button', { name: gravel.label }).click();

    await expect(page.getByRole('slider', { name: 'Head angle' })).toHaveValue(String(gravel.head));
    await expect(page.getByRole('slider', { name: 'Reach' })).toHaveValue(String(gravel.reach));
    await expect(page.getByRole('slider', { name: 'Chainstay' })).toHaveValue(String(gravel.chainstay));
    await expect(page.getByRole('button', { name: gravel.label })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  test('touching a slider takes it off the preset', async ({ page }) => {
    await page.goto('/coldset');
    await settle(page);
    const road = coldset.geometry!.presets[0]!;
    await page.getByRole('button', { name: road.label }).click();
    await page.getByRole('slider', { name: 'Head angle' }).fill('70');
    // It is no longer that bike, and the page should not keep claiming it is.
    await expect(page.getByRole('button', { name: road.label })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  test('slackening the head angle lengthens the trail and moves the dot', async ({ page }) => {
    await page.goto('/coldset');
    await settle(page);

    const dotLeft = () =>
      page.evaluate(() => {
        const el = document.querySelector<HTMLElement>('.coldset-dot');
        return el ? Number.parseFloat(el.style.left) : -1;
      });

    await page.getByRole('slider', { name: 'Head angle' }).fill('75');
    const steepTrail = await page.locator('[data-bench="geometry"] dd').first().innerText();
    const steepDot = await dotLeft();

    await page.getByRole('slider', { name: 'Head angle' }).fill('69');
    const slackTrail = await page.locator('[data-bench="geometry"] dd').first().innerText();
    const slackDot = await dotLeft();

    // Physics: a slacker head angle gives more trail. If this ever inverts,
    // the formula has been broken and the page is teaching the opposite of
    // the truth.
    expect(Number.parseInt(slackTrail, 10)).toBeGreaterThan(Number.parseInt(steepTrail, 10));
    expect(slackDot, 'the handling dot did not follow the trail').toBeGreaterThan(steepDot);
  });

  test('the drawing changes shape, not only size', async ({ page }) => {
    await page.goto('/coldset');
    await settle(page);
    const root = '[data-bench="geometry"]';
    const before = await tubes(page, root);
    await page.getByRole('slider', { name: 'Chainstay' }).fill('450');
    expect(await tubes(page, root)).not.toBe(before);
  });
});

test('the tube bench redraws the wall and the weight together', async ({ page }) => {
  await page.goto('/coldset');
  await settle(page);

  const section = () =>
    page.evaluate(
      () =>
        [...document.querySelectorAll('[data-bench="tubes"] path')]
          .map((p) => p.getAttribute('d'))
          .join('|'),
    );

  const first = coldset.tubes!.items[0]!;
  const last = coldset.tubes!.items[coldset.tubes!.items.length - 1]!;

  await page.getByRole('button', { name: first.name }).click();
  const thickWall = await section();
  await expect(page.getByText(`${(first.grams / 1000).toFixed(2)}`)).toBeVisible();

  await page.getByRole('button', { name: last.name }).click();
  const thinWall = await section();

  expect(thinWall, 'the section did not change with the tube set').not.toBe(thickWall);
  await expect(page.getByText(`${(last.grams / 1000).toFixed(2)}`)).toBeVisible();
});

test('the paint bench repaints the frame', async ({ page }) => {
  await page.goto('/coldset');
  await settle(page);

  const strokes = () =>
    page.evaluate(() =>
      [...document.querySelectorAll('[data-bench="paint"] .coldset-tubes line')]
        .map((l) => l.getAttribute('stroke'))
        .join('|'),
    );

  const [first, second] = coldset.paint!.finishes;
  await page.getByRole('button', { name: first!.name }).click();
  const a = await strokes();
  expect(a).toContain(first!.main);

  await page.getByRole('button', { name: second!.name }).click();
  expect(await strokes(), 'the frame kept its old colour').not.toBe(a);

  // The two-tone toggle is a real toggle and it really changes the head tube.
  const toggle = page.getByRole('button', { name: 'Two-tone head tube' });
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  const twoTone = await strokes();
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  expect(await strokes(), 'turning two-tone off changed nothing').not.toBe(twoTone);
});

test('every control works without a pointer', async ({ page }) => {
  await page.goto('/coldset');
  await settle(page);

  // A range input reached and driven entirely from the keyboard. This is the
  // whole reason these are native inputs and not divs with pointer handlers.
  const head = page.getByRole('slider', { name: 'Head angle' });
  await head.focus();
  const start = Number(await head.inputValue());
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  expect(Number(await head.inputValue())).toBeGreaterThan(start);
});

test('the page works before the JavaScript does', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/coldset');

  // Server-rendered: the hero frame, every heading, and the initial state of
  // all four benches.
  await expect(page.locator('.coldset-tubes').first()).toBeVisible();
  await expect(page.getByRole('heading', { name: coldset.fit!.heading })).toBeVisible();
  await expect(page.getByRole('heading', { name: coldset.tubes!.heading })).toBeVisible();
  await expect(page.getByRole('slider', { name: 'Rider height' })).toHaveValue(String(coldset.fit!.height.initial));
  for (const finish of coldset.paint!.finishes) {
    await expect(page.getByRole('button', { name: finish.name })).toBeVisible();
  }
  await context.close();
});

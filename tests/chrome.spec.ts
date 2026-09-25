import { test, expect } from '@playwright/test';

/**
 * The site chrome: the curtain, the cursor and the grain.
 *
 * These three run on every route, which is exactly why they need a gate of
 * their own — a fixed, full-screen element that fails to clear itself, or that
 * swallows pointer events, breaks eleven pages at once and does it silently.
 *
 * The curtain is sampled rather than inspected. A test that asserts the
 * element carries `animation-name: curtain-rise` passes just as happily when
 * the keyframes move it nowhere, and this project has shipped that bug before
 * (CLAUDE.md §5: verify motion by sampling it, not by checking it exists).
 */

test.describe('the curtain', () => {
  test('actually travels, rather than cutting to its end state', async ({ page }) => {
    // `domcontentloaded`, not `commit`: a render-blocking stylesheet has
    // landed by DCL but not by commit, and before it lands `.curtain` is an
    // unstyled zero-height block in normal flow — which is what a first pass
    // of this test was measuring, and why it read a bottom edge of 26px on a
    // 720px viewport. It is also early enough that an 820ms animation has
    // barely started.
    await page.goto('/nocturne', { waitUntil: 'domcontentloaded' });

    const tops = await page.evaluate(
      () =>
        new Promise<number[]>((resolve) => {
          const seen: number[] = [];
          const started = performance.now();
          const sample = () => {
            const el = document.querySelector('.curtain');
            if (el) seen.push(Math.round(el.getBoundingClientRect().top));
            // Generous, because the animation does not begin until the first
            // paint and the first paint waits on hydration — roughly a second
            // on this machine. A 500ms window sampled the panel before it had
            // started and called it motionless.
            if (performance.now() - started > 2500) {
              resolve(seen);
              return;
            }
            requestAnimationFrame(sample);
          };
          requestAnimationFrame(sample);
        }),
    );

    const distinct = new Set(tops);
    expect(distinct.size, `the curtain held one position: ${[...distinct].join(', ')}`).toBeGreaterThan(2);
  });

  test('clears itself and never intercepts a pointer', async ({ page }) => {
    await page.goto('/nocturne');
    const curtain = page.locator('.curtain');

    // Its *bottom edge*, not its height: a translated element keeps its size,
    // so `height` is 720 whether the curtain is covering the page or parked
    // above it.
    await expect
      .poll(
        async () => curtain.evaluate((el) => Math.round(el.getBoundingClientRect().bottom)),
        { timeout: 4000 },
      )
      .toBeLessThanOrEqual(1);

    expect(await curtain.evaluate((el) => getComputedStyle(el).pointerEvents)).toBe('none');
  });

  test('never animates for a reader who asked for stillness', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/nocturne');

    const state = await page.evaluate(() => {
      const el = document.querySelector('.curtain');
      if (!el) return null;
      return {
        animation: getComputedStyle(el).animationName,
        bottom: Math.round(el.getBoundingClientRect().bottom),
      };
    });

    expect(state?.animation).toBe('none');
    // Its resting transform is already off-screen, so it is never seen at all.
    expect(state?.bottom).toBeLessThanOrEqual(1);
  });
});

test.describe('the cursor', () => {
  test('trails the pointer over several frames', async ({ page }) => {
    await page.goto('/nocturne');
    await expect(page.locator('.cursor-ring')).toHaveCount(1);
    // The ring is mounted by an effect and only starts writing transforms on
    // the first pointermove; give the effect a frame to have registered.
    await page.waitForTimeout(300);

    // Playwright's `mouse.move` does not emit `pointermove` in this harness, so
    // the event is dispatched from inside the page. Three rounds of "the magnet
    // is broken" turned out to be this. docs/DECISIONS.md, 2026-09-25.
    const transforms = await page.evaluate(
      () =>
        new Promise<string[]>((resolve) => {
          const fire = (x: number, y: number) =>
            window.dispatchEvent(
              new PointerEvent('pointermove', { clientX: x, clientY: y, bubbles: true }),
            );
          fire(100, 100);
          fire(700, 500);

          const seen: string[] = [];
          const started = performance.now();
          const sample = () => {
            const el = document.querySelector<HTMLElement>('.cursor-ring');
            if (el) seen.push(el.style.transform);
            if (performance.now() - started > 400) {
              resolve(seen);
              return;
            }
            requestAnimationFrame(sample);
          };
          requestAnimationFrame(sample);
        }),
    );

    const distinct = new Set(transforms.filter(Boolean));
    expect(distinct.size, 'the ring jumped straight to the pointer instead of chasing it').toBeGreaterThan(2);
  });

  test('does not exist under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/nocturne');
    await expect(page.locator('.cursor-ring')).toHaveCount(0);
  });
});

test('the grain never intercepts a pointer', async ({ page }) => {
  await page.goto('/nocturne');
  const events = await page.evaluate(() => getComputedStyle(document.body, '::after').pointerEvents);
  expect(events).toBe('none');

  // And prove it with a real click rather than only with a computed style.
  await page.getByRole('link', { name: /motion lab/i }).first().click();
  await expect(page).toHaveURL(/\/$/);
});

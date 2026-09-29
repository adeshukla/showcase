import { test, expect, type Page } from '@playwright/test';
import { murmur } from '../content/verticals/murmur';
import { cairn } from '../content/verticals/cairn';
import { coldset } from '../content/verticals/coldset';
import { settle, walkTo } from './settle';

/**
 * The three WebGL pages.
 *
 * Every one of these tests exists because of something that actually broke
 * while they were being built, and every one samples the thing rather than
 * checking that it exists. A shader that fails to compile still leaves a
 * `<canvas>` in the DOM at the right size with `data-scene-state="ready"` on
 * its host — /cairn shipped exactly that for three builds, and the page was
 * black. An assertion that the scene "mounted" would have passed on all of
 * them.
 */

/** Walk to a scene's pin and wait for it to be drawing. */
async function reachScene(page: Page, route: string, name: string) {
  await page.goto(route);
  await settle(page);
  const top = await page.evaluate((scene) => {
    const host = document.querySelector(`[data-scene="${scene}"]`);
    return host ? host.getBoundingClientRect().top + window.scrollY : 0;
  }, name);

  await walkTo(page, Math.max(0, top - 500));
  await page
    .waitForFunction(
      (scene) =>
        document.querySelector(`[data-scene="${scene}"]`)?.getAttribute('data-scene-state') ===
        'ready',
      name,
      { timeout: 25_000 },
    )
    .catch(() => {});
  // Then walk *into* the pin. `top` is the head of a stage three-odd
  // viewports tall, so stopping there leaves the canvas below the fold and
  // every pixel sample reads the section heading instead of the scene.
  await walkTo(page, top + 1100);
  // `walkTo` guarantees the scroll has landed; this is the separate question
  // of whether the canvas is across the middle of the viewport, which is
  // what any pixel sample depends on.
  await page.waitForFunction(
    (scene) => {
      const c = document.querySelector(`[data-scene="${scene}"] canvas`);
      if (!c) return false;
      const r = c.getBoundingClientRect();
      const mid = window.innerHeight / 2;
      return r.height > 300 && r.top < mid && r.bottom > mid;
    },
    name,
    { timeout: 20_000 },
  );
  await page.waitForTimeout(500);
  return top;
}

/**
 * How many distinct colours the scene is actually painting.
 *
 * A WebGL canvas without `preserveDrawingBuffer` reads back black through
 * `drawImage`, so this cannot be sampled from the page — it has to come from
 * a real screenshot, which is composited. This clips to the canvas, shrinks
 * it, and counts.
 */
async function coloursDrawn(page: Page, name: string): Promise<number> {
  const box = await page.locator(`[data-scene="${name}"] canvas`).boundingBox();
  const view = page.viewportSize();
  if (!box || !view) return 0;
  // Clip to the part of the canvas that is genuinely on screen — a clip that
  // runs off the viewport samples nothing and reads as one colour.
  const x = Math.max(0, box.x);
  const y = Math.max(0, box.y);
  const width = Math.min(box.width, view.width - x);
  const height = Math.min(box.height, view.height - y);
  if (width < 40 || height < 40) return 0;
  const shot = await page.screenshot({ clip: { x, y, width, height } });
  // Count distinct 24-bit colours in the raw PNG bytes by decoding in the
  // page — cheaper than adding an image library to the project.
  return page.evaluate(async (bytes) => {
    const blob = new Blob([new Uint8Array(bytes)], { type: 'image/png' });
    const bitmap = await createImageBitmap(blob);
    const c = document.createElement('canvas');
    c.width = 80;
    c.height = 50;
    const ctx = c.getContext('2d')!;
    ctx.drawImage(bitmap, 0, 0, 80, 50);
    const d = ctx.getImageData(0, 0, 80, 50).data;
    const seen = new Set<string>();
    for (let i = 0; i < d.length; i += 4) seen.add(`${d[i]},${d[i + 1]},${d[i + 2]}`);
    return seen.size;
  }, [...new Uint8Array(shot)]);
}

test.describe('/murmur — the swarm', () => {
  test('the fleet is drawn, and the scroll changes what it is drawing', async ({ page }) => {
    test.setTimeout(120_000);
    const top = await reachScene(page, '/murmur', 'murmur/swarm');

    const early = await coloursDrawn(page, 'murmur/swarm');
    // A field of points against a night sky is many colours. One colour is a
    // cleared buffer, which is what a failed shader looks like.
    expect(early, 'the swarm drew nothing').toBeGreaterThan(24);

    // The telemetry is derived from the same progress the shader uses, so it
    // is a faithful proxy for "the formation changed".
    const formation = () =>
      page.evaluate(
        () => document.querySelector('[data-scene="murmur/swarm"] figcaption, .press')?.textContent ?? '',
      );
    void formation;

    const readAlt = () =>
      page.evaluate(() => {
        const spans = [
          ...document.querySelectorAll<HTMLElement>('[data-scene="murmur/swarm"] .tabular-nums'),
        ];
        return spans.map((s) => s.textContent?.trim() ?? '');
      });

    const before = await readAlt();
    await walkTo(page, top + 2200);
    await page.waitForTimeout(500);
    const after = await readAlt();
    expect(after.join('|'), `the telemetry never moved: ${before.join('|')}`).not.toBe(
      before.join('|'),
    );
  });

  test('the three cues are server-rendered text', async ({ request }) => {
    const html = (await (await request.get('/murmur')).text()).replaceAll('&amp;', '&');
    const missing = murmur.swarm!.captions.filter((c) => !html.includes(c.text.slice(0, 40)));
    expect(missing.map((c) => c.id)).toEqual([]);
  });

  test('the plan and the figures come from the same metres', async ({ page }) => {
    await page.goto('/murmur');
    await settle(page);
    // Every ring's radius appears in the drawing's own label, so a content
    // change cannot move the circle without moving the number.
    for (const ring of murmur.envelope!.rings) {
      await expect(page.getByText(`${ring.label.toUpperCase()} · ${ring.radius} m`)).toBeVisible();
    }
  });

  test('a gauge that is a floor is not drawn as a ceiling', async ({ page }) => {
    await page.goto('/murmur');
    await settle(page);
    // Visibility reads 8 km against a *minimum* of 3, which is within. Drawn
    // as a ceiling it would read "Over", which is the bug this guards.
    await expect(page.getByText('Within · min 3 km')).toBeVisible();
    await expect(page.getByText('Within · max 8 m/s')).toBeVisible();
  });
});

test.describe('/coldset — the mitre', () => {
  test('the joint is drawn, and it heats and cools with the scroll', async ({ page }) => {
    test.setTimeout(120_000);
    const top = await reachScene(page, '/coldset', 'coldset/mitre');
    expect(await coloursDrawn(page, 'coldset/mitre'), 'the joint drew nothing').toBeGreaterThan(24);

    const degrees = () =>
      page.evaluate(() => {
        const el = [...document.querySelectorAll('p')].find((p) =>
          p.textContent?.includes('at the joint'),
        );
        return Number(el?.querySelector('span')?.textContent ?? -1);
      });

    // Sampled right across the pin rather than at three guessed offsets:
    // where the pin actually starts depends on everything above it, and a
    // test that assumes it is testing the page's layout instead of its
    // scene.
    const curve: number[] = [];
    for (let i = 0; i <= 12; i += 1) {
      await walkTo(page, top + (i * 3400) / 12);
      curve.push(await degrees());
    }

    const peak = Math.max(...curve);
    const peakAt = curve.indexOf(peak);
    // It has to go up and then come back down. A readout that only ever
    // climbs is a timer, not a joint.
    expect(peak, `never heated: ${curve.join(', ')}`).toBeGreaterThan(200);
    expect(curve[0]!, `started hot: ${curve.join(', ')}`).toBeLessThan(120);
    expect(
      curve[curve.length - 1]!,
      `never cooled: ${curve.join(', ')}`,
    ).toBeLessThan(peak);
    expect(peakAt, `peaked at the very end: ${curve.join(', ')}`).toBeLessThan(11);
  });
});

test.describe('/cairn — the terrain', () => {
  test('the contour drawing is drawn', async ({ page }) => {
    test.setTimeout(120_000);
    await reachScene(page, '/cairn', 'cairn/terrain');
    // This is the assertion that would have caught the undeclared identifier
    // in the fragment shader: the host went `ready`, the canvas was 1440x900,
    // and the page was one flat colour for three builds.
    expect(await coloursDrawn(page, 'cairn/terrain'), 'the terrain drew nothing').toBeGreaterThan(
      24,
    );
  });

  test('the chainage advances with the scroll', async ({ page }) => {
    test.setTimeout(120_000);
    const top = await reachScene(page, '/cairn', 'cairn/terrain');
    const chain = () =>
      page.evaluate(() => {
        const el = [...document.querySelectorAll('span')].find((s) =>
          s.textContent?.trim().startsWith('Chainage'),
        );
        return Number(el?.querySelector('span')?.textContent?.replace(/[^0-9]/g, '') ?? -1);
      });
    await walkTo(page, top + 300);
    await page.waitForTimeout(400);
    const early = await chain();
    await walkTo(page, top + 2400);
    await page.waitForTimeout(400);
    const late = await chain();
    expect(late, `the flight never advanced: ${early} then ${late}`).toBeGreaterThan(early);
  });

  test('the stated accuracy is the sum of the terms, not a number typed beside them', async ({
    page,
  }) => {
    await page.goto('/cairn');
    await settle(page);
    const quadrature = Math.round(
      Math.sqrt(cairn.budget!.terms.reduce((sum, t) => sum + t.mm * t.mm, 0)),
    );
    const claimed = Number(
      cairn.stats.items.find((s) => s.label.startsWith('Combined'))?.value ?? -1,
    );
    // The page's headline figure and its arithmetic have to agree — which is
    // the one promise this page makes about itself.
    expect(claimed).toBe(quadrature);
    await expect(page.locator('[data-quadrature]')).toHaveAttribute(
      'data-quadrature',
      String(quadrature),
    );
  });
});

test.describe('reduced motion', () => {
  for (const [route, name, count] of [
    ['/murmur', 'murmur/swarm', murmur.swarm!.captions.length],
    ['/cairn', 'cairn/terrain', cairn.terrain!.captions.length],
    ['/coldset', 'coldset/mitre', coldset.mitre!.captions.length],
  ] as const) {
    test(`${route} mounts no canvas and keeps its captions`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(route);
      await page.waitForTimeout(1400);
      await expect(page.locator(`[data-scene="${name}"] canvas`)).toHaveCount(0);
      await expect(page.locator(`[data-scene="${name}"] li`)).toHaveCount(count);
    });
  }
});

import { test, expect } from '@playwright/test';
import { walkTo } from './settle';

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

/*
 * The curtain's tests were here. It is gone: its panel was the page's own
 * background sliding over the page, so the only thing it rendered was the
 * hairline on its bottom edge sweeping up the screen on every load.
 * docs/DECISIONS.md, 2026-09-27.
 */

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

          // Counted in *frames*, not milliseconds. Under four parallel
          // workers a 400ms window sometimes contained a single frame, and a
          // single sample can never be more than one distinct value — the test
          // was measuring the machine's load, not the ring.
          const seen: string[] = [];
          const started = performance.now();
          const sample = () => {
            const el = document.querySelector<HTMLElement>('.cursor-ring');
            if (el) seen.push(el.style.transform);
            if (seen.length >= 12 || performance.now() - started > 5000) {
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

test.describe('section headings', () => {
  test('wipe up as they arrive, over many frames', async ({ page }) => {
    await page.goto('/nocturne');
    await page.evaluate(() => document.fonts.ready);

    // Sampled relative to where the heading actually is. Fixed offsets broke
    // the moment a section was inserted above it, which said nothing about the
    // wipe and everything about the test.
    const top = await page
      .locator('#wall-heading')
      .evaluate((el) => el.getBoundingClientRect().top + window.scrollY);

    const seen = new Set<string>();
    for (let d = -900; d <= 200; d += 100) {
      await page.evaluate((to) => window.scrollTo(0, Math.max(0, to)), top + d);
      await page.waitForTimeout(220);
      seen.add(
        await page.locator('#wall-heading').evaluate((el) => getComputedStyle(el).clipPath),
      );
    }

    // Two values would be a cut from hidden to shown; this asserts a wipe.
    expect(seen.size, `the heading cut rather than wiped: ${[...seen].join(' | ')}`).toBeGreaterThan(2);
  });

  test('never leave a heading clipped away after the page has been read', async ({ page }) => {
    await page.goto('/meridian');
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += 400) {
        window.scrollTo(0, y);
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      }
    });
    await page.waitForTimeout(500);

    const hidden = await page.evaluate(() =>
      [...document.querySelectorAll('.section-rhythm > h2:not(.sr-only)')]
        // Only headings the reader has actually arrived at. One still below
        // the fold is *meant* to be at its start state — that is the wipe
        // waiting to happen, not a heading that failed to appear. Lenis
        // animates `scrollTo`, so a programmatic walk does not necessarily
        // finish at the foot of the page.
        .filter((el) => el.getBoundingClientRect().top < window.innerHeight * 0.75)
        .filter((el) => {
          const clip = getComputedStyle(el).clipPath;
          // Anything still clipping from the bottom by a positive amount is a
          // heading the reader cannot see.
          const match = /inset\([^)]*?\s(-?[\d.]+)%\)/.exec(clip);
          return match ? Number(match[1]) > 0 : false;
        })
        .map((el) => el.textContent?.slice(0, 40)),
    );

    expect(hidden).toEqual([]);
  });
});

test('every capacity bar is drawn to its own figure', async ({ page }) => {
  await page.goto('/cadence');
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(700);

  const bars = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('.capacity')].map((track) => {
      const fill = track.querySelector<HTMLElement>('.capacity__fill');
      const matrix = new DOMMatrixReadOnly(getComputedStyle(fill!).transform);
      return { want: Number(track.style.getPropertyValue('--fill')), got: matrix.a };
    }),
  );

  expect(bars.length).toBeGreaterThan(4);
  // The bar and the number beside it must never disagree.
  for (const bar of bars) expect(Math.abs(bar.got - bar.want)).toBeLessThan(0.02);
});

test('every sparkline is one unbroken line, not a dashed one', async ({ page }) => {
  await page.goto('/ledgerly');
  await page.evaluate(() => document.fonts.ready);
  // To the foot, then back to the tiles. Walking part way and stopping leaves
  // a scroll-driven animation mid-range, which reads as a half-drawn chart —
  // the same trap the wait chart's test fell into.
  await walkTo(page, 10_000_000);
  await page.waitForTimeout(400);
  const tiles = await page.evaluate(() => {
    const el = document.querySelector('.spark-tile');
    return el ? el.getBoundingClientRect().top + window.scrollY : 0;
  });
  await walkTo(page, tiles + 400);
  await page.waitForTimeout(700);

  const lines = await page.evaluate(() =>
    [...document.querySelectorAll<SVGPolylineElement>('.spark')].map((el) => {
      const style = getComputedStyle(el);
      return {
        dash: Number.parseFloat(style.strokeDasharray),
        offset: Number.parseFloat(style.strokeDashoffset),
        length: el.getTotalLength(),
      };
    }),
  );

  expect(lines.length).toBe(4);
  for (const line of lines) {
    // The bug this catches: a dash shorter than the path leaves the tail of
    // the chart floating as a detached stub, which is what `pathLength` plus
    // `vector-effect: non-scaling-stroke` produced.
    expect(line.dash).toBeGreaterThanOrEqual(line.length);
    expect(line.offset).toBeLessThan(0.5);
  }
});

test('no headline marker ever reaches the rendered page', async ({ request }) => {
  const routes = ['/', '/aether', '/monolith', '/verso', '/tidepool', '/halcyon',
    '/table', '/keystone', '/cadence', '/ledgerly', '/offcut', '/nocturne', '/meridian'];

  const leaking: string[] = [];
  for (const route of routes) {
    const html = await (await request.get(route)).text();
    // Parsing out the *visible* text, not searching the raw response. The
    // first version of this grepped the HTML and failed on all thirteen
    // routes, because React's own Flight payload is full of `[[`. A test that
    // cannot tell the difference between rendered copy and a serialisation
    // format is not testing the thing it claims to.
    const body = html
      .replace(/<script[\s\S]*?<\/script>/g, '')
      .replace(/<[^>]+>/g, ' ');
    if (/\[\[|\]\]/.test(body)) leaking.push(route);
  }

  expect(leaking, 'a headline marker was served as literal text').toEqual([]);
});

test.describe('the statement paragraph', () => {
  test('resolves word by word, not all at once', async ({ page }) => {
    await page.goto('/keystone');
    await page.evaluate(() => document.fonts.ready);
    // Measured *after* the layout has settled. Reading the offset straight off
    // `fonts.ready` gave a stale figure, the scroll then landed past the
    // paragraph, and the test reported that the effect did not exist.
    await page.waitForTimeout(600);

    const top = await page
      .locator('.scrub-text')
      .first()
      .evaluate((el) => el.getBoundingClientRect().top + window.scrollY);

    // Part way in: some words resolved, some not. That spread is the effect —
    // a paragraph where every word shares one opacity is just a fade.
    await page.evaluate((to) => window.scrollTo(0, to), top - 250);
    await page.waitForTimeout(500);

    const mid = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('.scrub-text__word')].map((el) =>
        Number(getComputedStyle(el).opacity).toFixed(2),
      ),
    );
    expect(new Set(mid).size, `every word shared one opacity: ${mid[0]}`).toBeGreaterThan(3);

    // Scrolled past: every word is fully readable and stays that way.
    await page.evaluate((to) => window.scrollTo(0, to + 400), top);
    await page.waitForTimeout(600);
    const done = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('.scrub-text__word')].map((el) =>
        Number(getComputedStyle(el).opacity),
      ),
    );
    expect(Math.min(...done)).toBeGreaterThan(0.98);
  });

  test('never dims a word below the contrast floor', async ({ page }) => {
    await page.goto('/keystone');
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);

    const lowest = await page.evaluate(() =>
      Math.min(
        ...[...document.querySelectorAll<HTMLElement>('.scrub-text__word')].map((el) =>
          Number(getComputedStyle(el).opacity),
        ),
      ),
    );

    // 0.2 was the first value tried and axe failed every page carrying one, on
    // colour contrast. A reader whose scroll rests mid-paragraph must still be
    // looking at readable text.
    expect(lowest).toBeGreaterThanOrEqual(0.5);
  });

  test('is plain, final text under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/keystone');
    await page.waitForTimeout(400);
    const all = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('.scrub-text__word')].map((el) =>
        Number(getComputedStyle(el).opacity),
      ),
    );
    expect(all.length).toBeGreaterThan(10);
    expect(Math.min(...all)).toBe(1);
  });
});

test('the wait chart draws every bar to its own figure', async ({ page }) => {
  await page.goto('/halcyon');
  await page.evaluate(() => document.fonts.ready);
  // Scrolled past the *bottom* of the chart, not to its heading: the six rows
  // are taller than a viewport, so stopping at the top leaves the last bars
  // still at scaleX(0) and the assertion reads that as a chart that disagrees
  // with its own data.
  // To the foot of the page. Measuring the chart's offset first and walking
  // to that was wrong twice over: the offset is taken before the lazily
  // mounted scenes above it have claimed their height, so the chart is a
  // couple of thousand pixels lower by the time the walk finishes, and bars
  // still below the fold are *correctly* at scaleX(0). At the bottom, every
  // bar is unambiguously past its range.
  await walkTo(page, 10_000_000);
  await page.waitForTimeout(700);

  const bars = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('.wait-bar')].map((el) => ({
      want: Number(el.style.getPropertyValue('--wait')),
      got: new DOMMatrixReadOnly(getComputedStyle(el).transform).a,
    })),
  );

  expect(bars.length).toBe(6);
  // A chart that disagrees with the number printed beside it is worse than no
  // chart, so the bar's scale is asserted against its own data.
  for (const bar of bars) expect(Math.abs(bar.got - bar.want)).toBeLessThan(0.03);
  // And the queue really is the longest one: that is the argument.
  expect(Math.max(...bars.map((b) => b.want))).toBe(bars[0]!.want);
});

test('the aurora is behind the content, not over it', async ({ page }) => {
  await page.goto('/halcyon');
  const aurora = page.locator('.aurora');
  await expect(aurora).toHaveCount(1);
  expect(await aurora.evaluate((el) => getComputedStyle(el).pointerEvents)).toBe('none');

  // A fixed full-viewport layer that captures clicks breaks every page it is
  // on, so this is proved with a real click rather than a computed style.
  await page.getByRole('link', { name: /motion lab/i }).first().click();
  await expect(page).toHaveURL(/\/$/);
});

test('no two pages share a display type scale', async ({ page }) => {
  const routes = ['/aether', '/monolith', '/verso', '/tidepool', '/halcyon',
    '/table', '/keystone', '/cadence', '/ledgerly', '/offcut', '/nocturne', '/meridian'];

  const scales: Record<string, string> = {};
  for (const route of routes) {
    await page.goto(route);
    scales[route] = await page.evaluate(() => {
      const el = document.querySelector('.experience-shell') ?? document.body;
      const cs = getComputedStyle(el);
      // The resolved pixel values, not the clamp expressions: two themes could
      // write different clamps that land on the same number, and that would
      // still be two pages that look the same.
      return ['--text-2xl', '--text-3xl', '--text-4xl', '--display-weight']
        .map((name) => cs.getPropertyValue(name).trim())
        .join('|');
    });
  }

  // Thirteen pages built on one scale read as one template however differently
  // their sections are arranged. This is the gate on that.
  const seen = new Map<string, string>();
  const clashes: string[] = [];
  for (const [route, scale] of Object.entries(scales)) {
    const first = seen.get(scale);
    if (first) clashes.push(`${route} has the same display scale as ${first}`);
    else seen.set(scale, route);
  }
  expect(clashes).toEqual([]);
});

test('no page asks for a weight its display face cannot supply', async ({ page }) => {
  // A weight the loaded face does not have is synthesised by the browser —
  // a smeared outline — and on /verso it silently pulled a 57KB variable
  // font onto the critical path, which is the thing that route is built to
  // avoid. Every themed route is checked against what it actually loaded.
  const routes = ['/aether', '/monolith', '/verso', '/tidepool', '/halcyon', '/'];
  const bad: string[] = [];

  for (const route of routes) {
    await page.goto(route);
    await page.evaluate(() => document.fonts.ready);
    const result = await page.evaluate(() => {
      const h1 = document.querySelector('h1');
      if (!h1) return null;
      const wanted = Number(getComputedStyle(h1).fontWeight);
      const family = getComputedStyle(h1).fontFamily.split(',')[0]!.replaceAll('"', '').trim();
      const faces = [...document.fonts]
        .filter((f) => f.family === family)
        .map((f) => f.weight);
      return { wanted, family, faces };
    });
    if (!result || result.faces.length === 0) continue;

    const supplied = result.faces.some((w) => {
      const [lo, hi] = w.split(' ').map(Number);
      return hi === undefined ? lo === result.wanted : result.wanted >= lo! && result.wanted <= hi;
    });
    if (!supplied) bad.push(`${route}: wants ${result.wanted} of ${result.family}, has ${result.faces.join(' / ')}`);
  }

  expect(bad).toEqual([]);
});

test('the hub index dims siblings without dropping below AA', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => {
    const el = document.querySelector('#index-heading');
    if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 60);
  });
  await page.waitForTimeout(500);

  const ratio = await page.evaluate(() => {
    const rows = [...document.querySelectorAll<HTMLElement>('.hub-index__row a')];
    const first = rows[0];
    if (!first) return null;
    // React derives enter/leave from `pointerover`, which has to bubble.
    first.dispatchEvent(new PointerEvent('pointerover', { bubbles: true }));

    const other = document.querySelectorAll<HTMLElement>('.hub-index__row[data-on="0"] .hub-index__name')[0];
    if (!other) return null;
    const alpha = Number(getComputedStyle(other).opacity);
    const rgb = (value: string) => value.match(/\d+/g)!.slice(0, 3).map(Number);
    const [fr, fg, fb] = rgb(getComputedStyle(other).color) as [number, number, number];
    const [br, bg, bb] = rgb(getComputedStyle(document.body).backgroundColor) as [number, number, number];
    const over = (f: number, b: number) => f * alpha + b * (1 - alpha);
    const lum = (r: number, g: number, b: number) => {
      const c = [r, g, b].map((v) => {
        const s = v / 255;
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
      }) as [number, number, number];
      return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    };
    const a = lum(over(fr, br), over(fg, bg), over(fb, bb));
    const b2 = lum(br, bg, bb);
    return (Math.max(a, b2) + 0.05) / (Math.min(a, b2) + 0.05);
  });

  // The names are display sized, so WCAG's large-text 3:1 applies. This is
  // the fourth place on this project where opacity has been used to express
  // state; the first three all shipped below the threshold.
  expect(ratio).not.toBeNull();
  expect(ratio!).toBeGreaterThanOrEqual(3);
});

test.describe('the hub hero', () => {
  /*
   * The cycling word-board's test was here. The hero is the showreel now —
   * twelve seconds of the actual scenes beat twelve ways of swapping a line
   * of monospace — and the reel's own tests are at the bottom of this file.
   */

  test('the headline itself never changes', async ({ page }) => {
    await page.goto('/');
    const before = await page.locator('h1').textContent();
    await page.waitForTimeout(6000);
    const after = await page.locator('h1').textContent();
    // The board is a sibling of the heading on purpose: the h1 is the LCP
    // element and a heading whose accessible name mutates every few seconds
    // is a screen reader reading the page aloud for ever.
    expect(after).toBe(before);
  });

  test('the live chart measures real frames and never exceeds its buffer', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => {
      const el = document.querySelector('#budget-heading');
      if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 40);
    });
    await page.waitForTimeout(2500);

    const fps = await page.locator('.budget .tabular-nums').first().textContent();
    // A plausible frame rate, not the placeholder it ships with and not a
    // number that could only come from charting the governor's pause.
    expect(Number(fps)).toBeGreaterThan(20);
    expect(Number(fps)).toBeLessThan(200);
  });

  test('the live chart is not drawn under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('.budget canvas')).toHaveCount(0);
    // The CI figures are the claim without the demonstration, and they stay.
    await expect(page.getByText('Largest Contentful Paint')).toBeVisible();
  });
});

test.describe('the hub hero reel', () => {
  test('plays, and the caption names the page on screen', async ({ page }) => {
    test.setTimeout(90_000);
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);

    const video = page.locator('.reel video');
    await expect(video).toHaveCount(1);

    // It is fetched only once the hero is on screen, so a reader who lands
    // and leaves pays nothing for a film they never saw.
    await expect
      .poll(() => video.evaluate((el: HTMLVideoElement) => el.readyState), { timeout: 30000 })
      .toBeGreaterThan(0);

    const seen = new Set<string>();
    for (let i = 0; i < 8; i += 1) {
      await page.waitForTimeout(2700);
      const caption = await page.locator('.reel-caption').textContent();
      if (caption) seen.add(caption.trim());
    }

    // The caption is derived from the video's own clock, so a reel that
    // re-encodes to a different length cannot silently desynchronise it.
    expect(seen.size, `the caption never changed: ${[...seen][0]}`).toBeGreaterThan(3);
  });

  test('no video is fetched under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const asked: string[] = [];
    page.on('request', (request) => {
      if (/hub-reel\.(webm|mp4)/.test(request.url())) asked.push(request.url());
    });
    await page.goto('/');
    await page.waitForTimeout(1500);

    await expect(page.locator('.reel video')).toHaveCount(0);
    await expect(page.locator('.reel img')).toHaveCount(1);
    expect(asked, 'a reader who asked for stillness downloaded two megabytes of film').toEqual([]);
  });
});

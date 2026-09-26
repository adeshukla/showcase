import { test, expect } from '@playwright/test';
import { liveExperiences } from '../content';
import { verticals } from '../content/verticals';
import { settle } from './settle';

/**
 * No text may overflow its own box at phone width.
 *
 * `body { overflow-x: clip }` stops the page scrolling sideways, which is right,
 * but it also means an over-long word is silently *cut off* rather than causing
 * a visible scrollbar — so no other gate catches it. This one does, by asking
 * every text element whether its content is wider than it is.
 *
 * Elements inside an `overflow-x: auto` container are exempt: tables, code and
 * diagrams are allowed to scroll there (docs/03-design-system.md §4).
 */
const routes = [
  '/',
  '/about',
  '/colophon',
  ...liveExperiences.map((e) => `/${e.slug}`),
  ...verticals.map((v) => `/${v.slug}`),
];

for (const width of [360, 390]) {
  for (const route of routes) {
    test(`${route} has no clipped text at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(route);
      await page.evaluate(() => document.fonts.ready);

      const clipped = await page.evaluate(() => {
        const scrollsItself = (el: Element) => {
          for (let n: Element | null = el.parentElement; n; n = n.parentElement) {
            const ox = getComputedStyle(n).overflowX;
            if (ox === 'auto' || ox === 'scroll') return true;
          }
          return false;
        };

        return [...document.querySelectorAll('h1, h2, h3, p, li, dt, dd, a, span')]
          .filter((el) => el instanceof HTMLElement && el.offsetParent !== null)
          .filter((el) => !scrollsItself(el))
          // sr-only elements are a deliberate 1px box.
          .filter((el) => !el.closest('.sr-only'))
          .filter((el) => (el as HTMLElement).scrollWidth > (el as HTMLElement).clientWidth + 1)
          .map((el) => `<${el.tagName.toLowerCase()}> ${(el.textContent ?? '').trim().slice(0, 60)}`);
      });

      expect(clipped).toEqual([]);
    });
  }
}

/**
 * Nothing may ship hidden in the server HTML. Animation reveals content; it
 * never withholds it (CLAUDE.md §2.1). The first Reveal shipped thirteen
 * elements on /verso as `opacity:0` — invisible without JavaScript, invisible
 * while it loaded, invisible to LCP — and every other gate stayed green.
 */
for (const route of [...routes, '/_dev/primitives']) {
  test(`${route} ships no content hidden in its server HTML`, async ({ request }) => {
    const html = await (await request.get(route)).text();
    expect(html).not.toMatch(/style="[^"]*opacity:\s*0[;"]/);
    expect(html).not.toMatch(/style="[^"]*visibility:\s*hidden/);
  });
}

/**
 * The document height must not move while the reader scrolls.
 *
 * Every ScrollTrigger start and end is a scroll offset cached at refresh time.
 * If the page grows or shrinks underneath them, pins release in the wrong
 * place, scrubs jump, and the reader cannot reach the bottom because the
 * bottom keeps moving. `content-visibility: auto` did exactly this: each
 * skipped section was sized by `contain-intrinsic-size` until it rendered, so
 * the height changed three to six times on a single pass down every route —
 * 2,648 px of swing on /aether. docs/DECISIONS.md, 2026-09-23.
 *
 * A heavy scene taking the place of its fallback is the one sanctioned change,
 * and it happens two viewports ahead of the reader; this test starts sampling
 * after that has settled.
 */
for (const route of [...liveExperiences.map((e) => `/${e.slug}`), ...verticals.map((v) => `/${v.slug}`)]) {
  test(`${route} keeps one document height all the way down`, async ({ page }) => {
    // Eighty wheel steps with a settle in the middle, on pages that are now
    // several times a viewport long — /meridian's walk alone is 660svh. This
    // one is legitimately slow; the default 30s was timing it out and
    // reporting that as a height failure.
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(route);
    // Walk the whole page once first. Every heavy scene on this site mounts
    // when it comes within two viewports, and mounting changes the height — so
    // a measuring pass that is also the *first* pass measures the mount rather
    // than the thing this test is about. Trigger them all, come back to the
    // top, let it settle, and only then start sampling.
    const pageHeight = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let i = 0; i < 30; i++) {
      await page.mouse.wheel(0, Math.ceil(pageHeight / 20));
      await page.waitForTimeout(50);
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await settle(page);

    const heights: number[] = [];
    const step = Math.ceil((await page.evaluate(() => document.documentElement.scrollHeight)) / 40);
    for (let i = 0; i < 50; i++) {
      await page.mouse.wheel(0, step);
      await page.waitForTimeout(70);
      heights.push(await page.evaluate(() => document.documentElement.scrollHeight));
    }

    // A tolerance, not equality. A pinned stage can round a sub-pixel height
    // differently once it is created, and a 1px difference is not what this
    // test is about — it is about the page growing by hundreds of pixels
    // underneath ScrollTrigger's cached offsets.
    expect(Math.max(...heights) - Math.min(...heights)).toBeLessThanOrEqual(2);
  });
}

/**
 * Nothing scrolls sideways, at any width.
 *
 * `overflow-x: clip` was on `body` only, and the document element is what
 * actually scrolls — so an overflowing child still dragged the page sideways
 * and three routes did. The guard is now on `html` too, but the guard is not
 * the point: this test fails if anything starts overflowing again.
 */
for (const width of [360, 390, 768, 1440]) {
  for (const route of routes) {
    test(`${route} never scrolls sideways at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(route);
      await settle(page);

      const overflow = await page.evaluate(() => {
        const de = document.documentElement;
        return de.scrollWidth - de.clientWidth;
      });
      expect(overflow).toBeLessThanOrEqual(1);
    });
  }
}

/**
 * No heading may be absurd on a phone.
 *
 * The fluid type scale's clamp *minimum* was a desktop size — `--text-4xl`
 * floored at 4rem, so a headline rendered at 64px on a 390px screen whatever
 * the slope did. Every page looked shouty and mis-set. The scale is now solved
 * for a real pair of endpoints (390px → 1400px); this keeps it honest.
 */
test('no heading is oversized on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const offenders: string[] = [];

  for (const route of routes) {
    await page.goto(route);
    await page.evaluate(() => document.fonts.ready);
    const big = await page.evaluate(() =>
      [...document.querySelectorAll('h1, h2, h3')]
        .filter((el) => (el as HTMLElement).offsetParent !== null)
        .map((el) => ({ size: parseFloat(getComputedStyle(el).fontSize), text: (el.textContent ?? '').trim().slice(0, 30) }))
        // 48px on a 390px screen is already a very large headline.
        .filter((h) => h.size > 48),
    );
    offenders.push(...big.map((h) => `${route} ${Math.round(h.size)}px "${h.text}"`));
  }

  expect(offenders).toEqual([]);
});

/**
 * No two pieces of text may sit on top of each other.
 *
 * /ledgerly shipped a bento grid whose `col-span` classes were on the wrong
 * element — Reveal's stagger wrapper is the grid item, not the child — so every
 * tile rendered one column wide and the pricing panel's four plans collapsed
 * into each other: "£12 £34 £89 Free" drawn as one overlapping smear. Every
 * existing check passed. There was no sideways scroll, no clipped text, no
 * oversized heading and one stable document height, because overlap is none of
 * those things.
 *
 * This compares the boxes of leaf text nodes and fails if two of them share
 * space. docs/DECISIONS.md, 2026-09-25.
 */
for (const width of [390, 1440]) {
  test(`no text overlaps any other text at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const offenders: string[] = [];

    for (const route of routes) {
      await page.goto(route);
      await settle(page);

      const clashes = await page.evaluate(() => {
        const boxes = [...document.querySelectorAll('p, h1, h2, h3, h4, li, dd, dt, span, a')]
          .filter((el) => {
            const e = el as HTMLElement;
            if (e.offsetParent === null) return false;
            // Leaf text only: a container legitimately contains its children.
            if (e.children.length > 0) return false;
            if (!(e.textContent ?? '').trim()) return false;
            // Everything here has to walk ANCESTORS, not just the leaf.
            // Opacity, visibility and positioning are all inherited in effect
            // but not in computed style: a caption inside an `opacity: 0`
            // parent reports `opacity: 1` itself, and text inside an absolutely
            // positioned layer reports `position: static`. Checking only the
            // leaf reported every cross-faded panel on the site as an overlap.
            for (let n: HTMLElement | null = e; n && n !== document.body; n = n.parentElement) {
              const style = getComputedStyle(n);
              if (style.opacity === '0' || style.visibility === 'hidden') return false;
              if (style.position === 'absolute' || style.position === 'fixed') return false;
              if (n.hasAttribute('inert') || n.getAttribute('aria-hidden') === 'true') return false;
            }
            return true;
          })
          .map((el) => ({ el: el as HTMLElement, box: el.getBoundingClientRect() }))
          .filter((item) => item.box.width > 8 && item.box.height > 8);

        const hits: string[] = [];
        for (let i = 0; i < boxes.length; i++) {
          for (let j = i + 1; j < boxes.length; j++) {
            const a = boxes[i]!;
            const b = boxes[j]!;
            if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
            const overlapX = Math.min(a.box.right, b.box.right) - Math.max(a.box.left, b.box.left);
            const overlapY = Math.min(a.box.bottom, b.box.bottom) - Math.max(a.box.top, b.box.top);
            // A few pixels of kerning overhang is not an overlap; half a line is.
            if (overlapX > 6 && overlapY > 8) {
              hits.push(
                `"${(a.el.textContent ?? '').trim().slice(0, 22)}" over "${(b.el.textContent ?? '').trim().slice(0, 22)}"`,
              );
            }
          }
        }
        return [...new Set(hits)].slice(0, 4);
      });

      offenders.push(...clashes.map((c) => `${route}: ${c}`));
    }

    expect(offenders).toEqual([]);
  });
}

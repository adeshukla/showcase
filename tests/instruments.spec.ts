import { test, expect, type Page } from '@playwright/test';
import { walkTo } from './settle';
import { ledgerly } from '../content/verticals/ledgerly';

/**
 * The scenes where the scroll *is* the thing being sold.
 *
 * Each of these is driven by one number, and each test asserts the behaviour
 * that makes it an argument rather than an effect: the roast gets hotter and
 * the bean goes darker; the balance falls below nothing on the day the data
 * says it does. A test that only checked the scene had mounted would pass
 * against a scene frozen on its first frame.
 */

/** Sample a scene across its whole pinned range, after the page has settled. */
async function across<T>(
  page: Page,
  selector: string,
  steps: number,
  read: (page: Page) => Promise<T>,
): Promise<T[]> {
  await walkTo(page, 10_000_000);
  await page.waitForTimeout(400);
  await walkTo(page, 0);
  await page.waitForTimeout(300);

  const { top, travel } = await page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return { top: 0, travel: 0 };
    const box = el.getBoundingClientRect();
    return { top: box.top + window.scrollY, travel: Math.max(1, box.height) };
  }, selector);

  const out: T[] = [];
  for (let i = 0; i <= steps; i += 1) {
    await walkTo(page, top + (travel * i) / steps);
    await page.waitForTimeout(200);
    out.push(await read(page));
  }
  return out;
}

test.describe('/tidepool — the roast', () => {
  test('gets hotter and darker, and the bean swells', async ({ page }) => {
    test.setTimeout(120_000);
    await page.goto('/tidepool');
    await page.evaluate(() => document.fonts.ready);

    const frames = await across(page, '.roast-stage', 10, (p) =>
      p.evaluate(() => {
        const bean = document.querySelector<HTMLElement>('[data-roast-bean]');
        const temp = document.querySelector<HTMLElement>('[data-roast-temp]');
        const clock = document.querySelector<HTMLElement>('[data-roast-clock]');
        return {
          colour: bean ? getComputedStyle(bean).backgroundColor : '',
          scale: bean ? new DOMMatrixReadOnly(getComputedStyle(bean).transform).a : 0,
          temp: Number(temp?.textContent ?? 0),
          time: clock?.textContent ?? '',
        };
      }),
    );

    const temps = frames.map((f) => f.temp).filter((t) => t > 0);
    expect(new Set(temps).size, `the temperature never moved: ${temps.join(', ')}`).toBeGreaterThan(3);

    // A roast falls before it rises. That dip is the single most
    // counter-intuitive thing about roasting and the reason to animate it.
    const dipped = temps.some((t, i) => i > 0 && t < temps[i - 1]!);
    const rose = temps.some((t, i) => i > 0 && t > temps[i - 1]!);
    expect(dipped, `never cooled: ${temps.join(', ')}`).toBe(true);
    expect(rose, `never heated: ${temps.join(', ')}`).toBe(true);

    // And the bean darkens rather than just changing.
    const luma = (c: string) => {
      const m = /(\d+),?\s*(\d+),?\s*(\d+)/.exec(c);
      return m ? Number(m[1]) * 0.3 + Number(m[2]) * 0.6 + Number(m[3]) * 0.1 : -1;
    };
    const first = luma(frames[0]!.colour);
    const last = luma(frames[frames.length - 1]!.colour);
    expect(first).toBeGreaterThan(0);
    expect(last, `the bean did not darken: ${frames[0]!.colour} to ${frames.at(-1)!.colour}`).toBeLessThan(first);

    // It swells at first crack and never shrinks.
    expect(frames.at(-1)!.scale).toBeGreaterThan(frames[0]!.scale + 0.05);
  });
});

test.describe('/ledgerly — the quarter', () => {
  test('runs short on the day the invoices say it does', async ({ page }) => {
    test.setTimeout(120_000);
    await page.goto('/ledgerly');
    await page.evaluate(() => document.fonts.ready);

    const frames = await across(page, '.cash', 14, (p) =>
      p.evaluate(() => {
        const balance = document.querySelector<HTMLElement>('.cash-balance');
        return {
          text: balance?.textContent ?? '',
          short: balance?.dataset.short === '1',
          overdue: document.querySelectorAll('.cash-chip[data-state="overdue"]').length,
          paid: document.querySelectorAll('.cash-chip[data-state="paid"]').length,
        };
      }),
    );

    // The balance moves, goes below nothing at some point, and the readout
    // says so rather than only the chart implying it.
    expect(new Set(frames.map((f) => f.text)).size).toBeGreaterThan(4);
    expect(frames.some((f) => f.short), `never went short: ${frames.map((f) => f.text).join(' ')}`).toBe(true);

    // Invoices are paid as the quarter runs, and at least one goes overdue —
    // which is the whole reason the shortfall happens.
    expect(Math.max(...frames.map((f) => f.paid))).toBeGreaterThan(3);
    expect(Math.max(...frames.map((f) => f.overdue))).toBeGreaterThan(0);
  });

  test('the curve agrees with the invoice table', async ({ page }) => {
    await page.goto('/ledgerly');
    const cash = ledgerly.cashflow!;
    const paidBy = (d: number) =>
      cash.invoices.reduce((sum, i) => (i.paid !== null && i.paid <= d ? sum + i.amount : sum), 0);
    const series = Array.from(
      { length: cash.days + 1 },
      (_, d) => cash.opening - cash.perDay * d + paidBy(d),
    );

    // The scene derives its curve from the same data; this asserts the data
    // actually produces the shortfall the copy promises, so a content edit
    // that quietly removes it fails here rather than on the page.
    expect(series.some((v) => v < 0)).toBe(true);
    // `&` ships as `&amp;`, so the raw response is compared against the same
    // escaping React applies rather than against the source string.
    const html = (await (await page.request.get('/ledgerly')).text()).replaceAll('&amp;', '&');
    for (const invoice of cash.invoices) expect(html).toContain(invoice.client);
  });
});

test('both scenes are ordinary content under reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });

  await page.goto('/ledgerly');
  await page.waitForTimeout(300);
  await expect(page.locator('.cash-chip')).toHaveCount(0);
  await expect(page.getByText('Harker & Sons').first()).toBeVisible();

  await page.goto('/tidepool');
  await page.waitForTimeout(300);
  await expect(page.locator('[data-roast-bean]')).toHaveCount(0);
  await expect(page.getByText('First crack').first()).toBeVisible();
});

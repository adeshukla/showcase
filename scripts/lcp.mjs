#!/usr/bin/env node
/**
 * LCP, CLS and the first paint for one route, on a throttled profile.
 *
 *   node scripts/lcp.mjs http://localhost:PORT /table
 *
 * `pnpm perf:local` is the number that goes in a PR body, but chrome-launcher
 * cannot delete its own temp profile on Windows and takes the run down with an
 * EPERM. This is the same measurement from Playwright, which is already here.
 */
import { chromium } from '@playwright/test';

const [base, route = '/'] = process.argv.slice(2);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 412, height: 915 } });
// `getEntriesByType('largest-contentful-paint')` returns nothing unless an
// observer asked for the buffer, so the observer is installed before any
// document script runs.
await page.addInitScript(() => {
  const w = window;
  w.__lcp = 0;
  w.__cls = 0;
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) w.__lcp = e.startTime;
  }).observe({ type: 'largest-contentful-paint', buffered: true });
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) if (!e.hadRecentInput) w.__cls += e.value;
  }).observe({ type: 'layout-shift', buffered: true });
});

const cdp = await page.context().newCDPSession(page);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await cdp.send('Network.enable');
await cdp.send('Network.emulateNetworkConditions', {
  offline: false,
  latency: 150,
  downloadThroughput: (1.6 * 1024 * 1024) / 8,
  uploadThroughput: (750 * 1024) / 8,
});

await page.goto(`${base}${route}`, { waitUntil: 'load' });
await page.waitForTimeout(4000);

const metrics = await page.evaluate(() => {
  const fcp = performance.getEntriesByName('first-contentful-paint')[0];
  return {
    fcp: Math.round(fcp?.startTime ?? -1),
    lcp: Math.round(window.__lcp ?? -1),
    cls: Number((window.__cls ?? 0).toFixed(4)),
  };
});

console.log(route, JSON.stringify(metrics));
await browser.close();

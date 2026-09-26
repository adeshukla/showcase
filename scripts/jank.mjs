#!/usr/bin/env node
/**
 * Frame timing during a real scroll, which is the number nobody was measuring.
 *
 *   node scripts/jank.mjs <baseURL> <route> [cpuThrottle]
 *
 * LCP says how fast the page arrives. It says nothing about whether scrolling
 * it is smooth, and "the site lags" is a complaint about the second thing.
 */
import { chromium } from '@playwright/test';

const [base, route = '/', rate = '4'] = process.argv.slice(2);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const cdp = await page.context().newCDPSession(page);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: Number(rate) });

await page.goto(`${base}${route}`, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(1500);

const result = await page.evaluate(
  () =>
    new Promise((resolve) => {
      const frames = [];
      const longTasks = [];
      try {
        new PerformanceObserver((l) => {
          for (const e of l.getEntries()) longTasks.push(Math.round(e.duration));
        }).observe({ type: 'longtask', buffered: false });
      } catch {
        /* not supported */
      }

      let last = performance.now();
      let travelled = 0;
      const step = () => {
        const now = performance.now();
        frames.push(now - last);
        last = now;
        window.scrollBy(0, 40);
        travelled += 40;
        if (travelled < 9000 && window.scrollY + window.innerHeight < document.documentElement.scrollHeight - 5) {
          requestAnimationFrame(step);
        } else {
          frames.sort((a, b) => a - b);
          resolve({
            frames: frames.length,
            p50: Math.round(frames[Math.floor(frames.length * 0.5)]),
            p95: Math.round(frames[Math.floor(frames.length * 0.95)]),
            worst: Math.round(frames.at(-1)),
            over50ms: frames.filter((f) => f > 50).length,
            longTasks: longTasks.length,
            longestTask: longTasks.length ? Math.max(...longTasks) : 0,
          });
        }
      };
      requestAnimationFrame(step);
    }),
);

console.log(`${route.padEnd(12)} ${JSON.stringify(result)}`);
await browser.close();

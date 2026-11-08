/**
 * LCP / CLS / INP sweep over every route, 3 runs each, median.
 *
 *   BASE=https://showcase.devstash.me PROFILE=mobile RUNS=3 node scripts/perf-audit/inp-sweep.mjs
 *   GPU=1 PROFILE=desktop ROUTES=/,/monolith node scripts/perf-audit/inp-sweep.mjs
 *
 * PROFILE=mobile is 412px, 4x CPU, 1.6 Mbps / 150 ms. PROFILE=desktop is
 * unthrottled. GPU=1 launches headed Chromium with ANGLE/D3D11 (Windows) so
 * WebGL is on a real GPU: headless software WebGL inflates the hub and
 * /monolith INP by seconds and is not a measurement.
 *
 * INP is synthetic: it scrolls with the wheel, clicks around, tabs, and
 * clicks buttons, then takes the ~98th percentile event duration. Run from
 * the repo root (Playwright is resolved from its node_modules).
 * Pass ROUTES as an env var, not argv: Git Bash rewrites a bare "/" into a path.
 */
import { createRequire } from 'node:module';
const require = createRequire(process.cwd() + '/package.json');
const { chromium } = require('@playwright/test');

const base = process.env.BASE ?? 'https://showcase.devstash.me';
const routes = ['/', '/aether', '/monolith', '/verso', '/tidepool', '/halcyon', '/table', '/keystone', '/cadence', '/ledgerly', '/offcut', '/nocturne', '/meridian', '/wheelhouse', '/quoin', '/murmur', '/coldset', '/cairn'];
const extra = (process.env.ROUTES ?? '').split(',').filter(Boolean);
const list = extra.length ? extra : routes;
const profile = process.env.PROFILE ?? 'mobile';
const RUNS = Number(process.env.RUNS ?? 3);

const median = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];

async function once(browser, route) {
  const mobile = profile === 'mobile';
  const ctx = await browser.newContext({
    viewport: mobile ? { width: 412, height: 915 } : { width: 1440, height: 900 },
    deviceScaleFactor: mobile ? 2.6 : 1,
    hasTouch: false,
  });
  const page = await ctx.newPage();
  await page.addInitScript(() => {
    const w = window;
    w.__lcp = 0; w.__cls = 0; w.__inp = 0; w.__evt = [];
    new PerformanceObserver((l) => { for (const e of l.getEntries()) w.__lcp = e.startTime; })
      .observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) w.__cls += e.value; })
      .observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) if (e.interactionId) w.__evt.push(e.duration);
    }).observe({ type: 'event', durationThreshold: 16, buffered: true });
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) w.__lt = (w.__lt || 0) + Math.max(0, e.duration - 50);
    }).observe({ type: 'longtask', buffered: true });
  });
  const cdp = await ctx.newCDPSession(page);
  if (mobile) {
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false, latency: 150,
      downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8,
    });
  }
  await page.goto(base + route, { waitUntil: 'load', timeout: 90000 });
  await page.waitForTimeout(3500);
  const first = await page.evaluate(() => ({
    fcp: Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? -1),
    lcp: Math.round(window.__lcp),
    cls0: window.__cls,
  }));
  // interactions: scroll through page with wheel, click in the page at spots, keyboard
  const vp = page.viewportSize();
  for (let i = 0; i < 8; i++) {
    await page.mouse.move(vp.width / 2, vp.height / 2);
    await page.mouse.wheel(0, vp.height * 0.8);
    await page.waitForTimeout(350);
    // click a non-navigating spot (body text region) – avoid leaving page
    await page.mouse.click(vp.width * (0.15 + 0.1 * (i % 6)), vp.height * (0.3 + 0.05 * (i % 5))).catch(() => {});
    await page.waitForTimeout(250);
  }
  for (let i = 0; i < 6; i++) { await page.keyboard.press('Tab'); await page.waitForTimeout(120); }
  // click buttons that are not links
  const btns = await page.$$('button:not([disabled])');
  for (const b of btns.slice(0, 6)) {
    await b.click({ timeout: 1500 }).catch(() => {});
    await page.waitForTimeout(250);
  }
  if (page.url() !== base + route && !page.url().startsWith(base + route)) {
    // navigated away; fine
  }
  await page.waitForTimeout(800);
  const end = await page.evaluate(() => ({
    cls: Number(window.__cls.toFixed(4)),
    inp: window.__evt.length ? Math.round([...window.__evt].sort((a, b) => a - b)[Math.max(0, Math.ceil(window.__evt.length * 0.98) - 1)]) : 0,
    n: window.__evt.length,
    tbtish: Math.round(window.__lt || 0),
  }));
  await ctx.close();
  return { ...first, ...end };
}

const browser = await chromium.launch(process.env.GPU ? { headless: false, args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11'] } : {});
const rows = [];
for (const r of list) {
  const runs = [];
  for (let i = 0; i < RUNS; i++) {
    try { runs.push(await once(browser, r)); } catch (e) { console.error(r, 'ERR', e.message.slice(0, 80)); }
  }
  if (!runs.length) continue;
  const row = {
    route: r,
    fcp: median(runs.map((x) => x.fcp)),
    lcp: median(runs.map((x) => x.lcp)),
    lcpMax: Math.max(...runs.map((x) => x.lcp)),
    cls: Math.max(...runs.map((x) => x.cls)),
    inp: median(runs.map((x) => x.inp)),
    inpMax: Math.max(...runs.map((x) => x.inp)),
    n: median(runs.map((x) => x.n)),
    lt: median(runs.map((x) => x.tbtish)),
  };
  rows.push(row);
  console.log(profile, JSON.stringify(row));
}
await browser.close();

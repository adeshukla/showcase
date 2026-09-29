#!/usr/bin/env node
/**
 * A screen recording of one route, scrolled and operated like a reader.
 *
 *   node scripts/walkthrough.mjs <baseURL> <route> <out.mp4> [width] [height]
 *
 * This exists because a contact sheet of viewport screenshots cannot show a
 * single frame of motion, and three rounds of review were spent judging
 * animated pages from stills. Everything here is a real browser scrolling a
 * real build: the scroll is eased rather than jumped so scrubbed scenes get
 * the frames they would get from a hand, and `drive` lets a page's own
 * controls be clicked mid-recording so interactive sections show what they
 * do rather than what they look like.
 */
import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { mkdtemp, rm, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import ffmpeg from 'ffmpeg-static';

const [base, route, out, width = '1440', height = '900'] = process.argv.slice(2);
const W = Number(width);
const H = Number(height);

/** Per-route: things to click, at the scroll offset where they make sense. */
const DRIVE = {
  '/coldset': [
    { at: 0.30, label: 'Rider height', type: 'slider', to: ['193', '166', '178'] },
    { at: 0.44, label: 'Touring', type: 'press' },
    { at: 0.46, label: 'Track', type: 'press' },
    { at: 0.48, label: 'Gravel', type: 'press' },
    { at: 0.76, label: 'CS-9 stainless', type: 'press' },
    { at: 0.78, label: 'CS-6 oversize', type: 'press' },
    { at: 0.88, label: 'Racing green', type: 'press' },
    { at: 0.90, label: 'Post box', type: 'press' },
  ],
};

const dir = await mkdtemp(join(tmpdir(), 'walk-'));
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: W, height: H },
  recordVideo: { dir, size: { width: W, height: H } },
});
const page = await context.newPage();
await page.goto(`${base}${route}`, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(1800);

const total = await page.evaluate(
  () => document.documentElement.scrollHeight - window.innerHeight,
);
const steps = 280;
const actions = [...(DRIVE[route] ?? [])];

for (let i = 0; i <= steps; i += 1) {
  const frac = i / steps;
  await page.evaluate((y) => window.scrollTo(0, y), Math.round(total * frac));

  while (actions.length > 0 && actions[0].at <= frac) {
    const action = actions.shift();
    try {
      if (action.type === 'press') {
        await page.getByRole('button', { name: action.label }).first().click({ timeout: 2500 });
        await page.waitForTimeout(650);
      } else {
        const slider = page.getByRole('slider', { name: action.label }).first();
        for (const v of action.to) {
          await slider.fill(v, { timeout: 2500 });
          await page.waitForTimeout(420);
        }
      }
    } catch {
      // A control that is not on this build should not end the recording.
    }
  }

  await page.waitForTimeout(24);
}
await page.waitForTimeout(900);

await context.close();
await browser.close();

const [file] = (await readdir(dir)).filter((f) => f.endsWith('.webm'));
await new Promise((resolve, reject) => {
  const proc = spawn(
    ffmpeg,
    [
      '-y',
      '-i',
      join(dir, file),
      '-vf',
      `scale=${W}:-2:flags=lanczos`,
      '-c:v',
      'libx264',
      '-preset',
      'slow',
      '-crf',
      '26',
      '-pix_fmt',
      'yuv420p',
      '-movflags',
      '+faststart',
      out,
    ],
    { stdio: 'ignore' },
  );
  proc.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg ${code}`))));
});
await rm(dir, { recursive: true, force: true });
console.log(out);

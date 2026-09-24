#!/usr/bin/env node
/**
 * Renders /aether's product film: a real 3D turntable, 90 frames, from
 * scripts/render/aether-scene.html.
 *
 *   node scripts/render-aether-sequence.mjs [--frames 90] [--portrait]
 *
 * Writes the same paths the placeholder used, so nothing in the app changes:
 *   public/sequences/aether/desktop/frame-0001.webp …   (1600×900)
 *   public/sequences/aether/mobile/frame-0001.webp  …   (800×450)
 *   public/img/aether/poster.webp                        (three-quarter view)
 *
 * With --portrait it renders the phone set instead, re-framed rather than
 * cropped — the camera comes in so the shoe fills a tall frame:
 *   public/sequences/aether/portrait/frame-0001.webp …  (560×1120)
 *
 * Why rendered rather than filmed: free stock has no locked-off product
 * turntable — every sneaker clip has a person in it, and free licences carry no
 * model release. Rendering gives exactly the frame count the scroll maths
 * wants, in lighting shared with the poster (docs/11-asset-sourcing.md §2).
 *
 * Two attempts at modelling the shoe procedurally are in the git history; both
 * read as a blob. The mesh is CC-BY (Poly by Google via Poly Pizza) and is
 * never served to the browser — only these rendered frames are.
 */
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const ROOT = process.cwd();
/** The source mesh: Poly by Google via Poly Pizza, CC-BY. `raw/` is not
 *  committed, so fetch it if it is missing — this script has to work from a
 *  clean clone. Attribution lives in content/credits.ts and on /colophon. */
const MODEL_URL = 'https://static.poly.pizza/adc3db5f-4ca5-475e-885a-d118bc7c608b.glb';
const MODEL_PATH = 'raw/aether/sneakers.glb';
const FRAMES = Number(process.argv.find((a) => a.startsWith('--frames'))?.split('=')[1] ?? 90);
const PORTRAIT = process.argv.includes('--portrait');
/** One macro still for the materials section, from the same scene and the same
 *  lighting as the turntable — so it reads as the same object, which a stock
 *  photograph of somebody else's shoe would not. */
const MACRO = process.argv.includes('--macro');
const SIZE = MACRO
  ? { width: 1600, height: 1200 }
  : PORTRAIT
    ? { width: 560, height: 1120 }
    : { width: 1600, height: 900 };
const PORT = 4317;

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript' };

// A static server, so the page can import the project's own pinned three.js
// rather than a CDN copy that might drift.
const server = createServer(async (req, res) => {
  try {
    const path = join(ROOT, normalize(decodeURI((req.url ?? '/').split('?')[0])).replace(/^(\.\.[/\\])+/, ''));
    const body = await readFile(path);
    res.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404).end('not found');
  }
});
await new Promise((resolve) => server.listen(PORT, resolve));

if (!existsSync(MODEL_PATH)) {
  console.log(`Fetching the source mesh → ${MODEL_PATH}`);
  await mkdir('raw/aether', { recursive: true });
  const res = await fetch(MODEL_URL);
  if (!res.ok) throw new Error(`model download failed: ${res.status}`);
  await writeFile(MODEL_PATH, Buffer.from(await res.arrayBuffer()));
}

const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const page = await browser.newPage({ viewport: SIZE });
page.on('pageerror', (e) => console.error('page error:', e.message));

await page.goto(
  `http://localhost:${PORT}/scripts/render/aether-scene.html${MACRO ? '?macro' : PORTRAIT ? '?portrait' : ''}`,
);
await page.waitForFunction(() => window.sceneReady === true, null, { timeout: 30_000 });

await mkdir(`public/sequences/aether/${PORTRAIT ? 'portrait' : 'desktop'}`, { recursive: true });
if (!PORTRAIT) await mkdir('public/sequences/aether/mobile', { recursive: true });
await mkdir('public/img/aether', { recursive: true });

const pad = (n) => String(n).padStart(4, '0');

if (MACRO) {
  const dataUrl = await page.evaluate(() => window.renderFrame(0, 1));
  const png = Buffer.from(dataUrl.split(',')[1], 'base64');
  await sharp(png).webp({ quality: 86 }).toFile('public/img/aether/macro-upper.webp');
  await browser.close();
  server.close();
  console.log('✓ macro still → public/img/aether/macro-upper.webp');
  process.exit(0);
}

for (let i = 0; i < FRAMES; i++) {
  const dataUrl = await page.evaluate(([index, total]) => window.renderFrame(index, total), [i, FRAMES]);
  const png = Buffer.from(dataUrl.split(',')[1], 'base64');

  if (PORTRAIT) {
    await sharp(png).webp({ quality: 78 }).toFile(`public/sequences/aether/portrait/frame-${pad(i + 1)}.webp`);
  } else {
    await sharp(png).webp({ quality: 82 }).toFile(`public/sequences/aether/desktop/frame-${pad(i + 1)}.webp`);
    await sharp(png).resize(800).webp({ quality: 78 }).toFile(`public/sequences/aether/mobile/frame-${pad(i + 1)}.webp`);

    // A three-quarter view makes the best still.
    if (i === Math.round(FRAMES * 0.12)) {
      await sharp(png).webp({ quality: 86 }).toFile('public/img/aether/poster.webp');
    }
  }
  if ((i + 1) % 15 === 0) console.log(`  ${i + 1}/${FRAMES}`);
}

await browser.close();
server.close();
console.log(`✓ ${FRAMES} rendered frames + poster. Now: pnpm frames --measure public/sequences/aether/desktop`);

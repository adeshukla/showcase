#!/usr/bin/env node
/**
 * sharp batch. docs/06-asset-pipeline.md §4.
 *
 *   pnpm images --in raw/ --out public/img/ --widths 640,1024,1600 --format webp
 *
 * Emits `<name>-<width>.<format>` — a srcset-ready set — and prints the
 * intrinsic dimensions of the largest output so they can be pasted straight
 * into the `next/image` call, which is what keeps CLS at zero.
 */
import { mkdir, readdir, stat } from 'node:fs/promises';
import { basename, extname, join } from 'node:path';
import sharp from 'sharp';

const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? fallback : args[i + 1];
};

const inDir = flag('in', 'raw');
const outDir = flag('out', 'public/img');
const widths = flag('widths', '640,1024,1600').split(',').map(Number);
const format = flag('format', 'webp');
const quality = Number(flag('quality', '82'));

const SOURCES = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.tif', '.tiff']);

const entries = await readdir(inDir).catch(() => {
  console.error(`No such directory: ${inDir}`);
  process.exit(1);
});

await mkdir(outDir, { recursive: true });

let count = 0;
for (const entry of entries) {
  if (!SOURCES.has(extname(entry).toLowerCase())) continue;

  const src = join(inDir, entry);
  if (!(await stat(src)).isFile()) continue;

  const name = basename(entry, extname(entry));
  const meta = await sharp(src).metadata();
  const largest = Math.min(Math.max(...widths), meta.width ?? Infinity);

  for (const width of widths) {
    if (meta.width && width > meta.width) continue;
    const out = join(outDir, `${name}-${width}.${format}`);
    await sharp(src).resize({ width }).toFormat(format, { quality }).toFile(out);
    count++;
  }

  const ratio = meta.width && meta.height ? meta.height / meta.width : 0;
  console.log(
    `${name}  →  ${widths.filter((w) => !meta.width || w <= meta.width).join(', ')}   ` +
      `next/image: width={${largest}} height={${Math.round(largest * ratio)}}`,
  );
}

console.log(`\n✓ wrote ${count} file(s) to ${outDir}`);
console.log('  Add the content/credits.ts entry in the same commit, then: pnpm check:credits');

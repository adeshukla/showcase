#!/usr/bin/env node
/**
 * Fails if any file under public/ is not covered by an entry in
 * content/credits.ts. docs/06-asset-pipeline.md §1.
 *
 * Run: pnpm check:credits
 */
import { readdir } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const publicDir = join(root, 'public');

/** Files that are never third-party assets. */
const EXEMPT = [/^favicon\.ico$/, /^robots\.txt$/, /^llms\.txt$/, /^site\.webmanifest$/, /(^|\/)\.gitkeep$/];

const SPECIAL = new Set(['.', '+', '^', '$', '{', '}', '(', ')', '|', '[', ']', '\\']);

/** Minimal glob: `**` spans separators, `*` does not, `?` is one character. */
function globToRegExp(glob) {
  let out = '';
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === '*') {
      if (glob[i + 1] === '*') {
        out += '.*';
        i++;
        if (glob[i + 1] === '/') i++;
      } else {
        out += '[^/]*';
      }
    } else if (c === '?') {
      out += '[^/]';
    } else {
      out += SPECIAL.has(c) ? '\\' + c : c;
    }
  }
  return new RegExp('^' + out + '$');
}

async function walk(dir) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return [];
  }
  const files = [];
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(full)));
    else files.push(relative(publicDir, full).split(sep).join('/'));
  }
  return files;
}

const { credits } = await import(pathToFileURL(join(root, 'content/credits.ts')).href);
const patterns = credits.flatMap((c) => c.files.map((f) => ({ id: c.id, re: globToRegExp(f) })));

const files = await walk(publicDir);
const uncredited = files.filter(
  (f) => !EXEMPT.some((re) => re.test(f)) && !patterns.some((p) => p.re.test(f)),
);

const unused = credits
  .filter((c) => c.files.length > 0)
  .filter((c) => !c.files.some((f) => files.some((file) => globToRegExp(f).test(file))))
  .map((c) => c.id);

if (uncredited.length > 0) {
  console.error(`\n✗ ${uncredited.length} file(s) in public/ have no content/credits.ts entry:\n`);
  for (const f of uncredited) console.error(`    public/${f}`);
  console.error('\n  Add the entry in the same commit as the asset (docs/06-asset-pipeline.md §6).\n');
  process.exit(1);
}

if (unused.length > 0) {
  console.warn(`⚠ credits entries matching nothing in public/: ${unused.join(', ')}`);
}

console.log(`✓ credits: ${files.length} file(s) in public/, all accounted for.`);

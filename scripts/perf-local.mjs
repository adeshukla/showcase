#!/usr/bin/env node
/**
 * One route, mobile profile, 3 runs, median. The numbers this prints are what
 * goes in the PR body (docs/07-conventions.md §11.3).
 *
 *   pnpm build && pnpm start        # in another terminal
 *   pnpm perf:local -- --route=/aether
 *
 * Uses the @lhci/cli collector already installed for CI, so the local numbers
 * and the gate numbers come from the same tool.
 */
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';

const routeArg = process.argv.slice(2).find((a) => a.startsWith('--route='));
const route = routeArg ? routeArg.split('=')[1] : '/';
const base = process.env.PERF_BASE_URL ?? 'http://localhost:3000';
const url = `${base}${route}`;
const outDir = '.lighthouseci';

rmSync(outDir, { recursive: true, force: true });

console.log(`Collecting ${url} — mobile profile, 4x CPU, 3 runs...\n`);

// chrome-launcher cannot delete its own temp profile on Windows and takes the
// whole run down with an EPERM when it tries. Set CHROME_DEBUG_PORT and point
// this at a Chrome you started yourself — then no temp profile is created:
//   "C:/Program Files/Google/Chrome/Application/chrome.exe" ^
//     --remote-debugging-port=9222 --headless=new --user-data-dir=%TEMP%/lh-profile
const port = process.env.CHROME_DEBUG_PORT;

// Invoked through node directly rather than `pnpm exec` + shell: a shell on
// Windows/Git-Bash rewrites the trailing slash of the URL into a filesystem path.
const lhci = createRequire(import.meta.url).resolve('@lhci/cli/src/cli.js');

const collect = spawnSync(
  process.execPath,
  [
    lhci,
    'collect',
    `--url=${url}`,
    '--numberOfRuns=3',
    '--config=lighthouserc.json',
    ...(port ? [`--collect.settings.port=${port}`] : []),
  ],
  { stdio: 'inherit' },
);

if (collect.status !== 0) {
  console.error('\nCollection failed. Is `pnpm start` running?');
  process.exit(collect.status ?? 1);
}

const reports = readdirSync(outDir)
  .filter((f) => f.startsWith('lhr-') && f.endsWith('.json'))
  .map((f) => JSON.parse(readFileSync(join(outDir, f), 'utf8')));

const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
};

const pick = (id) => median(reports.map((r) => r.audits[id]?.numericValue ?? 0));
const score = (id) => median(reports.map((r) => (r.categories[id]?.score ?? 0) * 100));

const budgets = {
  LCP: [pick('largest-contentful-paint'), 2500, 'ms'],
  TBT: [pick('total-blocking-time'), 200, 'ms'],
  CLS: [pick('cumulative-layout-shift'), 0.1, ''],
  FCP: [pick('first-contentful-paint'), null, 'ms'],
};

console.log(`\n${url}  (median of ${reports.length} runs)\n`);
for (const [name, [value, cap, unit]] of Object.entries(budgets)) {
  const shown = unit === 'ms' ? Math.round(value) : value.toFixed(3);
  const verdict = cap === null ? '' : value <= cap ? '  ✓' : `  ✗ over ${cap}${unit}`;
  console.log(`  ${name.padEnd(4)} ${String(shown).padStart(7)}${unit}${verdict}`);
}

console.log('');
for (const [label, id, floor] of [
  ['Performance', 'performance', 90],
  ['Accessibility', 'accessibility', 95],
  ['SEO', 'seo', 100],
  ['Best practices', 'best-practices', null],
]) {
  const value = score(id);
  const verdict = floor === null ? '' : value >= floor ? '  ✓' : `  ✗ below ${floor}`;
  console.log(`  ${label.padEnd(15)} ${String(Math.round(value)).padStart(3)}${verdict}`);
}
console.log('');

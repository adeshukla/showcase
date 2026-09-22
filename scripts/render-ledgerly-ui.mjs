#!/usr/bin/env node
/**
 * Renders the product screens for the Ledgerly vertical.
 *
 *   node scripts/render-ledgerly-ui.mjs
 *
 * No stock photograph is right for a SaaS page. The screens on a software
 * product's site are the product, and a photograph of a laptop on a desk is
 * what a company reaches for when it does not want to show one. So these are
 * generated — which is also §0 of docs/11-asset-sourcing.md: where an asset can
 * be generated rather than found, generate it. They are consistent by
 * construction, carry no licence, and can be re-rendered when the palette moves.
 *
 * Writes public/img/ledgerly/screen-*.webp at 1600×900.
 */
import { mkdir, writeFile, rm } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const OUT = 'public/img/ledgerly';
const TMP = `${OUT}/.tmp`;
await mkdir(TMP, { recursive: true });

const INK = '#1a1626';
const PAPER = '#ffffff';
const WASH = '#f6f4fb';
const LINE = '#e3dff0';
const BRAND = '#5b3ad6';
const MUTED = '#6b6480';

/** Rows of a ledger, deterministic so a re-render produces the same screens. */
const LEDGER = [
  ['INV-2041', 'Harbour Press', '12 Mar', '£4,200.00', 'Paid'],
  ['INV-2042', 'Nyeri Supply Co', '14 Mar', '£1,880.00', 'Paid'],
  ['INV-2043', 'Feldspar Studio', '17 Mar', '£9,450.00', 'Overdue'],
  ['INV-2044', 'Ash & Iron', '19 Mar', '£720.00', 'Sent'],
  ['INV-2045', 'Cobblestone Ltd', '21 Mar', '£15,300.00', 'Draft'],
  ['INV-2046', 'Rye Mill', '24 Mar', '£2,640.00', 'Sent'],
  ['INV-2047', 'Halcombe Farm', '26 Mar', '£3,115.00', 'Paid'],
];

const BARS = [38, 52, 44, 61, 58, 73, 66, 81, 77, 94, 88, 100];
const MONTHS = ['A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D', 'J', 'F', 'M'];

const chrome = (title, body) => `
<!doctype html><meta charset="utf-8" />
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{width:1600px;height:900px;background:${WASH};color:${INK};
       font:400 15px/1.5 ui-sans-serif,-apple-system,"Segoe UI",system-ui,sans-serif;
       display:flex;-webkit-font-smoothing:antialiased}
  aside{width:230px;background:${INK};color:#fff;padding:26px 20px;flex:none}
  .logo{display:flex;align-items:center;gap:9px;font-weight:600;letter-spacing:-.01em;margin-bottom:34px}
  .mark{width:22px;height:22px;border-radius:6px;background:${BRAND}}
  nav a{display:block;padding:9px 11px;border-radius:7px;color:#b5aecb;text-decoration:none;font-size:14px;margin-bottom:2px}
  nav a.on{background:rgba(255,255,255,.1);color:#fff}
  main{flex:1;padding:26px 34px;overflow:hidden}
  header{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:24px}
  h1{font-size:25px;font-weight:600;letter-spacing:-.02em}
  .btn{background:${BRAND};color:#fff;border-radius:8px;padding:9px 17px;font-size:14px;font-weight:500}
  .cards{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:22px}
  .card{background:${PAPER};border:1px solid ${LINE};border-radius:12px;padding:16px 18px}
  .card .k{font-size:12px;color:${MUTED};letter-spacing:.04em;text-transform:uppercase}
  .card .v{font-size:27px;font-weight:600;margin-top:7px;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
  .card .d{font-size:12px;color:${BRAND};margin-top:5px}
  .panel{background:${PAPER};border:1px solid ${LINE};border-radius:12px;padding:20px 22px}
  table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}
  th{text-align:left;font-size:11px;letter-spacing:.09em;text-transform:uppercase;color:${MUTED};
     font-weight:500;padding-bottom:11px;border-bottom:1px solid ${LINE}}
  td{padding:13px 0;border-bottom:1px solid ${LINE};font-size:14px}
  .pill{display:inline-block;padding:3px 10px;border-radius:99px;font-size:12px}
  .Paid{background:#e6f6ee;color:#1d6f45}
  .Overdue{background:#fdeaea;color:#a32222}
  .Sent{background:#eceaf8;color:${BRAND}}
  .Draft{background:#f0eef5;color:${MUTED}}
  .chart{display:flex;align-items:flex-end;gap:10px;height:186px;margin-top:16px}
  .chart div{flex:1;background:${BRAND};border-radius:5px 5px 0 0;position:relative;opacity:.9}
  .chart span{position:absolute;bottom:-21px;left:0;right:0;text-align:center;font-size:11px;color:${MUTED}}
  .two{display:grid;grid-template-columns:1.35fr 1fr;gap:14px}
  .big{font-size:44px;font-weight:600;letter-spacing:-.03em;font-variant-numeric:tabular-nums}
</style>
<aside>
  <div class="logo"><div class="mark"></div>Ledgerly</div>
  <nav>
    <a class="${title === 'Overview' ? 'on' : ''}">Overview</a>
    <a class="${title === 'Invoices' ? 'on' : ''}">Invoices</a>
    <a class="${title === 'Cash flow' ? 'on' : ''}">Cash flow</a>
    <a class="${title === 'Chasing' ? 'on' : ''}">Chasing</a>
    <a class="${title === 'Reconcile' ? 'on' : ''}">Reconcile</a>
    <a class="${title === 'Reports' ? 'on' : ''}">Reports</a>
  </nav>
</aside>
<main>
  <header><h1>${title}</h1><div class="btn">New invoice</div></header>
  ${body}
</main>`;

const cards = (items) =>
  `<div class="cards">${items
    .map((c) => `<div class="card"><div class="k">${c[0]}</div><div class="v">${c[1]}</div><div class="d">${c[2]}</div></div>`)
    .join('')}</div>`;

const table = (rows) => `
  <div class="panel"><table>
    <thead><tr><th>Invoice</th><th>Client</th><th>Issued</th><th>Amount</th><th>Status</th></tr></thead>
    <tbody>${rows
      .map(
        (r) =>
          `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td><td><span class="pill ${r[4]}">${r[4]}</span></td></tr>`,
      )
      .join('')}</tbody>
  </table></div>`;

const chart = () => `
  <div class="panel"><div class="k" style="font-size:11px;letter-spacing:.09em;text-transform:uppercase;color:${MUTED}">Collected, 12 months</div>
  <div class="chart">${BARS.map((h, i) => `<div style="height:${h}%"><span>${MONTHS[i]}</span></div>`).join('')}</div>
  <div style="height:16px"></div></div>`;

const SCREENS = [
  ['overview', chrome('Overview', cards([
    ['Outstanding', '£37,305', '+4 this week'],
    ['Overdue', '£9,450', '1 invoice'],
    ['Collected, 30d', '£61,880', '+18%'],
    ['Average days to pay', '21', '−6 vs last quarter'],
  ]) + chart())],
  ['invoices', chrome('Invoices', table(LEDGER))],
  ['cashflow', chrome('Cash flow', `<div class="two">${chart()}<div class="panel">
     <div class="k" style="font-size:11px;letter-spacing:.09em;text-transform:uppercase;color:${MUTED}">Projected, 90 days</div>
     <div class="big" style="margin-top:12px">£128,400</div>
     <div style="color:${MUTED};font-size:13px;margin-top:6px">Assumes every client pays to their own average, not to your terms.</div>
     <div style="height:22px"></div>
     <div class="k" style="font-size:11px;letter-spacing:.09em;text-transform:uppercase;color:${MUTED}">Shortfall risk</div>
     <div class="big" style="margin-top:12px;color:#a32222">Week 6</div>
     <div style="color:${MUTED};font-size:13px;margin-top:6px">Two large invoices land after payroll. Move one and the week clears.</div>
   </div></div>`)],
  ['chasing', chrome('Chasing', cards([
    ['Chased this month', '34', 'Automatically'],
    ['Replied', '29', '85%'],
    ['Escalated to you', '2', 'Both over 60 days'],
    ['Hours saved', '11', 'At 20 min each'],
  ]) + table(LEDGER.slice(0, 5)))],
  ['reports', chrome('Reports', `<div class="two">${table(LEDGER.slice(0, 6))}<div class="panel">
     <div class="k" style="font-size:11px;letter-spacing:.09em;text-transform:uppercase;color:${MUTED}">Ready to file</div>
     <div class="big" style="margin-top:12px">Q1</div>
     <div style="color:${MUTED};font-size:13px;margin-top:6px">Every line reconciled against the bank feed. Nothing needs your attention.</div>
     <div style="height:22px"></div>
     <div class="btn" style="display:inline-block">Export for your accountant</div>
   </div></div>`)],
];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 2 });

for (const [name, html] of SCREENS) {
  await page.setContent(html, { waitUntil: 'load' });
  await writeFile(`${TMP}/${name}.png`, await page.screenshot());
  await sharp(`${TMP}/${name}.png`)
    .resize(1600, 900)
    .webp({ quality: 88 })
    .toFile(`${OUT}/screen-${name}.webp`);
}

await browser.close();
await rm(TMP, { recursive: true, force: true });
console.log(`✓ ${SCREENS.length} product screens → ${OUT}`);

#!/usr/bin/env node
/**
 * Tell Google Search Console and Bing Webmaster Tools that the sitemap changed.
 * Run by .github/workflows/submit-sitemap.yml after every production deploy;
 * `--dry` checks the live sitemap and prints what it would send.
 *
 *   node scripts/submit-sitemap.mjs [--dry]
 *
 * Dependency-free on purpose. The old `…/ping?sitemap=` endpoints are gone
 * (Google 2023, Bing 2022); these are the supported APIs.
 *
 * Secrets (a target with its secrets missing is skipped with a warning):
 *   GSC_SERVICE_ACCOUNT_JSON  service-account key JSON. Add its client_email as
 *                             a user on the property in Search Console
 *                             (Settings > Users and permissions > Full).
 *   GSC_SITE_URL              the property exactly as Search Console lists it:
 *                             `sc-domain:devstash.me` or
 *                             `https://showcase.devstash.me/`.
 *   BING_WEBMASTER_API_KEY    Bing Webmaster Tools > Settings > API access.
 *   BING_SITE_URL             optional; defaults to the site origin.
 */
import { createSign } from 'node:crypto';

const dry = process.argv.includes('--dry');
const origin = process.env.SITE_URL ?? 'https://showcase.devstash.me';
const sitemap = `${origin}/sitemap.xml`;
const env = (k) => process.env[k]?.trim() || '';
const warn = (m) => console.log(`::warning::${m}`);
let failed = false;

// 1. The sitemap must be live and non-empty, or there is nothing to submit.
const res = await fetch(sitemap, { headers: { 'user-agent': 'sitemap-submit' } });
const xml = await res.text();
const urls = (xml.match(/<loc>/g) ?? []).length;
if (!res.ok || urls === 0) {
  console.error(`::error::${sitemap} returned ${res.status} with ${urls} URLs; not submitting.`);
  // Let undici close its sockets first: exiting straight after fetch trips a libuv assertion on Windows.
  await new Promise((r) => setTimeout(r, 100));
  process.exit(1);
}
console.log(`${sitemap}: ${urls} URLs`);

const b64 = (v) => Buffer.from(typeof v === 'string' ? v : JSON.stringify(v)).toString('base64url');

async function googleToken(key) {
  const now = Math.floor(Date.now() / 1000);
  const claims = {
    iss: key.client_email,
    scope: 'https://www.googleapis.com/auth/webmasters',
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3300,
  };
  const unsigned = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64(claims)}`;
  const jwt = `${unsigned}.${createSign('RSA-SHA256').update(unsigned).sign(key.private_key, 'base64url')}`;
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }),
  });
  if (!r.ok) throw new Error(`token ${r.status} ${await r.text()}`);
  return (await r.json()).access_token;
}

async function google() {
  const raw = env('GSC_SERVICE_ACCOUNT_JSON');
  const site = env('GSC_SITE_URL');
  if (!raw || !site) return warn('Google skipped: GSC_SERVICE_ACCOUNT_JSON / GSC_SITE_URL not set.');
  if (dry) return console.log(`Google (dry): PUT sitemap ${sitemap} on ${site}`);
  const token = await googleToken(JSON.parse(raw));
  const url = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(site)}/sitemaps/${encodeURIComponent(sitemap)}`;
  const r = await fetch(url, { method: 'PUT', headers: { authorization: `Bearer ${token}` } });
  if (!r.ok) throw new Error(`Search Console ${r.status} ${await r.text()}`);
  console.log(`Google: submitted ${sitemap} to ${site}`);
}

async function bing() {
  const key = env('BING_WEBMASTER_API_KEY');
  if (!key) return warn('Bing skipped: BING_WEBMASTER_API_KEY not set.');
  const siteUrl = env('BING_SITE_URL') || origin;
  if (dry) return console.log(`Bing (dry): SubmitFeed ${sitemap} for ${siteUrl}`);
  const r = await fetch(`https://ssl.bing.com/webmaster/api.svc/json/SubmitFeed?apikey=${encodeURIComponent(key)}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ siteUrl, feedUrl: sitemap }),
  });
  const body = await r.text();
  if (!r.ok || /"ErrorCode"/.test(body)) throw new Error(`Bing ${r.status} ${body}`);
  console.log(`Bing: submitted ${sitemap} for ${siteUrl}`);
}

// One target failing must not stop the other.
for (const [name, run] of [['Google', google], ['Bing', bing]]) {
  try {
    await run();
  } catch (e) {
    failed = true;
    console.error(`::error::${name} submission failed: ${e.message}`);
  }
}
process.exitCode = failed ? 1 : 0;

# Session handoff

Where the last working session stopped, so the next one (any PC) can resume
without the chat history. **Read this after `CLAUDE.md`.** Newest entry first;
when you finish or abandon an item, update this file in the same commit.

---

## 2026-12-10 — Merged to `main` and deployed to production

- `df436cb` is live on https://showcase.devstash.me (`vercel deploy --prod`; the CLI is not installed globally, use `pnpm dlx vercel@latest`). This includes the Monolith and hub INP fixes, the navigation fix and the SEO changes; the "not deployed" notes below are history.
- Before deploying: build and all 320 Playwright tests passed. After: 20 sitemap URLs, unique titles, canonicals match, templates serve OG images and JSON-LD (`/about` and `/colophon` have neither, as before).
- Open: re-measure INP/LCP on production (mobile profile); connect Vercel to the GitHub repo (pushing still does not deploy).

---

## 2026-12-07 — Home title, title/canonical audit (branch `dev`)

- Home `<title>` is now `site.homeTitle` in `content/site.ts`: "DevStash Motion Lab — Animated Landing Page Showcase" (54 chars). `tests/seo-titles.test.ts` pins 50-60 chars, no repeated name, and unique titles.
- Audited all 20 sitemap URLs on a local production build: every title is unique, every canonical is `https://showcase.devstash.me<path>` and matches its route.
- Still open: 17 of the 19 other titles run 61-71 chars and will truncate in results (longest `/meridian`, 71). Not changed; the brief was the home page only.
- Committed on `dev` only (not pushed, not merged to `main`, not deployed). Production still runs the old code; see the 2026-11-08 entry for deploy steps.

---

## 2026-11-08 — Production performance audit, INP fixes, sitemap automation

**Where the code lives:** public GitHub repo `adeshukla/showcase`
(https://github.com/adeshukla/showcase). Its `main` is the tip of the work
(`feat/verso-kinetic-type`, which is also pushed; `master` and
`fix/canonical-url` are older ancestors and were not pushed). Before this the
repo had **no remote at all**: everything was local to one PC. On a new machine:
`git clone https://github.com/adeshukla/showcase.git`, `pnpm install`, then read
this file.

**Where production comes from:** Vercel project `showcase`, linked through the
CLI (`.vercel/project.json`, gitignored) and deployed with `vercel --prod`. It
is **not** connected to the GitHub repo, so pushing does not deploy, and the
sitemap workflow below will not fire until the repo is connected in Vercel
(Project > Settings > Git).

None of this session's fixes are on production yet (it still runs the old code).

### What started it

The site claims LCP < 2.5 s and INP < 200 ms on all 18 URLs (hub + 17 pages: 5
experiences, 12 vertical templates). The question was whether that is true on
production (https://showcase.devstash.me) with this much animation.

### Findings (production, lab data, measured 2026-10-31)

Playwright Chromium, 3 runs, median. Mobile = 412 px, 4x CPU, 1.6 Mbps / 150 ms.

- **LCP is true everywhere**: every page's mobile median is under 2.5 s. Closest:
  `/verso` 2.37 s, `/quoin` 2.28 s. Worst single runs: `/verso` 2.63 s, `/quoin`
  2.96 s, `/wheelhouse` 4.97 s (cold-cache outlier).
- **INP < 200 ms is not true everywhere.** Fails: the hub (~2.3 s mobile, 728 ms
  on a real GPU), `/monolith` (3.4 s mobile, 856 ms on a real GPU), `/coldset`
  (344 ms mobile, 248 ms desktop), `/wheelhouse` (376 ms mobile). The other 14
  pages pass.
- Hub CLS reached 0.63-1.0 in some desktop runs; **not reproducible** in a later
  diagnostic run. Unresolved.
- This is lab data. No CrUX / PageSpeed field numbers were taken. Until they
  are, "LCP and INP hold on every page" is not safe to publish;
  `content/site.ts` `description` and the hub copy still claim it.

### Root cause of the hub and Monolith INP

Synchronous shader linking on the main thread (`getProgramInfoLog`) landing on
the reader's first interaction. Handler time was ~0 ms; the delay was a long
frame. Not the animation code.

### What was fixed (committed and pushed, not yet deployed)

- `59b3b22` **Monolith**: `ClockTurnScene` now `compileAsync`s before the first
  frame and holds `frameloop="never"` until done. INP 856 -> 64 ms locally.
- `e7951d3` **Hub**: `film-engine.ts` compiled against the wrong state. A
  program's cache key includes output colour space, tone mapping and the
  geometry's attributes (position yes, normals no). It compiled against the canvas
  while the composer draws to a linear render target; the bloom/grade/output
  passes were never compiled; PMREM's GGX/blur shaders linked inside `fromScene`.
  Slow links 20 (2.4 s, longest 861 ms) -> 4 (134 ms, longest 38 ms); INP median
  728 -> 96 ms locally (worst of 5 runs 272 ms). Reasoning in `docs/DECISIONS.md`,
  2026-10-31 and 2026-11-04.
- `67b5b9f` **Navigation** (separate earlier work, committed here at the user's
  request): new pages start at their top, not at the previous page's scroll.
  `docs/DECISIONS.md` 2026-10-19; `tests/navigation.spec.ts`.
- `29042af` **Sitemap automation**: `.github/workflows/submit-sitemap.yml` +
  `scripts/submit-sitemap.mjs` submit the sitemap to Google Search Console and
  Bing Webmaster after each Production deploy. Setup in
  `docs/10-deploy-runbook.md` ("Sitemap submission").

### Open items, in order

1. **Deploy, and connect Vercel to the repo.** The fixes are pushed but not
   deployed. Either `vercel --prod` from this checkout, or (better) connect
   `adeshukla/showcase` in Vercel > Settings > Git so every push to `main`
   deploys and the sitemap workflow gets its `deployment_status` event.
2. **Add the GitHub secrets** (`GSC_SERVICE_ACCOUNT_JSON`, `GSC_SITE_URL`,
   `BING_WEBMASTER_API_KEY`, optional `BING_SITE_URL`). The user said they will
   add them later. Until then the workflow only logs a warning and skips. The
   real submission and the Vercel `deployment_status` trigger (environment must
   be named `Production`) have **never been exercised**; after the first deploy
   check the Actions tab, or run it by hand.
3. **Re-measure after deploy**, on the mobile profile, which is what the budget
   targets and which was **not** re-measured for the hub or Monolith
   (`pnpm perf:local -- --route=/monolith`, and the sweep below).
4. **Coldset and Wheelhouse INP.** Probably the same shader-link class: run
   `shader-links.mjs` on them first.
5. **Monolith**: one ~1.2 s task remains ~1.4 s after load (first link, before
   any scroll). **Hub**: worst-run INP 272 ms is still over 200 ms; cause not
   chased.
6. **Hub CLS** intermittency (above).
7. Decide whether to soften the "every page holds the budget" copy until field
   data exists.

### Reproducing the measurements

Scripts are in `scripts/perf-audit/` (run from the repo root, Windows):

```bash
# every route, 3 runs, median LCP/CLS/INP; GPU=1 for real WebGL
BASE=https://showcase.devstash.me PROFILE=mobile RUNS=3 node scripts/perf-audit/inp-sweep.mjs
GPU=1 PROFILE=desktop ROUTES=/,/monolith node scripts/perf-audit/inp-sweep.mjs

# which shaders link synchronously, when, and whether compileAsync covered them
BASE=http://localhost:3000 ROUTE=/ node scripts/perf-audit/shader-links.mjs
```

### Gotchas that cost time

- **Headless Chromium has no GPU**: software WebGL turns the hub/Monolith INP
  into multi-second numbers. Use `GPU=1` (headed, ANGLE/D3D11). Windows linking
  is also slower than on Mac/Android, so absolute numbers overstate phones.
- Git Bash rewrites a bare `/` argument into a path; pass routes via the
  `ROUTES` / `ROUTE` env vars (and `MSYS_NO_PATHCONV=1`).
- `pkill` does not exist in this shell; stop a server with
  `netstat -ano | grep :PORT` then `taskkill //F //PID`.
- Node on Windows can crash with a libuv assertion (exit 127) if
  `process.exit()` runs right after `fetch`; let sockets close first.
- Debugging three.js program mismatches: diff `renderer.info.programs[].cacheKey`
  before and after the first frame. The last numeric fields are bit masks; bit 23
  of the first mask is `vertexNormals`, of the second `hasPositionAttribute`.
- Git warns "LF will be replaced by CRLF" on this machine; it is the line-ending
  config, not a problem with the files.

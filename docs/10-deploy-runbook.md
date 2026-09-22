# 10 — Deploy runbook (P0-10)

The only Phase-0 ticket that cannot be done from the repository, because it needs
the account owner. Ten minutes, once.

## 1. Vercel project

1. Push this repository to GitHub (`devstash-motion-lab`, private is fine).
2. vercel.com → **Add New… → Project** → import the repo.
3. Framework preset: **Next.js**. Root directory: repo root.
4. Build command, output directory and install command: **leave as detected**.
   Vercel reads `pnpm-lock.yaml` and uses pnpm automatically.
5. Node version: **22.x** (Settings → General → Node.js Version).

No `vercel.json` is committed and none is needed — everything this project
requires (long-cache headers for the immutable asset folders) is in
`next.config.ts`, which Vercel honours.

## 2. Domain

1. Project → Settings → **Domains** → add `lab.devstash.me`.
2. At the DNS host for `devstash.me`, add the `CNAME` Vercel shows for the `lab`
   subdomain. Leave the apex alone — it belongs to the main portfolio.
3. Wait for the certificate to issue, then confirm `https://lab.devstash.me`
   serves this project and not the portfolio.

## 3. Settings to turn on

- **Speed Insights** (Project → Speed Insights → Enable). Field CWV after launch.
  The CrUX window is 28 days; do not judge a fix before four weeks of data.
- **Preview deployments**: on by default. Leave them on — the Lighthouse CI job
  is most useful pointed at a preview URL.

## 4. After the first deploy

- Confirm `https://lab.devstash.me/sitemap.xml` lists only live routes and that
  no URL contains `(hub)` or `(experiences)`.
- Confirm `https://lab.devstash.me/robots.txt` points at the right sitemap.
- Re-run the baseline: `pnpm perf:local -- --route=/` with
  `PERF_BASE_URL=https://lab.devstash.me`, and replace the local numbers in
  `DECISIONS.md` with the deployed ones. The local figures were taken against
  `next start` on Windows and carry a 475 ms TTFB that Vercel will not.

## 5. CI (P0-11)

`.github/workflows/ci.yml` runs `verify`, then Lighthouse budgets and axe in
parallel. It has never executed on a runner — there was no remote when it was
written. On the first pull request, check:

- pnpm is picked up by `pnpm/action-setup` without an explicit version
  (it reads `packageManager` / the lockfile).
- the `budgets` job finds the downloaded `.next` artifact and `pnpm start` boots.
- a deliberate budget breach actually fails the PR. **Test this once, on
  purpose.** A gate nobody has seen fail is not a gate.

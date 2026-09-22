# 07 — Conventions

## 1. Naming

| Thing | Convention | Example |
|---|---|---|
| React component file | `PascalCase.tsx` | `CanvasSequence.tsx` |
| Hook file | `useThing.ts` | `useNearViewport.ts` |
| Non-component module | `kebab-case.ts` | `device-tier.ts` |
| Content file | `<slug>.ts` | `content/experiences/aether.ts` |
| Scene component | `<Verb><Noun>Scene.tsx` | `ScrubProductScene.tsx` |
| CSS custom property | `--kebab-case` | `--ease-out-expo` |
| Theme class | `.theme-<slug>` | `.theme-verso` |
| Frame files | `frame-%04d.webp`, 1-indexed | `frame-0001.webp` |
| Git branch | `<type>/<slug>-<short>` | `feat/aether-canvas-scrub` |
| Commit | Conventional Commits, scope = experience slug or area | `feat(aether): pin canvas sequence` |

## 2. File structure rules

- An experience folder is **self-contained**. `app/(experiences)/aether/` imports
  from `components/`, `lib/`, `content/` — never from another experience folder.
- If two experiences need the same thing, it moves up to `components/` or
  `lib/` **on the second use**, not in anticipation of it.
- Scene files live in `app/(experiences)/<slug>/scenes/`. They are never imported
  outside their own route.
- One component per file. Co-located sub-components are allowed only if they are
  under ~30 lines and used nowhere else.
- Barrel files (`index.ts` re-exports) only in `content/`. Elsewhere they defeat
  tree-shaking and make the dependency graph unreadable.

## 3. TypeScript

- `strict: true`, `noUncheckedIndexedAccess: true`, `verbatimModuleSyntax: true`.
- **No `any`.** `unknown` plus a narrow, or fix the type. A single `any` requires
  an inline comment naming the library whose types are wrong.
- Use `satisfies` for content objects so literal types survive.
- Props types are named `<Component>Props` and declared in the same file.
- Path alias `@/*` → repo root. No relative imports that climb more than one
  level (`../../` is a signal the file is in the wrong place).

## 4. Component conventions

- **Server Component by default.** Add `'use client'` only when the component
  uses state, effects, browser APIs, or a client-only library. Push the boundary
  as low as possible.
- Every client component that touches `window` guards it or runs it in an effect.
- Every scene file opens with a header comment stating: which library owns which
  node, what the reduced-motion behaviour is, and what the mobile fallback is.

```tsx
/**
 * ScrubProductScene
 * Owner: GSAP (pin, scrub, canvas draw). Motion owns nothing here.
 * Reduced motion: unpinned, single poster frame drawn once, captions stacked.
 * Mobile / low tier: poster <img>, canvas never mounted.
 * Budget: ≤ 4 MB frames, ≤ 90 frames, 30px scroll per frame.
 */
```

This comment is required and is checked in review.

## 5. Styling

- Tailwind utilities first. A `.css` file only for: `globals.css`, theme blocks,
  keyframes, and anything genuinely impossible in utilities (complex
  `clip-path` sequences, `@supports` blocks for scroll-driven animation).
- No CSS-in-JS. No `styled-components`. No `clsx` chains longer than ~6 classes
  without extracting a variant helper.
- No hardcoded colours outside `globals.css`. No hardcoded font stacks.
- No magic pixel values for spacing — use the scale or a `clamp()` from the
  design system.

## 6. Accessibility conventions

- Skip link is the first focusable element on every page.
- One `<h1>` per route. Heading levels never skip.
- Every `<img>` has an `alt`; decorative images get `alt=""` and
  `aria-hidden="true"`.
- `<canvas>` carries a meaningful `aria-label` **and** the equivalent content
  exists as real text in the fallback.
- Interactive elements are `<button>`/`<a>`. Never a `<div>` with `onClick`.
- Focus is never trapped and never removed without a visible replacement.
- Run `pnpm test:a11y` (axe-core) before opening a PR.

## 7. Performance conventions

- No new dependency without checking its bundle cost. Anything over ~15 KB gzip
  must be dynamically imported.
- Images: `next/image` with explicit `width`/`height` everywhere except frame
  sequences (raw `<img>` / canvas, already optimised).
- `import` only what is used — no `import * as` from large libraries.
- GSAP plugins are imported individually (`gsap/ScrollTrigger`), never the
  `gsap/all` barrel.
- Check the route's JS bundle after each scene lands:
  `pnpm build && pnpm analyze`. Record it in the PR body.

## 8. Dependency policy

Adding a runtime dependency requires, in the PR description:
1. What it does that nothing already installed can do.
2. Its gzip size and whether it is dynamically imported.
3. Its licence.
4. A line appended to `DECISIONS.md`.

Pre-approved: the list in `CLAUDE.md` §3. Pre-rejected: `framer-motion` (renamed),
`locomotive-scroll`, `@splinetool/*`, `@rive-app/*`, `@theatre/*`, any UI kit,
any state-management library, any CSS-in-JS runtime.

## 9. Testing

This is a portfolio site, not a banking app. Testing is proportionate and
targeted at what actually breaks:

| Layer | Tool | Scope |
|---|---|---|
| Types | `tsc --noEmit` | Everything. Blocking. |
| Lint | ESLint (next/core-web-vitals) + Prettier | Everything. Blocking. |
| Unit | Vitest | Pure logic only: `deviceTier`, `rafGovernor`, frame-index math, credits checker. |
| Accessibility | axe-core via Playwright | Every route, both motion states. Blocking. |
| Visual | Playwright screenshots at 3 widths, reduced-motion forced | Every route. Non-blocking, reviewed manually. |
| Performance | Lighthouse CI with budget assertions | Every route, mobile profile. Blocking. |

No unit tests for animation behaviour — they are expensive to write and prove
nothing about whether it looks right. The visual and performance passes cover it.

## 10. Scripts

```json
{
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "next lint",
  "typecheck": "tsc --noEmit",
  "test": "vitest run",
  "test:a11y": "playwright test a11y",
  "test:visual": "playwright test visual",
  "analyze": "ANALYZE=true next build",
  "lhci": "lhci autorun",
  "perf:local": "node scripts/perf-local.mjs",
  "frames": "node scripts/frames.mjs",
  "images": "node scripts/optimize-images.mjs",
  "check:credits": "node scripts/check-credits.mjs",
  "verify": "pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm check:credits"
}
```

`pnpm verify` is what runs before every PR. CI runs it plus the a11y and
Lighthouse passes.

## 11. Definition of done (every ticket)

1. `pnpm verify` passes.
2. The scene was viewed in both motion states and both device tiers.
3. Lighthouse mobile numbers for the changed route are in the PR body.
4. New assets are in `content/credits.ts` in the same commit.
5. The scene file has its header comment.
6. The relevant brief's acceptance criteria are all ticked.
7. Any trade-off taken is appended to `DECISIONS.md`.

## 12. `DECISIONS.md` format

Append-only. Never edit a past entry; supersede it with a new one.

```md
## 2026-09-20 — Aether frame count cut 120 → 84
**Context:** 120 WebP frames at 1600px came to 6.1 MB, over the 5 MB scene cap.
**Options:** drop quality to 65; cut frames; drop resolution to 1280.
**Decision:** cut to 84 frames (35px scroll/frame, still inside the 25–50 band).
**Why:** stepping is less visible than softness at this content type; resolution
cut would show on the product edge.
**Consequence:** slightly coarser on a slow flick; acceptable.
```

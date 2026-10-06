# Hub — `/`

**Role:** the index and the pitch. The fastest page on the site.
**Signature technique:** Motion layout animation + View Transitions on navigation.
**Budget:** LCP < 1.8s, INP < 150ms, route JS < 220 KB gzip, Lighthouse Perf ≥ 95.


> **Superseded in part, 2026-10-07.** The hub is now a scroll-driven WebGL film
> behind the hero, two beat titles and the budget, followed by the five
> disciplines, a technique marquee, the index and a closing call to action.
> The rules below about server-rendered content, the h1 as LCP and reduced
> motion still hold. See docs/DECISIONS.md, "The hub becomes a film".

## Concept

Not a portfolio landing page. A **lab index**: five experiments, each labelled
with the discipline it demonstrates, presented with the confidence of a gallery
wall rather than the anxiety of a job application.

The hub's job is to make a visitor understand in one viewport what this is, and
to make them want to open one. Everything else is secondary — including
animation. The hub is deliberately the *least* animated page on the site. That
restraint is itself part of the argument.

## Art direction

Dark (`:root` default theme, no brand theme class). Inter + Unbounded. Generous
negative space, a hairline rule system, monospaced metadata labels. The five
cards are the only colour on the page — each carries its brand's accent, so the
hub reads as a swatch set of the five worlds inside.

## Scenes

### 1. Statement (above the fold)
- `<h1>` in display type: the thesis in one sentence. Two lines maximum.
- One short paragraph: who built this, what the five pages are, why they exist.
- Persistent, honest framing: these are **concept brands**, the work is the motion
  engineering.
- Links: devstash.me, GitHub, email.
- **This `<h1>` is the LCP element.** Server-rendered text. No media above the
  fold, no hero video, no canvas.
- Animation: a single `SplitLines` line-by-line reveal on mount, 450ms, done. No
  scroll dependency.

### 2. The five cards
- A 12-column grid: full-width at `sm`, 2-up at `md`, an asymmetric 2/3 + 1/3
  editorial arrangement at `lg`.
- Each card carries: brand name, category, **the technique label** (this is the
  part recruiters read), one line of positioning, accent colour, preview media.
- Preview media: `poster.webp` by default. On hover (fine pointer, high/mid tier,
  no reduced-motion), a ≤ 400 KB silent loop plays via `preload="none"` and pauses
  on leave. On coarse pointer, the poster stays — no autoplay-on-scroll.
- Reveal: `<Reveal variant="rise" stagger={0.06}>` over the grid. `once: true`.
- Hover micro-interaction: accent rule draws across the card top
  (`scaleX` 0→1, 200ms), title shifts 4px. Nothing more.

### 3. Navigation transition
- Card → experience uses `layoutId` shared between the card's media and the
  experience hero, so the card visually expands into the page.
- Paired with the View Transitions API where supported, behind a capability
  check; plain navigation otherwise.
- **Must not delay navigation.** Budget 400ms; if the target route has not
  started rendering by then, the transition is abandoned and the navigation
  completes normally. A pretty transition that makes the site feel slow is a net
  loss.
- Reduced motion or low tier: plain navigation, no shared element.

### 4. Colophon strip
- Stack, budgets actually achieved, licence/credits link, "concept work" note.
- Static. The numbers are real, pulled in at build time from the last Lighthouse
  run if that is cheap; hardcoded and updated per release if not.

## Assets

- 5 × `poster.webp` (≤ 120 KB each, 16:9)
- 5 × preview loop, `.webm` + `.mp4`, ≤ 400 KB each
- No 3D, no frame sequences, no Lottie on this page.

## Fallbacks

| Condition | Behaviour |
|---|---|
| Reduced motion | No reveals, no hover video, no shared-element transition. Full page, static. |
| Low tier / saveData | Posters only; preview videos never requested (`preload="none"` + no hover handler bound). |
| No JS | Everything works. It is a server-rendered grid of links. |

## Acceptance criteria

- [ ] `curl` of `/` contains all card copy, the h1, and every link target.
- [ ] LCP element is the `<h1>`, confirmed in Lighthouse's LCP attribution.
- [ ] Lighthouse mobile: Perf ≥ 95, A11y ≥ 95, SEO 100.
- [ ] Route JS first-load < 220 KB gzip.
- [ ] No preview video byte is fetched until hover, verified in the Network tab.
- [ ] Reduced-motion pass: page is complete, nothing moves, no video plays.
- [ ] Keyboard: skip link, then nav, then each card in visual order; visible focus
      throughout.
- [ ] Shared-element transition degrades to plain navigation when unsupported and
      never delays navigation beyond 400ms.
- [ ] Adding a sixth experience requires editing only `content/index.ts` and
      adding its content file.

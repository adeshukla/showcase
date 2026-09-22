# 01 — Product Requirements

## 1. One-line definition

A hub site hosting five self-contained, heavily-animated fictional-brand landing
pages, each demonstrating a different animation discipline, built to prove
front-end and motion capability to recruiters, studios and freelance clients.

## 2. Why it exists

Adesh is a designer-turned-developer (6+ years) whose day job is PPC landing
pages. That work is commercially effective but visually conservative, and it does
not appear in a portfolio as evidence of motion or WebGL capability. A written
claim of "I can do scroll-driven animation" is worth very little; five pages that
*are* scroll-driven animation, each in a different discipline, running smoothly
on a mid-range Android, is the argument.

The site is also the technical argument for itself: an animation showcase that
passes Core Web Vitals is a more impressive artefact than one that does not,
because almost none of them do.

## 3. Audience, in priority order

1. **Hiring managers and senior engineers** evaluating for senior front-end roles
   in Delhi NCR or remote. They will open DevTools. They will throttle. They will
   look at the Network tab and the source HTML.
2. **Design studios and agencies** considering freelance or contract work. They
   judge art direction and craft in the first 5 seconds of scroll.
3. **Peers on X / LinkedIn / Awwwards-adjacent communities**, who amplify.

Implication: the site must survive *inspection*, not just impress on a fast
laptop. Clean, server-rendered markup and honest performance are part of the
pitch.

## 4. Goals

| # | Goal | How it is measured |
|---|---|---|
| G1 | Demonstrate five distinct animation disciplines at a credible quality bar | Five shipped routes, each with its signature technique fully working |
| G2 | Prove performance discipline under load | All routes green on CWV on a throttled mid-range Android profile |
| G3 | Prove accessibility discipline | Full reduced-motion path; keyboard-navigable; axe clean at AA |
| G4 | Be shareable as a single link that reads instantly | Hub communicates what this is within one viewport, LCP < 1.8s |
| G5 | Be maintainable enough to add a sixth experience later | New experience = new folder + brief + content file, no core changes |

## 5. Non-goals (v1)

- **Conversion.** No lead forms beyond a single mailto CTA. No analytics funnels.
- **A CMS.** Copy lives in typed TypeScript files in `content/`. No Strapi, no
  Sanity, no MDX authoring layer.
- **Real client work.** All five brands are fictional. Real DevStash projects stay
  on the main portfolio at devstash.me.
- **Internationalisation.** English only.
- **Auth, database, backend.** The site is fully static / statically rendered.
- **A blog.** Links back to devstash.me for that.
- **Mobile parity of the wow scenes.** Mobile gets a deliberately degraded,
  still-beautiful version. This is a documented decision, not a regression.

## 6. Scope — what ships in v1

### The hub (`/`)
Index of the five experiences. Must be the fastest page on the site and the one
that makes the pitch. Short statement of who built this and why, five entry
cards with silent looping preview video on hover/in-view, links out to
devstash.me and contact.

### Five experiences
Each is a **complete fictional landing page**, 5–7 scenes, with its own art
direction, its own type pairing, its own colour theme, and one signature
technique it exists to demonstrate.

| Route | Brand | Category | Signature technique | Secondary technique |
|---|---|---|---|---|
| `/aether` | Aether | Running shoe drop | Image-sequence → canvas scrub, GSAP-pinned | Motion staggered reveals |
| `/monolith` | Monolith | Titanium desk clock | R3F scroll-driven 3D with HDRI | GSAP pinned captions |
| `/verso` | Verso | Independent type foundry | Kinetic typography, GSAP SplitText | Native CSS scroll-driven reveals |
| `/tidepool` | Tidepool | Speciality coffee roaster | Horizontal scroll section + multi-layer parallax | Motion `whileInView` + layout animation |
| `/halcyon` | Halcyon | AI developer tool | SVG path storytelling, DrawSVG + MorphSVG | dotLottie micro-animations |

Two wow techniques per page is the ceiling. The pairing above is the plan;
anything beyond it is cut.

### Supporting pages
- `/about` — who built this, the stack, the constraints, honest notes on what was
  cut and why. This page is part of the pitch.
- `/colophon` — every third-party asset with source and licence, generated from
  `content/credits.ts`.

## 7. Content requirements

- Every brand needs: name, one-line positioning, 5–7 scene headings, ~40–80 words
  of body copy per scene, a product/idea that justifies the animation.
- Copy should be good enough to read as a real brand. Placeholder lorem is a
  failure condition — it reads as unfinished to exactly the audience that
  matters.
- Every experience carries a persistent, unobtrusive **"Concept work — fictional
  brand"** marker in the footer, and its `about` metadata says so. This is
  non-negotiable: the pages must never be mistakable for a real company's site.

## 8. Success criteria (definition of "v1 is done")

1. Five experience routes plus hub, about and colophon are live on
   `lab.devstash.me`.
2. Lighthouse on a throttled mid-range Android profile (4× CPU slowdown, Fast 3G):
   LCP < 2.5s, INP < 200ms, CLS < 0.1, Accessibility ≥ 95, SEO = 100 on **every**
   route.
3. `prefers-reduced-motion: reduce` produces a static, complete, readable version
   of every page, verified by a documented manual pass.
4. Every route's full text content appears in `curl` output of the page HTML.
5. `content/credits.ts` covers 100% of files in `public/`, enforced by
   `pnpm check:credits` in CI.
6. Total initial payload per route < 2 MB before below-fold assets.

## 9. Release plan

- **v0.1** — hub + all five routes as fully server-rendered static content, zero
  animation. Shippable. This is the SEO and accessibility baseline and it must be
  green before any animation is added.
- **v0.5** — hub + Verso + Tidepool (the two cheapest disciplines). Public.
- **v1.0** — plus Aether (scrub) and Halcyon (SVG).
- **v1.1** — plus Monolith (WebGL). Split out deliberately: it is the highest-risk
  page and should not gate the launch.

See `08-backlog.md` for the phase-by-phase tickets.

## 10. Risks

| Risk | Likelihood | Mitigation |
|---|---|---|
| INP fails on mobile once scrub + WebGL land | High | Per-route budget gates in CI; IntersectionObserver gating; aggressive mobile fallbacks; WebGL deferred to v1.1 so it cannot block launch |
| Scope creep — a sixth technique, a shader, a CMS | High | Two-techniques-per-page ceiling; non-goals list above; new dependencies need a written justification |
| Solo evening/weekend build stalls mid-way | Medium | v0.1 is shippable on its own; each experience is independently shippable; hub degrades gracefully when an experience is absent |
| Frame-sequence payload balloons | Medium | Hard cap 5 MB/scene; cut frame count before quality; measure 10 frames and extrapolate before exporting the set |
| Fictional brands read as real | Low | Persistent concept-work marker, invented names checked against existing trademarks before use, no real logos or people |

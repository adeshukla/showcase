# DevStash Motion Lab — documentation set

This folder is the complete specification for the project. It is written to be
handed to Claude Code as-is: open the repo, read `CLAUDE.md`, then work the
backlog in `08-backlog.md`.

## Reading order

**First session, before writing any code:**

1. `CLAUDE.md` (repo root) — the agent contract and non-negotiable rules
2. `01-prd.md` — what is being built and why, scope boundaries
3. `02-architecture.md` — app structure, routing, rendering boundaries
4. `08-backlog.md` — pick ticket `P0-01`

**Before building any animation:**

4. `04-animation-system.md` — which library for which job, shared primitives
5. `05-performance-and-accessibility.md` — the budget you must hit
6. The relevant `experiences/*.md` brief

**When adding assets:** `11-asset-sourcing.md` to find it, `06-asset-pipeline.md` to process it
**When touching shared UI:** `03-design-system.md`
**When unsure about naming/structure:** `07-conventions.md`

## Document map

```
docs/
├── 00-README.md                          this file
├── 01-prd.md                             product requirements, scope, success criteria
├── 02-architecture.md                    Next.js structure, routing, rendering, data
├── 03-design-system.md                   tokens, type scale, colour, layout, per-brand theming
├── 04-animation-system.md                motion architecture, primitives, library split
├── 05-performance-and-accessibility.md   budgets, reduced-motion contract, device tiers
├── 06-asset-pipeline.md                  ffmpeg / sharp / GLTF pipeline + licence cheat sheet
├── 07-conventions.md                     code conventions, testing, dependency policy
├── 08-backlog.md                         phased, ticketed backlog with dependencies
├── 09-kickoff-prompt.md                  portable prompt to start the Claude Code session
├── 10-deploy-runbook.md                  Vercel, the domain, and what to check in CI
├── 11-asset-sourcing.md                  where every photo, clip and model comes from
├── DECISIONS.md                          running log of trade-offs (append-only)
└── experiences/
    ├── 00-hub.md                         /              — the index
    ├── 01-aether.md                      /aether        — image-sequence canvas scrub
    ├── 02-monolith.md                    /monolith      — WebGL / R3F
    ├── 03-verso.md                       /verso         — kinetic typography
    ├── 04-tidepool.md                    /tidepool      — horizontal scroll + parallax
    └── 05-halcyon.md                     /halcyon       — SVG storytelling + Lottie
```

## Source

These documents are derived from the research plan
`compass_artifact_wf-69e1d3be-e7f0-5fe1-afb8-5e43d6b5ab8a_text_markdown.md`
(kept in the project for reference). Where the research plan described a *single*
8-scene showcase site, this spec restructures it into a **hub plus five
single-technique landing pages**, which spreads the performance cost across
routes instead of stacking every wow technique onto one page. That restructuring
is the main deliberate deviation; everything else — the stack choice, the
technique details, the budgets, the licence findings — is carried over.

Package versions in these docs were verified against the npm registry on
**2026-09-11**. Re-verify at scaffold time; pin exact versions in
`package.json`.

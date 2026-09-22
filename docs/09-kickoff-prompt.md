# 09 — Kickoff prompt for Claude Code

Portable. Paste this as the first message of the Claude Code session, with the
repo folder open. It assumes `CLAUDE.md` and `docs/` are present at the repo root.

---

```
You are building DevStash Motion Lab, a Next.js 16 application that hosts a hub
plus five self-contained, heavily-animated fictional-brand landing pages. The
complete specification is in this repository.

BEFORE WRITING ANY CODE:
1. Read CLAUDE.md in full. It is the contract — its §2 "Non-negotiable rules" are
   failure conditions, not preferences.
2. Read docs/01-prd.md and docs/02-architecture.md.
3. Read docs/08-backlog.md and confirm which ticket is next.

THEN:
- Work one backlog ticket at a time, in order. Do not skip ahead; dependencies
  are listed per ticket.
- Before building a scene, read its brief in docs/experiences/. The brief's
  "Acceptance criteria" section is the definition of done — work through it
  literally and report each item.
- Before writing any animation, read docs/04-animation-system.md. It decides
  which library does which job and what is forbidden.
- Before and after any heavy scene, check it against
  docs/05-performance-and-accessibility.md.
- Follow docs/07-conventions.md for naming, structure and the per-ticket
  definition of done.

RULES I WILL CHECK:
- All text content is server-rendered. Nothing indexable lives inside a canvas
  or behind ssr:false.
- prefers-reduced-motion: reduce produces a complete, static, readable page on
  every route. Every scene is tested in both motion states before it is done.
- Only transform and opacity are animated. No preemptive will-change.
- Every heavy scene goes through SceneMount: dynamic ssr:false + IntersectionObserver
  + rAF cancelled offscreen + fixed-dimension skeleton.
- Every new asset gets a content/credits.ts entry in the same commit.
- pnpm verify passes before you consider a ticket done.

WORKING STYLE:
- Start each ticket by stating: the ticket ID, what you are about to do, and
  which docs sections govern it. Then do it.
- Finish each ticket with: what changed, the acceptance criteria status, the
  Lighthouse numbers for the changed route, and anything you had to trade off.
- If a technique cannot hit its budget, cut the technique, not the budget, and
  append the decision to docs/DECISIONS.md.
- If a doc is wrong or ambiguous, fix the doc in the same PR rather than working
  around it.
- Ask me before: adding a dependency not listed in CLAUDE.md §3, changing a
  budget, or changing the route structure.

Start with ticket P0-01. Confirm the plan for it first, then build.
```

---

## Follow-up prompts

**Starting a new experience:**
```
Read docs/experiences/<NN>-<slug>.md in full, then docs/04-animation-system.md
§3 (primitives) and §2 (reduced-motion contract). Summarise the scenes, the
fallback matrix and the acceptance criteria back to me, flag anything in the
brief you think is wrong or under-specified, then start at ticket <ID>.
```

**Reviewing a finished scene:**
```
Audit <scene file> against docs/04-animation-system.md and
docs/05-performance-and-accessibility.md. Check specifically: library ownership
of each animated node, reduced-motion branch at mount (not after start), rAF
cancelled offscreen, teardown completeness, transform/opacity only, DPR cap.
Report findings ranked by severity. Do not fix anything yet.
```

**Performance triage:**
```
Route /<slug> is failing <metric> at <value> on the mobile profile. Read
docs/05-performance-and-accessibility.md §3 and §7. Identify the three most
likely causes in this codebase, in order, with the specific file and line.
Propose the cheapest fix for each. If none gets us under budget, tell me which
technique to cut per the escalation table.
```

**Before a release:**
```
Run the release checklist: pnpm verify, then for all eight routes report
Lighthouse mobile (LCP/TBT/CLS/Perf/A11y/SEO), route JS gzip, total payload, and
the reduced-motion pass result. Compare each against the budgets in
docs/05-performance-and-accessibility.md §1 and list every breach.
```

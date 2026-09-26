import type { Experience, SpecRow, Tier } from '@/content/types';

/** Halcyon — SVG storytelling. Near-zero raster payload. */
export const halcyon = {
  slug: 'halcyon',
  brand: 'Halcyon',
  tagline: 'Your pipeline, explained.',
  technique: 'SVG storytelling',
  theme: 'halcyon',
  status: 'live',
  meta: {
    title: 'Halcyon — a calm layer over your CI',
    description:
      'A CI pipeline diagram that draws itself in execution order: DrawSVG, MorphSVG and dotLottie, with the finished diagram in the server HTML. Concept work by Adesh Shukla.',
  },
  hero: {
    eyebrow: 'Halcyon / CI observability',
    headline: 'Your pipeline, [[explained]].',
    sub: 'Halcyon watches your existing CI and tells you, in one sentence, why the build broke. No agent to install, no YAML to rewrite, no new place to look.',
  },
  statement:
    'Every observability product on the market shows you a graph of a thing that already went wrong. The useful picture is the one drawn before the incident: what runs, what it waits on, and which single edge in that diagram is the reason your deploys take nineteen minutes.',
  /** The nineteen minutes, broken down. /halcyon's third section draws these
   *  as bars: the argument the page makes in words, made in proportion. */
  readout: {
    command: 'halcyon explain --last',
    lines: [
      'Every observability product on the market shows you',
      'a graph of a thing that already went wrong.',
      'The useful picture is the one drawn before the incident:',
      'what runs, what it waits on, and which single edge in',
      'that diagram is why your deploys take nineteen minutes.',
    ],
  },
  waits: {
    heading: 'Nineteen minutes, and where they go',
    body: 'Four stages, and one of them is not work — it is a queue. No dashboard on the market shows a team the shape of their own wait, because the shape is embarrassing and the vendor is selling the runner.',
    total: '19m 04s',
    bars: [
      { id: 'w1', label: 'Queued', detail: 'Waiting for a runner', seconds: 402, blocking: true },
      { id: 'w2', label: 'Checkout', detail: 'Clone, submodules, cache restore', seconds: 96, blocking: false },
      { id: 'w3', label: 'Build · linux', detail: 'Compile and link', seconds: 214, blocking: false },
      { id: 'w4', label: 'Build · darwin', detail: 'Compile, link, sign', seconds: 268, blocking: false },
      { id: 'w5', label: 'Test', detail: '1,284 tests across 6 shards', seconds: 131, blocking: false },
      { id: 'w6', label: 'Deploy', detail: 'Gated, then thirty seconds', seconds: 33, blocking: false },
    ],
  },
  scenes: [
    {
      id: 'pipeline',
      mount: 'halcyon/pipeline',
      headline: 'Watch it think',
      body: 'The pipeline diagram draws itself in execution order across 280svh of pinned scroll, with a travelling dot on the active path and one node morphing through queued, running and passed.',
      reducedMotion: 'The diagram renders fully drawn with every label visible. No travelling dot, no morph.',
      fallback: 'Below 1024px the diagram un-pins and renders complete, scaled to fit, stacking to four vertical stages where it would otherwise be illegible.',
    },
  ],
  credits: ['google-fonts-funnel-display', 'google-fonts-inter'],
} satisfies Experience;

export const halcyonPage = {
  helloWorld: 'npx halcyon watch --repo .',

  pipeline: {
    heading: 'Watch it think',
    body: 'Four stages, two branches, one summary. This is the diagram Halcyon builds from your existing config — it is not a picture of a pipeline, it is your pipeline.',
    /** Rendered as a static, complete SVG in Phase 1. The Phase-6 scene removes
     *  stroke to animate it in; it never creates the diagram. */
    stages: [
      {
        id: 'source',
        label: 'Source',
        detail: 'Commit lands. Halcyon reads the diff, not just the SHA, so it knows which jobs can be skipped.',
      },
      {
        id: 'build',
        label: 'Build',
        detail: 'Two targets in parallel. Cache hits are reported as hits, not as suspiciously fast builds.',
      },
      {
        id: 'test',
        label: 'Test',
        detail: 'The branch that fails most. Flaky tests are marked as flaky from history rather than re-run three times in hope.',
      },
      {
        id: 'deploy',
        label: 'Deploy',
        detail: 'Gated on the two above. If it is blocked, the reason is one sentence at the top of the page.',
      },
    ],
  },

  features: {
    heading: 'Three things, done properly',
    items: [
      {
        id: 'cause',
        title: 'Root cause, not log tail',
        body: 'Halcyon reads the failure the way you would: it finds the first error, not the last line, and shows you the four lines around it with the rest collapsed.',
      },
      {
        id: 'flake',
        title: 'Flake detection that is honest',
        body: 'A test that passed on retry is marked as flaky and counted. No green tick for a build that needed three attempts, because that tick is a lie you will pay for later.',
      },
      {
        id: 'cost',
        title: 'Minutes, attributed',
        body: 'Which jobs burn your runner minutes, ranked, with the cache-miss rate beside them. Usually two jobs are eighty per cent of the bill.',
      },
    ],
  },

  comparison: {
    heading: 'Before and after',
    beforeLabel: 'Your CI log',
    afterLabel: 'Halcyon',
    before: [
      '  ✗ 1 of 1,284 tests failed',
      '  at Object.<anonymous> (src/lib/parse.ts:118:11)',
      '  at Module._compile (node:internal/modules/cjs/loader)',
      '  at Object.Module._extensions..js (node:internal/modules)',
      '  ... 412 more lines',
      '  ##[error]Process completed with exit code 1.',
    ],
    after: [
      'parse.ts:118 threw on an empty header row.',
      'Introduced by a6f21c3 — "skip blank rows" — 14 minutes ago.',
      'Not flaky: failed 3 of 3 runs on this branch, 0 of 200 on main.',
      'Suggested: guard `rows[0]` before the destructure on line 118.',
    ],
  },

  integrations: {
    heading: 'It watches what you already have',
    body: 'Read-only, via the API you already pay for. Nothing runs inside your pipeline.',
    /** Invented marks only — a real trademark on a fictional product is the one
     *  thing this project must never ship (docs/experiences/05-halcyon.md). */
    items: [
      { id: 'orbit', name: 'Orbit CI', note: 'Webhooks + REST' },
      { id: 'forge', name: 'Forge', note: 'Checks API' },
      { id: 'kiln', name: 'Kiln Build', note: 'Polling' },
      { id: 'relay', name: 'Relay', note: 'Webhooks' },
      { id: 'stack', name: 'Stackline', note: 'REST' },
      { id: 'anvil', name: 'Anvil', note: 'Webhooks' },
    ],
  },

  specs: {
    heading: 'The boring details',
    rows: [
      { label: 'Access', value: 'Read-only token. We never write to your repository.' },
      { label: 'Retention', value: 'Ninety days of runs, then aggregate only.' },
      { label: 'Data residency', value: 'EU or US, chosen at signup, not changeable after.' },
      { label: 'Runtime', value: 'Nothing installed in your pipeline. No agent, no action, no step.' },
      { label: 'Export', value: 'Everything, as JSON, from the dashboard, at any time.' },
    ] satisfies readonly SpecRow[],
  },

  pricing: {
    heading: 'Pricing',
    body: 'Per repository, not per seat. Invite whoever needs to look.',
    tiers: [
      {
        name: 'Solo',
        price: 'Free',
        note: 'one repository',
        features: ['Root-cause summaries', 'Thirty-day retention', 'One integration'],
      },
      {
        name: 'Team',
        price: '$18',
        note: 'per repository, per month',
        features: [
          'Everything in Solo',
          'Flake detection and history',
          'Runner-minute attribution',
          'Ninety-day retention',
          'Unlimited members',
        ],
        highlighted: true,
      },
      {
        name: 'Org',
        price: '$14',
        note: 'per repository, per month, from 20',
        features: ['Everything in Team', 'SSO and audit log', 'Data residency choice', 'Priority support'],
      },
    ] satisfies readonly Tier[],
  },

  close: {
    heading: 'A calm layer over your CI',
    body: 'Point it at a repository and it will have something useful to say within one build.',
    cta: 'Watch a repository',
  },
} as const;

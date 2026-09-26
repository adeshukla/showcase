/**
 * PipelineDiagram
 * Owner: nobody here — this is a Server Component. PipelineScene (client)
 *   animates it by finding the hooks below.
 * Reduced motion / low tier / no JS: this markup, which is the finished
 *   diagram.
 *
 * **The static markup is the complete, final diagram.** The scene hides
 * segments by offsetting their strokes and draws them back in; it never builds
 * the diagram from nothing. That is what makes every fallback free rather than
 * a second code path (docs/experiences/05-halcyon.md).
 *
 * Hooks for the scene:
 *   .pipe-edge   — pathLength=1, data-order = execution order
 *   .pipe-node   — data-order = the edge that feeds it
 *   #pipe-state-shape — the state node; its three shapes (queued, running,
 *                  passed) all use one M + four C + Z so MorphSVG interpolates
 *                  matching point counts, which is what keeps a morph clean.
 *   .pipe-check  — the tick shown once the pipeline has passed
 *
 * Accessibility: role="img" with title + desc, plus the visually-hidden
 * ordered list the page renders, which is the linear description.
 */

import { STATE_SHAPES } from '@/app/(experiences)/halcyon/pipeline-shapes';

// 820x420 rather than 900x340, and bigger nodes inside it.
//
// The old proportions were the reason this section read as three screens of
// empty black with a small drawing in them: a 2.6:1 canvas rendered at the
// container width is only a third of a viewport-tall pinned stage, so the
// stage was mostly air, and the nodes were 12% of the width. This page exists
// to show this diagram; it should fill the screen it has pinned.
const W = 820;
const H = 420;

interface Node {
  id: string;
  x: number;
  y: number;
  label: string;
  sub: string;
  /** Edge index that completes this node. The source node has none. */
  order: number;
}

const NODES: readonly Node[] = [
  { id: 'source', x: 24, y: 172, label: 'Source', sub: 'commit', order: 0 },
  { id: 'build-a', x: 226, y: 52, label: 'Build', sub: 'linux', order: 1 },
  { id: 'build-b', x: 226, y: 292, label: 'Build', sub: 'darwin', order: 1 },
  { id: 'test', x: 428, y: 172, label: 'Test', sub: '1,284', order: 2 },
  { id: 'deploy', x: 630, y: 172, label: 'Deploy', sub: 'gated', order: 3 },
];

const NODE_W = 166;
const NODE_H = 76;

/** Execution order: both builds start together, both feed test, test gates deploy. */
const EDGES: ReadonlyArray<readonly [string, string, number]> = [
  ['source', 'build-a', 1],
  ['source', 'build-b', 1],
  ['build-a', 'test', 2],
  ['build-b', 'test', 2],
  ['test', 'deploy', 3],
];

const find = (id: string) => NODES.find((n) => n.id === id);

function edgePath(fromId: string, toId: string): string {
  const from = find(fromId);
  const to = find(toId);
  if (!from || !to) return '';
  const start = { x: from.x + NODE_W, y: from.y + NODE_H / 2 };
  const end = { x: to.x, y: to.y + NODE_H / 2 };
  const mid = (start.x + end.x) / 2;
  return `M${start.x} ${start.y} C${mid} ${start.y} ${mid} ${end.y} ${end.x} ${end.y}`;
}


const deploy = find('deploy');
const stateX = deploy ? deploy.x + NODE_W / 2 : 0;
const stateY = deploy ? deploy.y - 24 : 0;

export default function PipelineDiagram() {
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-labelledby="pipeline-title pipeline-desc"
      className="pipeline h-auto w-full min-w-[34rem]"
    >
      <title id="pipeline-title">A continuous integration pipeline, four stages</title>
      <desc id="pipeline-desc">
        A commit enters at Source and fans out to two parallel Build jobs, linux and darwin. Both
        feed a single Test stage running 1,284 tests, which gates Deploy. The same sequence is
        written out as a list beneath this diagram.
      </desc>

      <defs>
        <pattern id="halcyon-grid" width="18" height="18" patternUnits="userSpaceOnUse">
          <path d="M18 0 L0 0 0 18" fill="none" stroke="var(--rule)" strokeWidth="0.5" />
        </pattern>
      </defs>

      <rect width={W} height={H} fill="url(#halcyon-grid)" opacity="0.5" />

      <g>
        {EDGES.map(([from, to, order]) => (
          <path
            key={`${from}-${to}`}
            className="pipe-edge"
            data-order={order}
            d={edgePath(from, to)}
            pathLength={1}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="2"
            strokeLinecap="round"
          />
        ))}
      </g>

      <g>
        {NODES.map((node) => (
          <g
            key={node.id}
            className="pipe-node"
            data-order={node.order}
            style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
          >
            <rect
              x={node.x}
              y={node.y}
              width={NODE_W}
              height={NODE_H}
              rx="6"
              fill="var(--bg-raised)"
              stroke="var(--accent)"
              strokeWidth="1.5"
            />
            <text x={node.x + NODE_W / 2} y={node.y + 34} textAnchor="middle" fill="var(--fg)" fontSize="21">
              {node.label}
            </text>
            <text
              x={node.x + NODE_W / 2}
              y={node.y + 57}
              textAnchor="middle"
              fill="var(--muted)"
              fontSize="14"
            >
              {node.sub}
            </text>
          </g>
        ))}
      </g>

      {/* Final state: passed. The scene morphs it through queued and running. */}
      <g transform={`translate(${stateX} ${stateY})`}>
        <path id="pipe-state-shape" d={STATE_SHAPES.passed} fill="var(--accent)" />
        <path
          className="pipe-check"
          d="M-5 0 l3.5 3.5 l6 -6.5"
          fill="none"
          stroke="var(--accent-fg)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

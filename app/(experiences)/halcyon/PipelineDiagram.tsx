/**
 * PipelineDiagram
 * Owner: nobody yet. Server Component, no JavaScript.
 * Reduced motion: identical — this markup is the finished diagram.
 * Mobile: scales to fit inside its container; the ordered list below carries
 * the same information when the diagram gets too small to read.
 *
 * **The static markup is the complete, final diagram.** Phase 6 (P6-02) hides
 * segments by setting stroke-dashoffset and draws them in with DrawSVG. It must
 * never build the diagram from nothing — that is what makes the no-JS,
 * reduced-motion and below-1024px paths free rather than a separate code path
 * (docs/experiences/05-halcyon.md).
 *
 * Accessibility: role="img" with title + desc, plus the visually-hidden ordered
 * list the caller renders, which is the linear description of the same thing.
 */

const W = 900;
const H = 340;

interface Node {
  id: string;
  x: number;
  y: number;
  label: string;
  sub: string;
}

const NODES: readonly Node[] = [
  { id: 'source', x: 60, y: 150, label: 'Source', sub: 'commit' },
  { id: 'build-a', x: 270, y: 70, label: 'Build', sub: 'linux' },
  { id: 'build-b', x: 270, y: 230, label: 'Build', sub: 'darwin' },
  { id: 'test', x: 500, y: 150, label: 'Test', sub: '1,284' },
  { id: 'deploy', x: 730, y: 150, label: 'Deploy', sub: 'gated' },
];

const NODE_W = 110;
const NODE_H = 56;

const centre = (n: Node) => ({ cx: n.x + NODE_W / 2, cy: n.y + NODE_H / 2 });

/** Edges as cubic curves between node edges, in execution order. */
const EDGES: ReadonlyArray<readonly [string, string]> = [
  ['source', 'build-a'],
  ['source', 'build-b'],
  ['build-a', 'test'],
  ['build-b', 'test'],
  ['test', 'deploy'],
];

function edgePath(fromId: string, toId: string): string {
  const from = NODES.find((n) => n.id === fromId);
  const to = NODES.find((n) => n.id === toId);
  if (!from || !to) return '';

  const start = { x: from.x + NODE_W, y: centre(from).cy };
  const end = { x: to.x, y: centre(to).cy };
  const mid = (start.x + end.x) / 2;

  return `M${start.x} ${start.y} C${mid} ${start.y} ${mid} ${end.y} ${end.x} ${end.y}`;
}

export default function PipelineDiagram() {
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-labelledby="pipeline-title pipeline-desc"
      className="h-auto w-full min-w-[40rem]"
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

      <g className="pipeline-edges">
        {EDGES.map(([from, to]) => (
          <path
            key={`${from}-${to}`}
            d={edgePath(from, to)}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="2"
            strokeLinecap="round"
          />
        ))}
      </g>

      <g className="pipeline-nodes">
        {NODES.map((node) => (
          <g key={node.id}>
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
            <text
              x={centre(node).cx}
              y={node.y + 26}
              textAnchor="middle"
              fill="var(--fg)"
              fontSize="15"
            >
              {node.label}
            </text>
            <text
              x={centre(node).cx}
              y={node.y + 44}
              textAnchor="middle"
              fill="var(--muted)"
              fontSize="11"
            >
              {node.sub}
            </text>
          </g>
        ))}
      </g>

      {/* The node that morphs through queued → running → passed in Phase 6.
          It renders here in its final state: passed. */}
      <g className="pipeline-state">
        <circle cx={centre(NODES[4]!).cx} cy={NODES[4]!.y - 22} r="11" fill="var(--accent)" />
        <path
          d={`M${centre(NODES[4]!).cx - 5} ${NODES[4]!.y - 22} l3.5 3.5 l6 -6.5`}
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

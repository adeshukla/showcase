/**
 * Scroll progress rail. Native CSS scroll-driven animation only — never JS.
 * Outside `@supports (animation-timeline: scroll())` it renders nothing, which
 * is the correct fallback for a decorative indicator
 * (docs/04-animation-system.md §1: CSS scroll-driven animation is progressive
 * enhancement, never load-bearing).
 */
export default function ProgressRail() {
  return (
    <div
      aria-hidden="true"
      className="progress-rail pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px]"
    >
      <div className="progress-rail__fill h-full origin-left bg-[var(--accent)]" />
    </div>
  );
}

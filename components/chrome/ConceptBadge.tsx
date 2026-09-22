import { site } from '@/content/site';

/** Required on every experience. A fictional brand must never be mistakable for
 *  a real company's site (docs/DECISIONS.md, 2026-09-11). */
export default function ConceptBadge({ className }: { className?: string }) {
  return (
    <p className={className}>
      <span
        aria-hidden="true"
        className="mr-2 inline-block size-1.5 rounded-full bg-[var(--accent)] align-middle"
      />
      <span className="text-[length:var(--text-2xs)] tracking-[0.14em] text-[var(--muted)] uppercase">
        {site.conceptNotice}
      </span>
    </p>
  );
}

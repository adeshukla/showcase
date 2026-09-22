import { site } from '@/content/site';

/**
 * The call to action on a fictional product. It is deliberately **not** a
 * button: there is nothing behind it, and a control that does nothing when
 * pressed is worse than no control. The modal described in the briefs arrives
 * with Phase 3; until then the page says plainly what this is.
 */
export default function ConceptCta({ label }: { label: string }) {
  return (
    <p className="mt-10 flex flex-wrap items-center gap-4">
      <span className="rounded-full border border-[var(--accent)] px-6 py-3 text-[length:var(--text-sm)] text-[var(--accent)]">
        {label}
      </span>
      <span className="text-[length:var(--text-xs)] text-[var(--muted)]">
        {site.conceptNotice} Nothing is for sale.
      </span>
    </p>
  );
}

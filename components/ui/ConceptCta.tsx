import Magnetic from '@/components/primitives/Magnetic';
import { site } from '@/content/site';

/**
 * The call to action on a fictional product. It is deliberately **not** a
 * button: there is nothing behind it, and a control that does nothing when
 * pressed is worse than no control.
 *
 * The pill leans towards the cursor. The magnet is *inside* here rather than
 * wrapped around the whole call to action by each caller, because the pull is
 * normalised against the element's own size: wrapped around the 576px-wide
 * paragraph the travel came out at half a pixel. Around the pill it is the few
 * pixels it should be, and every page gets it without remembering to.
 */
export default function ConceptCta({ label }: { label: string }) {
  return (
    <p className="mt-10 flex flex-wrap items-center gap-4">
      <Magnetic strength={7}>
        <span className="inline-block rounded-full border border-[var(--accent)] px-6 py-3 text-[length:var(--text-sm)] text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-fg)]">
          {label}
        </span>
      </Magnetic>
      <span className="text-[length:var(--text-xs)] text-[var(--muted)]">
        {site.conceptNotice} Nothing is for sale.
      </span>
    </p>
  );
}

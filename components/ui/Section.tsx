import type { ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

/**
 * The standard section rhythm: page gutter, centred content grid, and the
 * vertical padding from docs/03-design-system.md §4.
 *
 * There is deliberately no `content-visibility: auto` here. It was measured
 * against this site and removed: a skipped section is sized by
 * `contain-intrinsic-size` until it is rendered, so the document height moved
 * three to six times during a single pass down every route (up to 2,648 px on
 * /aether). Every ScrollTrigger start and end is a scroll offset, so a height
 * that changes underneath them is a pin that releases early and a scrub that
 * jumps. docs/DECISIONS.md, 2026-09-23.
 */
export default function Section({
  children,
  className,
  bleed = false,
  labelledBy,
  id,
}: {
  children: ReactNode;
  className?: string;
  /** Skip the max-width container — the section manages its own width. */
  bleed?: boolean;
  labelledBy?: string;
  id?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn(
        // `section-rhythm` is what gives every section heading on the site its
        // wipe, in one CSS rule rather than a class on forty headings.
        'section-rhythm px-[var(--spacing-gutter)] py-[var(--spacing-section)]',
        !bleed && 'mx-auto max-w-[var(--container-content)]',
        className,
      )}
    >
      {children}
    </section>
  );
}

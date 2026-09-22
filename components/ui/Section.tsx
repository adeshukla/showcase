import type { ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

/**
 * The standard section rhythm: page gutter, centred content grid, and the
 * vertical padding from docs/03-design-system.md §4. `defer` opts a below-fold,
 * non-pinned section into `content-visibility: auto`.
 */
export default function Section({
  children,
  className,
  bleed = false,
  defer = true,
  labelledBy,
  id,
}: {
  children: ReactNode;
  className?: string;
  /** Skip the max-width container — the section manages its own width. */
  bleed?: boolean;
  defer?: boolean;
  labelledBy?: string;
  id?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn(
        'px-[var(--spacing-gutter)] py-[var(--spacing-section)]',
        defer && 'defer-paint',
        !bleed && 'mx-auto max-w-[var(--container-content)]',
        className,
      )}
    >
      {children}
    </section>
  );
}

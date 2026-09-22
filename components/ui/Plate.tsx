import type { Plate as PlateContent } from '@/content/types';
import { cn } from '@/lib/utils/cn';

/**
 * A reserved image box.
 *
 * Phase 1 ships without imagery (P1-09 is blocked on licensing decisions), so
 * this renders an empty themed plate at the image's declared aspect ratio. The
 * box is the right size *now*, which is the whole point: when the file lands,
 * this component swaps to `next/image` with the same width and height and the
 * layout does not move — CLS stays at zero across the change.
 *
 * It is `aria-hidden` because it currently carries no information. The
 * content it will eventually show is in the adjacent copy, which is where the
 * indexable version lives regardless (CLAUDE.md §2.1).
 *
 * P1-09: replace the inner div with
 *   <Image src={plate.src} alt={plate.alt} width={plate.width} height={plate.height} />
 * and drop the aria-hidden.
 */
export default function Plate({
  plate,
  className,
  priority = false,
}: {
  plate: PlateContent;
  className?: string;
  /** Marks the plate that will become the route's LCP image. */
  priority?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      data-plate={plate.src}
      data-priority={priority || undefined}
      style={{ aspectRatio: `${plate.width} / ${plate.height}` }}
      className={cn(
        'plate w-full overflow-hidden rounded-[var(--radius-card)] border border-[var(--rule)] bg-[var(--bg-raised)]',
        className,
      )}
    />
  );
}

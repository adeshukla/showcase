import { existsSync } from 'node:fs';
import { join } from 'node:path';
import Image from 'next/image';
import type { Plate as PlateContent } from '@/content/types';
import { cn } from '@/lib/utils/cn';

/**
 * An image with its box reserved before the file exists.
 *
 * Server Component. At build time it checks whether `public/<src>` exists:
 *   - if it does, it renders `next/image` at the declared width and height;
 *   - if not, it renders an empty themed plate at the same aspect ratio,
 *     `aria-hidden` because it carries no information yet.
 *
 * The dimensions are declared in `content/` before any file is sourced, so the
 * box is already the right size and a file landing later moves nothing — CLS
 * stays at zero across the change, with no code edit at all.
 */
export default function Plate({
  plate,
  className,
  priority = false,
  sizes = '(min-width: 1024px) 50vw, 100vw',
}: {
  plate: PlateContent;
  className?: string;
  /** The route's LCP image, if this is it. */
  priority?: boolean;
  sizes?: string;
}) {
  const box = cn('w-full overflow-hidden rounded-[var(--radius-card)] border border-[var(--rule)]', className);

  if (existsSync(join(process.cwd(), 'public', plate.src))) {
    return (
      <Image
        src={plate.src}
        alt={plate.alt}
        width={plate.width}
        height={plate.height}
        priority={priority}
        sizes={sizes}
        className={cn(box, 'h-auto bg-[var(--bg-raised)]')}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      data-plate={plate.src}
      style={{ aspectRatio: `${plate.width} / ${plate.height}` }}
      className={cn('plate bg-[var(--bg-raised)]', box)}
    />
  );
}

import { cn } from '@/lib/utils/cn';

/**
 * Marked — a headline where individual phrases sit in coloured pills.
 *
 * A Server Component. No JavaScript, no animation, no cost: this is a *design*
 * device rather than a motion one, and it is on this list because the site's
 * headlines were uniformly one weight, one colour and one size, which is the
 * single biggest reason the pages read as a stack of documents.
 *
 * The phrases are marked up in the content string with `[[double brackets]]`,
 * so the emphasis lives in `content/` with the words it belongs to rather than
 * being hard-coded into a page component. A copy change and an emphasis change
 * are the same edit, which is the only way this stays correct.
 *
 * `<mark>` rather than a `<span>`: the element means "this run of text is
 * marked for reference", which is exactly what it is. The pills alternate
 * between the theme's accent and its foreground so a headline with three of
 * them does not read as one long stripe.
 */
export default function Marked({
  children,
  className,
}: {
  children: string;
  className?: string;
}) {
  // Odd indices are the captured phrases.
  const parts = children.split(/\[\[(.+?)\]\]/g);
  let marks = 0;

  return (
    <span className={cn('mark-host', className)}>
      {parts.map((part, i) => {
        if (i % 2 === 0) return part;
        const tone = marks++ % 2 === 0 ? 'is-accent' : 'is-ink';
        return (
          <mark key={`${part}-${i}`} className={`mark-pill ${tone}`}>
            {part}
          </mark>
        );
      })}
    </span>
  );
}

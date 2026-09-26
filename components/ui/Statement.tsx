import ScrubText from '@/components/primitives/ScrubText';

/**
 * Statement — the paragraph a page slows down for.
 *
 * One idea, set large and centred in a narrow measure, resolving word by word
 * as the reader scrolls through it. Every page here now has exactly one, and
 * it is always the argument the business would make out loud rather than a
 * feature or a benefit.
 *
 * The measure is in `rem`, not `ch`. A `ch` is the width of a zero *in the
 * current font*, so a `30ch` column is a different width before and after the
 * webfont lands — the container resizes, the text re-wraps, and everything
 * below it moves. /monolith measured CLS 0.114 against a 0.1 budget for
 * exactly that, and the shift was attributed to the giant hero word
 * underneath, which had only been pushed.
 *
 * It is a section of its own with a lot of air around it on purpose. The
 * reference sites' pages are not uniformly dense — they alternate between
 * dense passages and one sentence with nothing near it, and the empty space is
 * what makes the sentence land. A site whose every section is a heading, a
 * paragraph and a list has no dynamics, which is what "they all feel the same"
 * actually means. docs/DECISIONS.md, 2026-09-26.
 */
export default function Statement({ children, label }: { children: string; label: string }) {
  return (
    <section
      aria-label={label}
      className="mx-auto w-full max-w-[62rem] px-[var(--spacing-gutter)] py-[clamp(4.5rem,15vh,9rem)]"
    >
      <ScrubText className="mx-auto max-w-[min(38rem,100%)] text-center text-[length:var(--text-xl)] leading-[1.3] tracking-[-0.015em]">
        {children}
      </ScrubText>
    </section>
  );
}

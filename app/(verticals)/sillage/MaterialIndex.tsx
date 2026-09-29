/**
 * MaterialIndex — the materials, set like the index at the back of a book.
 *
 * A Server Component.
 *
 * **Leader dots, two columns, alphabetical.** Every other list on this site
 * is a row with a rule under it, because that is what a menu, a rate card or
 * a timetable is. This one is not a list of things you can buy — it is a
 * reference, and the typographic form for a reference is an index. The leader
 * runs the eye from a name to a number across a gap that would otherwise be
 * ambiguous, which is the entire reason the convention exists, and it is the
 * one place on this site where a dotted line is the right answer.
 *
 * The leader is a flex spacer with a dotted bottom border, so it is real
 * layout rather than a string of full stops: it reflows at any width, it does
 * not get read out by a screen reader, and it cannot wrap onto its own line.
 *
 * Column order is alphabetical because that is what makes an index usable,
 * *not* by price — sorting by price would turn a reference into an argument,
 * and the argument is one line of body copy above it.
 */

export interface Material {
  id: string;
  name: string;
  origin: string;
  price: string;
}

/**
 * A `dl` may contain only dt, dd and single-level `div` wrappers, and a
 * wrapper may contain only dt and dd. The first version of this put the name
 * and the price inside a second nested div for the flex row and hung the
 * origin off a `p` — three separate axe violations, and an index is exactly
 * the sort of structure a screen reader is entitled to walk. The flex row is
 * the wrapper itself now, and the origin is a second `dd`.
 */
export default function MaterialIndex({ items }: { items: readonly Material[] }) {
  const sorted = [...items].sort((a, b) => a.name.localeCompare(b.name, 'en-GB'));

  return (
    <dl className="mt-12 gap-x-[clamp(2rem,6vw,5rem)] sm:columns-2">
      {sorted.map((item) => (
        <div
          key={item.id}
          className="flex flex-wrap items-baseline gap-x-2 break-inside-avoid pb-4"
        >
          <dt className="text-[length:var(--text-base)]">{item.name}</dt>
          <dd className="flex flex-1 items-baseline gap-2">
            <span
              aria-hidden="true"
              className="min-w-6 flex-1 translate-y-[-0.3em] border-b border-dotted border-[var(--rule)]"
            />
            <span className="font-[family-name:var(--font-mono)] text-[length:var(--text-sm)] whitespace-nowrap tabular-nums">
              {item.price}
            </span>
          </dd>
          <dd className="w-full font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tracking-[0.12em] text-[var(--muted)] uppercase">
            {item.origin} · per kg
          </dd>
        </div>
      ))}
    </dl>
  );
}

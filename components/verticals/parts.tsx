import Section from '@/components/ui/Section';
import Eyebrow from '@/components/ui/Eyebrow';
import Reveal from '@/components/primitives/Reveal';
import ConceptCta from '@/components/ui/ConceptCta';
import CountUp from '@/app/(experiences)/aether/scenes/CountUp';
import type { Vertical } from '@/content/types';

/**
 * The parts the five industry templates share.
 *
 * Deliberately *small* parts — a stat grid, a table, a closing block — and not
 * a page renderer. The first pass shared a whole `VerticalPage`, which meant
 * all five verticals were the same page with different photographs, and they
 * read that way. Each vertical now composes its own layout from these, and each
 * owns a signature scene nothing else uses. docs/DECISIONS.md, 2026-09-23.
 */

export function StatGrid({
  stats,
  columns = 3,
}: {
  stats: Vertical['stats'];
  columns?: 2 | 3;
}) {
  return (
    <Section labelledBy="stats-heading">
      <h2 id="stats-heading" className="text-[length:var(--text-2xl)]">
        {stats.heading}
      </h2>
      <Reveal
        as="ul"
        itemAs="li"
        stagger={0.06}
        className={`mt-12 grid gap-10 sm:grid-cols-2 ${columns === 3 ? 'lg:grid-cols-3' : ''}`}
      >
        {stats.items.map((stat) => (
          <div key={stat.label} className="border-t border-[var(--rule)] pt-5">
            <p className="text-[length:var(--text-3xl)] tabular-nums">
              <CountUp value={stat.value} />
              {stat.unit ? <span className="text-[var(--accent)]">{stat.unit}</span> : null}
            </p>
            <p className="mt-2 text-[length:var(--text-sm)] text-[var(--muted)]">{stat.label}</p>
          </div>
        ))}
      </Reveal>
    </Section>
  );
}

export function RowTable({ rows }: { rows: Vertical['rows'] }) {
  return (
    <Section labelledBy="rows-heading">
      <h2 id="rows-heading" className="text-[length:var(--text-2xl)]">
        {rows.heading}
      </h2>
      <p className="mt-5 max-w-[60ch] text-[var(--muted)]">{rows.body}</p>

      <div className="mt-12 overflow-x-auto">
        <table className="w-full min-w-[34rem] border-collapse text-left">
          <thead>
            <tr className="border-b border-[var(--rule)]">
              {rows.columns.map((column) => (
                <th
                  key={column}
                  scope="col"
                  className="py-3 pr-6 font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] font-normal tracking-[0.14em] text-[var(--muted)] uppercase"
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.items.map((row) => (
              <tr key={row.id} className="border-b border-[var(--rule)] align-baseline">
                <th scope="row" className="py-5 pr-6 text-[length:var(--text-base)] font-normal">
                  {row.name}
                </th>
                <td className="py-5 pr-6 text-[length:var(--text-sm)] text-[var(--muted)]">
                  {row.meta}
                </td>
                <td className="py-5 pr-6 text-[length:var(--text-sm)] text-[var(--muted)]">
                  {row.detail}
                </td>
                {row.price ? (
                  <td className="py-5 text-[length:var(--text-sm)] tabular-nums">{row.price}</td>
                ) : null}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}

export function AdoptAndClose({ vertical }: { vertical: Vertical }) {
  const { adopt, brand, close } = vertical;
  return (
    <>
      <Section labelledBy="adopt-heading" className="border-t border-[var(--rule)]">
        <Eyebrow>Adopting this</Eyebrow>
        <h2 id="adopt-heading" className="mt-6 text-[length:var(--text-2xl)]">
          What you would change
        </h2>
        <p className="mt-5 max-w-[60ch] text-[var(--muted)]">
          {brand} is invented. The layout, the motion and the performance work are not — they are
          the deliverable. Swapping a business in means replacing these, and nothing else.
        </p>
        <Reveal as="ol" itemAs="li" stagger={0.05} className="mt-10 grid gap-5">
          {adopt.map((item, index) => (
            <div key={item} className="flex gap-5 border-t border-[var(--rule)] pt-5">
              <span className="font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] text-[var(--accent)]">
                {String(index + 1).padStart(2, '0')}
              </span>
              <p className="max-w-[60ch]">{item}</p>
            </div>
          ))}
        </Reveal>
      </Section>

      <Section labelledBy="close-heading">
        <h2 id="close-heading" className="text-[length:var(--text-3xl)]">
          {close.heading}
        </h2>
        <p className="mt-6 max-w-[54ch] text-[var(--muted)]">{close.body}</p>
        <ConceptCta label={close.cta} />
      </Section>
    </>
  );
}

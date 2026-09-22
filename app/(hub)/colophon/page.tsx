import { credits } from '@/content/credits';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata = buildMetadata({
  title: 'Colophon',
  description: 'Every third-party asset used in this project, with its source and licence.',
  path: '/colophon',
});

export default function ColophonPage() {
  return (
    <article className="mx-auto max-w-[var(--container-content)] px-[var(--spacing-gutter)] pt-[clamp(4rem,12vh,9rem)] pb-[var(--spacing-section)]">
      <h1 className="text-[length:var(--text-2xl)]">Colophon</h1>
      <p className="prose-measure mt-6 text-[var(--muted)]">
        Every third-party asset in this project, with its source and licence. Generated from{' '}
        <code>content/credits.ts</code>, which is checked against <code>public/</code> on every
        build.
      </p>

      <ul className="mt-12 flex flex-col gap-8">
        {credits.map((credit) => (
          <li key={credit.id} className="border-t border-[var(--rule)] pt-6">
            <h2 className="text-[length:var(--text-lg)]">{credit.title}</h2>
            <dl className="mt-3 grid gap-x-6 gap-y-1 text-[length:var(--text-sm)] text-[var(--muted)] sm:grid-cols-[8rem_1fr]">
              <dt>Kind</dt>
              <dd>{credit.kind}</dd>
              <dt>Author</dt>
              <dd>{credit.author}</dd>
              <dt>Licence</dt>
              <dd>
                {credit.licence}
                {credit.attributionRequired ? ' (attribution required)' : ''}
              </dd>
              <dt>Source</dt>
              <dd>
                <a
                  className="underline underline-offset-4 [overflow-wrap:anywhere]"
                  href={credit.source}
                  rel="noreferrer"
                >
                  {credit.source}
                </a>
              </dd>
              {credit.notes ? (
                <>
                  <dt>Notes</dt>
                  <dd>{credit.notes}</dd>
                </>
              ) : null}
            </dl>
          </li>
        ))}
      </ul>
    </article>
  );
}

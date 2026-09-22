import Link from 'next/link';

export default function NotFound() {
  return (
    <main
      id="main"
      className="mx-auto flex min-h-svh max-w-[var(--container-content)] flex-col justify-center px-[var(--spacing-gutter)]"
    >
      <h1 className="text-[length:var(--text-2xl)]">Not here.</h1>
      <p className="prose-measure mt-4 text-[var(--muted)]">
        That route does not exist — or has not been built yet.
      </p>
      <p className="mt-8">
        <Link className="underline underline-offset-4" href="/">
          Back to the lab
        </Link>
      </p>
    </main>
  );
}

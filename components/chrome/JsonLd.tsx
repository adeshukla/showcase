/** Renders a JSON-LD block. The value is authored in lib/seo/jsonld.ts, never
 *  from user input; `<` is escaped anyway so the payload can never close the
 *  script element. */
export default function JsonLd({ data }: { data: Record<string, unknown> }) {
  const json = JSON.stringify(data).replaceAll('<', '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

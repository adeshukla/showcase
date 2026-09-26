/**
 * Headline strings in `content/` mark the phrases that should be set in a
 * coloured pill with `[[double brackets]]` (components/ui/Marked.tsx).
 *
 * Anywhere that renders a headline as *plain text* — structured data, a meta
 * description, an OG image, an aria-label — has to strip them, or the brackets
 * ship to a search engine. They leaked into the hub's cards within an hour of
 * the convention existing, which is why this is one exported function rather
 * than a regular expression written out at each call site.
 */
export function stripMarks(text: string): string {
  return text.replace(/\[\[(.+?)\]\]/g, '$1');
}

import type { Credit } from '@/content/types';

/**
 * Every third-party asset, with its source and licence, recorded in the same
 * commit that adds the asset. `pnpm check:credits` fails the build if a file in
 * `public/` is not covered by an entry here. docs/06-asset-pipeline.md §1.
 *
 * `files` are globs relative to `public/`. An entry with no files is a
 * non-public dependency (a font served by next/font, an icon set in source)
 * that still belongs on /colophon.
 */
export const credits = [
  {
    id: 'google-fonts-unbounded',
    files: [],
    kind: 'font',
    title: 'Unbounded',
    author: 'Bureau Brut / Google Fonts',
    source: 'https://fonts.google.com/specimen/Unbounded',
    licence: 'SIL Open Font License 1.1',
    attributionRequired: false,
    notes: 'Hub + Aether display face.',
  },
  {
    id: 'google-fonts-inter',
    files: [],
    kind: 'font',
    title: 'Inter',
    author: 'Rasmus Andersson',
    source: 'https://fonts.google.com/specimen/Inter',
    licence: 'SIL Open Font License 1.1',
    attributionRequired: false,
    notes: 'Body face for the hub, Aether, Tidepool and Halcyon.',
  },
  {
    id: 'google-fonts-instrument-serif',
    files: [],
    kind: 'font',
    title: 'Instrument Serif',
    author: 'Instrument',
    source: 'https://fonts.google.com/specimen/Instrument+Serif',
    licence: 'SIL Open Font License 1.1',
    attributionRequired: false,
    notes: 'Monolith display face.',
  },
  {
    id: 'google-fonts-familjen-grotesk',
    files: [],
    kind: 'font',
    title: 'Familjen Grotesk',
    author: 'Skandinaviska Familjen',
    source: 'https://fonts.google.com/specimen/Familjen+Grotesk',
    licence: 'SIL Open Font License 1.1',
    attributionRequired: false,
    notes: 'Monolith body face.',
  },
  {
    id: 'google-fonts-playfair-display',
    files: [],
    kind: 'font',
    title: 'Playfair Display',
    author: 'Claus Eggers Sørensen',
    source: 'https://fonts.google.com/specimen/Playfair+Display',
    licence: 'SIL Open Font License 1.1',
    attributionRequired: false,
    notes: 'Verso display face — interim, pending Fontshare Boska licence check.',
  },
  {
    id: 'google-fonts-newsreader',
    files: [],
    kind: 'font',
    title: 'Newsreader',
    author: 'Production Type',
    source: 'https://fonts.google.com/specimen/Newsreader',
    licence: 'SIL Open Font License 1.1',
    attributionRequired: false,
    notes: 'Verso body face — interim, pending Fontshare Gambetta licence check.',
  },
  {
    id: 'google-fonts-fraunces',
    files: [],
    kind: 'font',
    title: 'Fraunces',
    author: 'Undercase Type',
    source: 'https://fonts.google.com/specimen/Fraunces',
    licence: 'SIL Open Font License 1.1',
    attributionRequired: false,
    notes: 'Tidepool display face (variable).',
  },
  {
    id: 'google-fonts-funnel-display',
    files: [],
    kind: 'font',
    title: 'Funnel Display',
    author: 'Ivo Filipe Teixeira',
    source: 'https://fonts.google.com/specimen/Funnel+Display',
    licence: 'SIL Open Font License 1.1',
    attributionRequired: false,
    notes: 'Halcyon display face.',
  },
] satisfies readonly Credit[];

export function creditsFor(ids: readonly string[]): Credit[] {
  return ids.flatMap((id) => credits.find((c) => c.id === id) ?? []);
}

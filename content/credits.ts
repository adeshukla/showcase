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
  {
    id: 'poly-aether-sneaker-model',
    files: ['sequences/aether/**', 'img/aether/poster.webp'],
    kind: 'model',
    title: 'Sneakers — the mesh rendered for the Aether product film',
    author: 'Poly by Google, via Poly Pizza',
    source: 'https://poly.pizza/m/2cAXk_gG3Eh',
    licence: 'CC BY 4.0',
    attributionRequired: true,
    notes:
      'The .glb is never served to visitors: scripts/render-aether-sequence.mjs renders it offline to 90 WebP frames and a poster, relit and recoloured to the Aether palette. CC-BY requires this credit, which is why it appears on /colophon.',
  },
  {
    id: 'rendered-monolith-stills',
    files: ['img/monolith/*.webp'],
    kind: 'image',
    title: 'Monolith hero render and three detail crops',
    author: 'Adesh Shukla — rendered from the live scene by scripts/render-monolith-stills.mjs',
    source: 'https://lab.devstash.me/monolith',
    licence: 'Original work, rendered in this repository',
    attributionRequired: false,
    notes: 'Rendered from the same React Three Fiber scene as the WebGL turn, so still and live match.',
  },
  {
    id: 'pexels-tidepool-photography',
    files: ['img/tidepool/*.webp'],
    kind: 'image',
    title: 'Tidepool photography — valley, cherries, plantation, drying beds, roaster, cup, beans',
    author:
      'Tiarra Sorte; Michael Burrows; Junpire Nguyen; Speak Media Uganda; cottonbro studio; FFC Aarman',
    source: 'https://www.pexels.com/',
    licence: 'Pexels License',
    attributionRequired: false,
    notes:
      'Direct downloads, not the API (the API would require attribution). Photo ids 32419583, 7125686, 28211567, 37306877, 4820734, 27860686, 4820680. Cropped and graded by scripts/process-tidepool-photos.mjs. No identifiable faces and no third-party brand marks — two otherwise good candidates were rejected for exactly that.',
  },
  {
    id: 'pexels-brew-footage',
    files: ['video/tidepool/brew-*'],
    kind: 'video',
    title: 'Close-up of coffee dripping into a carafe',
    author: 'Antoni Shkraba',
    source: 'https://www.pexels.com/video/close-up-shot-of-dripping-coffee-in-the-pot-4498422/',
    licence: 'Pexels License',
    attributionRequired: false,
    notes:
      'Direct download, 960x540. No identifiable face. Cut to a 4s silent loop (webm 25 KB, mp4 35 KB) for the ambient section.',
  },
  {
    id: 'pexels-roasting-drum-footage',
    files: ['sequences/tidepool/**', 'video/tidepool/*'],
    kind: 'video',
    title: 'Close-up of coffee beans in a roasting machine',
    author: 'Diego Castro Calderon',
    source: 'https://www.pexels.com/video/close-up-of-coffee-beans-in-roasting-machine-34907986/',
    licence: 'Pexels License',
    attributionRequired: false,
    notes:
      'Direct download, 1280x720 at 100fps. Machinery only, no people. Cut to 60 WebP frames for the scroll-scrubbed scene and to a 3s silent loop (webm + mp4, both under 400 KB) for the ambient section.',
  },
  {
    id: 'pexels-table-photography',
    files: ['img/table/*.webp'],
    kind: 'image',
    title: 'Copper & Rye — six plated courses',
    author: 'Various contributors, Pexels',
    source: 'https://www.pexels.com/',
    licence: 'Pexels License',
    attributionRequired: false,
    notes:
      'Direct downloads, not the API (the API would require attribution). Photo ids 28616663, 37336824, 33673934, 27612513, 24186393, 28561584. Graded to one treatment by scripts/source-verticals.mjs. No identifiable faces and no third-party brand marks.',
  },
  {
    id: 'pexels-keystone-photography',
    files: ['img/keystone/*.webp'],
    kind: 'image',
    title: 'Keystone Row — six interiors',
    author: 'Various contributors, Pexels',
    source: 'https://www.pexels.com/',
    licence: 'Pexels License',
    attributionRequired: false,
    notes:
      'Direct downloads, not the API. Photo ids 8146213, 8146214, 8146207, 7587859, 6373484, 9551386. Graded to one treatment by scripts/source-verticals.mjs. Empty rooms only — no identifiable faces, no artwork or signage that would be a third party’s.',
  },
  {
    id: 'pexels-cadence-photography',
    files: ['img/cadence/*.webp'],
    kind: 'image',
    title: 'Cadence Club — six gym interiors',
    author: 'Various contributors, Pexels',
    source: 'https://www.pexels.com/',
    licence: 'Pexels License',
    attributionRequired: false,
    notes:
      'Direct downloads, not the API. Photo ids 1552252, 6389516, 4753890, 6389856, 2261481, 27810156. Graded to one treatment by scripts/source-verticals.mjs. One otherwise good frame (4164515) was rejected for a manufacturer’s mark on a weight plate.',
  },
  {
    id: 'pexels-offcut-photography',
    files: ['img/offcut/*.webp'],
    kind: 'image',
    title: 'Offcut — six studio furniture stills',
    author: 'Various contributors, Pexels',
    source: 'https://www.pexels.com/',
    licence: 'Pexels License',
    attributionRequired: false,
    notes:
      'Direct downloads, not the API. Photo ids 11474966, 33254885, 14188823, 33254880, 7303800, 28302359. Graded to one treatment by scripts/source-verticals.mjs. Studio stills, no people, no marks.',
  },
  {
    id: 'generated-ledgerly-screens',
    files: ['img/ledgerly/*.webp'],
    kind: 'image',
    title: 'Ledgerly — five product screens',
    author: 'Adesh Shukla',
    source: 'scripts/render-ledgerly-ui.mjs',
    licence: 'Original work — no third-party licence',
    attributionRequired: false,
    notes:
      'Generated, not photographed or found. A SaaS page should show its interface, and a rendered screen restyles with the palette and carries no licence. Every company name and figure in them is invented.',
  },
] satisfies readonly Credit[];

export function creditsFor(ids: readonly string[]): Credit[] {
  return ids.flatMap((id) => credits.find((c) => c.id === id) ?? []);
}

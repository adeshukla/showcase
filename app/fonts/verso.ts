// Interim pairing. The brief specifies Boska + Gambetta (Fontshare, ITF Free
// License), which must be self-hosted via next/font/local after a human has
// verified each family is a full release and not a demo listing.
// See docs/DECISIONS.md — 2026-09-12.
import { Playfair_Display, Newsreader } from 'next/font/google';

export const display = Playfair_Display({
  subsets: ['latin'],
  // One static weight, not the whole variable axis: every heading on this
  // route is set at 400, and the variable file cost ~150-350 ms of LCP on the
  // mobile profile. docs/DECISIONS.md, 2026-09-22.
  weight: '400',
  display: 'swap',
  preload: true,
  variable: '--font-display-face',
});

export const body = Newsreader({
  subsets: ['latin'],
  // Body copy is set at 400 throughout. The full variable file was 57 KB on
  // /verso and it is the LCP paragraph's face. docs/DECISIONS.md, 2026-09-22.
  weight: '400',
  display: 'swap',
  preload: false,
  variable: '--font-body-face',
});

/**
 * The specimen's variable instance — same family as `display`, so the route
 * still loads two families, but the full weight axis (400–900) in a second file.
 *
 * Not preloaded, and not applied in the server HTML: SpecimenScene switches the
 * word onto this family only when the section comes near the viewport. The file
 * therefore downloads after LCP, never competing with the heading's small
 * static file. docs/DECISIONS.md, 2026-09-22.
 */
export const specimen = Playfair_Display({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--font-specimen-face',
});

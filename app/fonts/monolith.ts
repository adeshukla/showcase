import { Instrument_Serif, Familjen_Grotesk } from 'next/font/google';

export const display = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  preload: true,
  variable: '--font-display-face',
});

export const body = Familjen_Grotesk({
  subsets: ['latin'],
  // Body copy is set at 400 throughout. The full variable file was 57 KB on
  // /verso and it is the LCP paragraph's face. docs/DECISIONS.md, 2026-09-22.
  weight: '400',
  display: 'swap',
  preload: false,
  variable: '--font-body-face',
});

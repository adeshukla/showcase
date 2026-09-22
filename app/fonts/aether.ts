import { Unbounded, Inter } from 'next/font/google';

export const display = Unbounded({
  subsets: ['latin'],
  // One static weight, not the whole variable axis: every heading on this
  // route is set at 400, and the variable file cost ~150-350 ms of LCP on the
  // mobile profile. docs/DECISIONS.md, 2026-09-22.
  weight: '400',
  display: 'swap',
  preload: true,
  variable: '--font-display-face',
});

export const body = Inter({
  subsets: ['latin'],
  // Body copy is set at 400 throughout. The full variable file was 57 KB on
  // /verso and it is the LCP paragraph's face. docs/DECISIONS.md, 2026-09-22.
  weight: '400',
  display: 'swap',
  preload: false,
  variable: '--font-body-face',
});

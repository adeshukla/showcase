import { Funnel_Display, Inter } from 'next/font/google';

export const display = Funnel_Display({
  subsets: ['latin'],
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

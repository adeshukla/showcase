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
  display: 'swap',
  preload: false,
  variable: '--font-body-face',
});

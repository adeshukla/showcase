import { Funnel_Display, Inter } from 'next/font/google';

export const display = Funnel_Display({
  subsets: ['latin'],
  display: 'swap',
  preload: true,
  variable: '--font-display-face',
});

export const body = Inter({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--font-body-face',
});

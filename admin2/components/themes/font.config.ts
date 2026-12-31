import localFont from 'next/font/local';

import { cn } from '@admin2/lib/utils';

const fontSans = localFont({
  src: '../../../app/fonts/geist-latin-wght-normal.woff2',
  variable: '--font-sans',
  display: 'swap',
});

const fontMono = localFont({
  src: '../../../app/fonts/geist-mono-latin-wght-normal.woff2',
  variable: '--font-mono',
  display: 'swap',
});

const fontSourceCodePro = localFont({
  src: '../../../app/fonts/source-code-pro-latin-wght-normal.woff2',
  variable: '--font-source-code-pro',
  display: 'swap',
});

const fontInstrument = localFont({
  src: '../../../app/fonts/instrument-sans-latin-wght-normal.woff2',
  variable: '--font-instrument',
  display: 'swap',
});

const fontNotoMono = localFont({
  src: '../../../app/fonts/noto-sans-mono-latin-wght-normal.woff2',
  variable: '--font-noto-mono',
  display: 'swap',
});

const fontMullish = localFont({
  src: '../../../app/fonts/mulish-latin-wght-normal.woff2',
  variable: '--font-mullish',
  display: 'swap',
});

const fontInter = localFont({
  src: '../../../app/fonts/inter-latin-wght-normal.woff2',
  variable: '--font-inter',
  display: 'swap',
});

const fontArchitectsDaughter = localFont({
  src: '../../../app/fonts/architects-daughter-latin-400-normal.woff2',
  variable: '--font-architects-daughter',
  display: 'swap',
});

const fontDMSans = localFont({
  src: '../../../app/fonts/dm-sans-latin-wght-normal.woff2',
  variable: '--font-dm-sans',
  display: 'swap',
});

const fontFiraCode = localFont({
  src: '../../../app/fonts/fira-code-latin-wght-normal.woff2',
  variable: '--font-fira-code',
  display: 'swap',
});

const fontOutfit = localFont({
  src: '../../../app/fonts/outfit-latin-wght-normal.woff2',
  variable: '--font-outfit',
  display: 'swap',
});

const fontSpaceMono = localFont({
  src: [ { path: '../../../app/fonts/space-mono-latin-400-normal.woff2', weight: '400' }, { path: '../../../app/fonts/space-mono-latin-700-normal.woff2', weight: '700' } ],
  variable: '--font-space-mono',
  display: 'swap',
});

const fontJetBrainsMono = localFont({
  src: '../../../app/fonts/jetbrains-mono-latin-wght-normal.woff2',
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

const fontMerriweather = localFont({
  src: '../../../app/fonts/merriweather-latin-wght-normal.woff2',
  variable: '--font-merriweather',
  display: 'swap',
});

const fontPlayfairDisplay = localFont({
  src: '../../../app/fonts/playfair-display-latin-wght-normal.woff2',
  variable: '--font-playfair-display',
  display: 'swap',
});

export const fontVariables = cn(
  fontSans.variable,
  fontMono.variable,
  fontSourceCodePro.variable,
  fontInstrument.variable,
  fontNotoMono.variable,
  fontMullish.variable,
  fontInter.variable,
  fontArchitectsDaughter.variable,
  fontDMSans.variable,
  fontFiraCode.variable,
  fontOutfit.variable,
  fontSpaceMono.variable,
  fontJetBrainsMono.variable,
  fontMerriweather.variable,
  fontPlayfairDisplay.variable
);

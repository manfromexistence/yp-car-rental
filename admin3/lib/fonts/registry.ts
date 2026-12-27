import localFont from 'next/font/local';

import { GeistPixelSquare } from "geist/font/pixel";
import { GeistSerif } from "geist/font/serif/variable";

const inter = localFont({
  src: '../../../app/fonts/inter-latin-wght-normal.woff2',
  variable: '--font-inter',
  display: 'swap',
});

const notoSans = localFont({
  src: '../../../app/fonts/noto-sans-latin-wght-normal.woff2',
  variable: '--font-noto-sans',
  display: 'swap',
});

const roboto = localFont({
  src: '../../../app/fonts/roboto-latin-wght-normal.woff2',
  variable: '--font-roboto',
  display: 'swap',
});

const geist = localFont({
  src: '../../../app/fonts/geist-latin-wght-normal.woff2',
  variable: '--font-geist',
  display: 'swap',
});

const outfit = localFont({
  src: '../../../app/fonts/outfit-latin-wght-normal.woff2',
  variable: '--font-outfit',
  display: 'swap',
});

const geistMono = localFont({
  src: '../../../app/fonts/geist-mono-latin-wght-normal.woff2',
  variable: '--font-geist-mono',
  display: 'swap',
});

const dmSans = localFont({
  src: '../../../app/fonts/dm-sans-latin-wght-normal.woff2',
  variable: '--font-dm-sans',
  display: 'swap',
});

const nunitoSans = localFont({
  src: '../../../app/fonts/nunito-sans-latin-wght-normal.woff2',
  variable: '--font-nunito-sans',
  display: 'swap',
});

const figtree = localFont({
  src: '../../../app/fonts/figtree-latin-wght-normal.woff2',
  variable: '--font-figtree',
  display: 'swap',
});

const raleway = localFont({
  src: '../../../app/fonts/raleway-latin-wght-normal.woff2',
  variable: '--font-raleway',
  display: 'swap',
});

const publicSans = localFont({
  src: '../../../app/fonts/public-sans-latin-wght-normal.woff2',
  variable: '--font-public-sans',
  display: 'swap',
});

const jetBrainsMono = localFont({
  src: '../../../app/fonts/jetbrains-mono-latin-wght-normal.woff2',
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

const notoSerif = localFont({
  src: '../../../app/fonts/noto-serif-latin-wght-normal.woff2',
  variable: '--font-noto-serif',
  display: 'swap',
});

const robotoSlab = localFont({
  src: '../../../app/fonts/roboto-slab-latin-wght-normal.woff2',
  variable: '--font-roboto-slab',
  display: 'swap',
});

const merriweather = localFont({
  src: '../../../app/fonts/merriweather-latin-wght-normal.woff2',
  variable: '--font-merriweather',
  display: 'swap',
});

const lora = localFont({
  src: '../../../app/fonts/lora-latin-wght-normal.woff2',
  variable: '--font-lora',
  display: 'swap',
});

const playfairDisplay = localFont({
  src: '../../../app/fonts/playfair-display-latin-wght-normal.woff2',
  variable: '--font-playfair-display',
  display: 'swap',
});

export const fontRegistry = {
  geist: {
    label: "Geist",
    font: geist,
  },
  inter: {
    label: "Inter",
    font: inter,
  },
  notoSans: {
    label: "Noto Sans",
    font: notoSans,
  },
  nunitoSans: {
    label: "Nunito Sans",
    font: nunitoSans,
  },
  figtree: {
    label: "Figtree",
    font: figtree,
  },
  roboto: {
    label: "Roboto",
    font: roboto,
  },
  raleway: {
    label: "Raleway",
    font: raleway,
  },
  dmSans: {
    label: "DM Sans",
    font: dmSans,
  },
  publicSans: {
    label: "Public Sans",
    font: publicSans,
  },
  outfit: {
    label: "Outfit",
    font: outfit,
  },
  geistMono: {
    label: "Geist Mono",
    font: geistMono,
  },
  geistPixelSquare: {
    label: "Geist Pixel Square",
    font: GeistPixelSquare,
  },
  jetBrainsMono: {
    label: "JetBrains Mono",
    font: jetBrainsMono,
  },
  geistSerif: {
    label: "Geist Serif",
    font: GeistSerif,
  },
  notoSerif: {
    label: "Noto Serif",
    font: notoSerif,
  },
  robotoSlab: {
    label: "Roboto Slab",
    font: robotoSlab,
  },
  merriweather: {
    label: "Merriweather",
    font: merriweather,
  },
  lora: {
    label: "Lora",
    font: lora,
  },
  playfairDisplay: {
    label: "Playfair Display",
    font: playfairDisplay,
  },
} as const;

export type FontKey = keyof typeof fontRegistry;

export const fontKeys = Object.keys(fontRegistry) as FontKey[];

export const fontVars = Object.values(fontRegistry)
  .map(({ font }) => font.variable)
  .join(" ");

export const fontOptions = fontKeys.map((key) => ({
  key,
  label: fontRegistry[key].label,
}));

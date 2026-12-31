const makeFont = (variable: string) => ({ variable, className: "" });

const inter = makeFont("--font-inter");
const notoSans = makeFont("--font-noto-sans");
const roboto = makeFont("--font-roboto");
const geist = makeFont("--font-geist");
const outfit = makeFont("--font-outfit");
const geistMono = makeFont("--font-geist-mono");
const dmSans = makeFont("--font-dm-sans");
const nunitoSans = makeFont("--font-nunito-sans");
const figtree = makeFont("--font-figtree");
const raleway = makeFont("--font-raleway");
const publicSans = makeFont("--font-public-sans");
const jetBrainsMono = makeFont("--font-jetbrains-mono");
const notoSerif = makeFont("--font-noto-serif");
const robotoSlab = makeFont("--font-roboto-slab");
const merriweather = makeFont("--font-merriweather");
const lora = makeFont("--font-lora");
const playfairDisplay = makeFont("--font-playfair-display");
const GeistPixelSquare = makeFont("--font-geist-pixel-square");
const GeistSerif = makeFont("--font-geist-serif");

export const fontRegistry = {
  geist: { label: "Geist", font: geist },
  inter: { label: "Inter", font: inter },
  notoSans: { label: "Noto Sans", font: notoSans },
  nunitoSans: { label: "Nunito Sans", font: nunitoSans },
  figtree: { label: "Figtree", font: figtree },
  roboto: { label: "Roboto", font: roboto },
  raleway: { label: "Raleway", font: raleway },
  dmSans: { label: "DM Sans", font: dmSans },
  publicSans: { label: "Public Sans", font: publicSans },
  outfit: { label: "Outfit", font: outfit },
  geistMono: { label: "Geist Mono", font: geistMono },
  geistPixelSquare: { label: "Geist Pixel Square", font: GeistPixelSquare },
  jetBrainsMono: { label: "JetBrains Mono", font: jetBrainsMono },
  geistSerif: { label: "Geist Serif", font: GeistSerif },
  notoSerif: { label: "Noto Serif", font: notoSerif },
  robotoSlab: { label: "Roboto Slab", font: robotoSlab },
  merriweather: { label: "Merriweather", font: merriweather },
  lora: { label: "Lora", font: lora },
  playfairDisplay: { label: "Playfair Display", font: playfairDisplay },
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

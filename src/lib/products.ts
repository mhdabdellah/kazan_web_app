export type ProductId = "classic" | "tropical" | "ceremony";
export type HsCode = "6203.11" | "6203.12" | "6203.19";
export type ColourId =
  | "deepNavy"
  | "charcoal"
  | "midnightBlack"
  | "sandBeige"
  | "lightGrey"
  | "royalBlue"
  | "black"
  | "emerald"
  | "deepIndigo"
  | "burgundy";

export interface Colour {
  id: ColourId;
  hex: string;
}

export interface Product {
  id: ProductId;
  hs: HsCode;
  /** Shown as a ribbon on the card (copy lives in the dictionary). */
  highlight?: boolean;
  gsm: { min: number; max: number };
  colours: readonly Colour[];
  /** Placeholder path — drop the real lookbook photo at this location. */
  image: string;
  /** Tone used behind placeholder artwork. */
  accent: string;
}

export const PRODUCTS: readonly Product[] = [
  {
    id: "classic",
    hs: "6203.11",
    gsm: { min: 240, max: 260 },
    colours: [
      { id: "deepNavy", hex: "#1B2A4A" },
      { id: "charcoal", hex: "#36393F" },
      { id: "midnightBlack", hex: "#141518" },
    ],
    image: "/images/classic-wool.jpg",
    accent: "#1B2A4A",
  },
  {
    id: "tropical",
    hs: "6203.12",
    highlight: true,
    gsm: { min: 190, max: 210 },
    colours: [
      { id: "sandBeige", hex: "#C8B598" },
      { id: "lightGrey", hex: "#B8BDC4" },
      { id: "royalBlue", hex: "#254A8A" },
    ],
    image: "/images/tropical-business.jpg",
    accent: "#C8B598",
  },
  {
    id: "ceremony",
    hs: "6203.19",
    gsm: { min: 220, max: 240 },
    colours: [
      { id: "black", hex: "#111111" },
      { id: "emerald", hex: "#144A39" },
      { id: "deepIndigo", hex: "#1C2559" },
      { id: "burgundy", hex: "#5C1A28" },
    ],
    image: "/images/ceremony-blend.jpg",
    accent: "#144A39",
  },
] as const;

export const HS_FILTERS = ["all", "6203.11", "6203.12", "6203.19"] as const;
export type HsFilter = (typeof HS_FILTERS)[number];

export const PRODUCT_IDS: readonly ProductId[] = PRODUCTS.map((p) => p.id);
export const COLOUR_IDS: readonly ColourId[] = PRODUCTS.flatMap((p) => p.colours.map((c) => c.id));

export function getProduct(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

export function getColour(productId: string, colourId: string): Colour | undefined {
  return getProduct(productId)?.colours.find((c) => c.id === colourId);
}

export function formatGsm(p: Product): string {
  return `${p.gsm.min}–${p.gsm.max}`;
}

/** Fabric-weight reference used by the climate gauge. */
export const WINTER_WOOL_GSM = 340;

/** EU 46–60 size run (indicative body measurements, cm). */
export const SIZE_CHART = [
  { eu: 46, chest: 92, waist: 80, length: 72 },
  { eu: 48, chest: 96, waist: 84, length: 73 },
  { eu: 50, chest: 100, waist: 88, length: 74 },
  { eu: 52, chest: 104, waist: 92, length: 75 },
  { eu: 54, chest: 108, waist: 96, length: 76 },
  { eu: 56, chest: 112, waist: 100, length: 77 },
  { eu: 58, chest: 116, waist: 104, length: 78 },
  { eu: 60, chest: 120, waist: 108, length: 79 },
] as const;

/** HS 2022 subheadings covered by the KAZAN range. */
export const HS_TABLE: readonly { code: HsCode; productId: ProductId }[] = PRODUCTS.map((p) => ({
  code: p.hs,
  productId: p.id,
}));

export const LOGISTICS = {
  origins: ["istanbul", "mersin"],
  gateways: ["mombasa", "daressalaam", "libreville", "douala"],
} as const;
export type GatewayId = (typeof LOGISTICS.gateways)[number];

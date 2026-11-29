/**
 * Company contact details used across the site.
 * TODO(client): replace the placeholder values below with the real export-desk details.
 */
export const site = {
  name: "KAZAN Menswear",
  legalTagline: "Made in Türkiye",
  email: "export@kazanmenswear.com",
  phoneDisplay: "+90 212 000 00 00",
  phoneHref: "tel:+902120000000",
  whatsappHref: "https://wa.me/905000000000",
  whatsappDisplay: "+90 500 000 00 00",
} as const;

export const SUITS_PER_CARTON = 10;
export const MIN_SUITS_PER_LINE = 50;
export const LEAD_TIME_WEEKS = { min: 3, max: 4 } as const;

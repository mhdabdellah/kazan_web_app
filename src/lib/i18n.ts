export const locales = ["en", "tr", "fr", "ar", "sw", "am", "so", "ln"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";
export const LOCALE_COOKIE = "NEXT_LOCALE";

export type Direction = "ltr" | "rtl";

export interface LocaleMeta {
  /** Name written in the language itself. */
  native: string;
  /** Name in English, for accessibility. */
  english: string;
  dir: Direction;
  /** Short badge shown in the switcher. */
  short: string;
}

export const localeMeta: Record<Locale, LocaleMeta> = {
  en: { native: "English", english: "English", dir: "ltr", short: "EN" },
  tr: { native: "Türkçe", english: "Turkish", dir: "ltr", short: "TR" },
  fr: { native: "Français", english: "French", dir: "ltr", short: "FR" },
  ar: { native: "العربية", english: "Arabic", dir: "rtl", short: "AR" },
  sw: { native: "Kiswahili", english: "Swahili", dir: "ltr", short: "SW" },
  am: { native: "አማርኛ", english: "Amharic", dir: "ltr", short: "AM" },
  so: { native: "Soomaali", english: "Somali", dir: "ltr", short: "SO" },
  ln: { native: "Lingála", english: "Lingala", dir: "ltr", short: "LN" },
};

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

/** Picks the best supported locale from an Accept-Language header. */
export function matchLocale(acceptLanguage: string | null): Locale {
  if (!acceptLanguage) return defaultLocale;
  const requested = acceptLanguage
    .split(",")
    .map((part) => {
      const [tag, q] = part.trim().split(";q=");
      return { tag: tag.toLowerCase().split("-")[0], q: q ? Number.parseFloat(q) : 1 };
    })
    .filter((item) => item.tag && !Number.isNaN(item.q))
    .sort((a, b) => b.q - a.q);
  for (const { tag } of requested) {
    if (isLocale(tag)) return tag;
  }
  return defaultLocale;
}

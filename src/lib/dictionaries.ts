import type en from "@/dictionaries/en.json";
import type { Locale } from "./i18n";

/** Typed dictionary — every locale file must match the structure of en.json. */
export type Dictionary = typeof en;

const loaders: Record<Locale, () => Promise<Dictionary>> = {
  en: () => import("@/dictionaries/en.json").then((m) => m.default),
  tr: () => import("@/dictionaries/tr.json").then((m) => m.default),
  fr: () => import("@/dictionaries/fr.json").then((m) => m.default),
  ar: () => import("@/dictionaries/ar.json").then((m) => m.default),
  sw: () => import("@/dictionaries/sw.json").then((m) => m.default),
  am: () => import("@/dictionaries/am.json").then((m) => m.default),
  so: () => import("@/dictionaries/so.json").then((m) => m.default),
  ln: () => import("@/dictionaries/ln.json").then((m) => m.default),
};

export function getDictionary(locale: Locale): Promise<Dictionary> {
  return loaders[locale]();
}

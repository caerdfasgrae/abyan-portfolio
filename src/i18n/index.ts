import { en } from "./en";
import { id } from "./id";
import { ja } from "./ja";
import type { Dictionary, Locale } from "./types";

const DICTIONARIES: Record<Locale, Dictionary> = { en, ja, id };

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale];
}

export { isLocale, LOCALES } from "./types";
export type { Dictionary, Locale } from "./types";

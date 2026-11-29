import type { Locale } from "./config";

const dictionaries = {
  pt: () => import("./dictionaries/pt.json").then((mod) => mod.default),
  en: () => import("./dictionaries/en.json").then((mod) => mod.default),
  es: () => import("./dictionaries/es.json").then((mod) => mod.default),
};

export async function getDictionary(locale: Locale) {
  return dictionaries[locale]();
}

export type Dictionary = Awaited<ReturnType<typeof getDictionary>>;
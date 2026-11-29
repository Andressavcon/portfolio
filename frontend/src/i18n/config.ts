export const locales = ["pt", "en", "es"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "pt";

export function hasLocale(valor: string): valor is Locale {
  return (locales as readonly string[]).includes(valor);
}
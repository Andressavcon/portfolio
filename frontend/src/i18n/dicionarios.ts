import type { Locale } from "./config";

const dicionarios = {
  pt: () => import("./dicionarios/pt.json").then((modulo) => modulo.default),
  en: () => import("./dicionarios/en.json").then((modulo) => modulo.default),
  es: () => import("./dicionarios/es.json").then((modulo) => modulo.default),
};

export async function obterDicionario(idioma: Locale) {
  return dicionarios[idioma]();
}

export type Dicionario = Awaited<ReturnType<typeof obterDicionario>>;
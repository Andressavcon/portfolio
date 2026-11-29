import Link from "next/link";
import { locales, type Locale } from "@/i18n/config";

type SeletorIdiomaProps = {
  atual: Locale;
  rotulo: string;
};

export function SeletorIdioma({ atual, rotulo }: SeletorIdiomaProps) {
  return (
    <nav aria-label={rotulo} className="flex gap-1 font-mono text-xs tracking-widest">
      {locales.map((idioma) => {
        const ativo = idioma === atual;
        return (
          <Link
            key={idioma}
            href={`/${idioma}`}
            hrefLang={idioma}
            aria-current={ativo ? "page" : undefined}
            className={`rounded-md px-2 py-1 transition-colors ${
              ativo ? "text-ambar" : "text-nevoa hover:text-inherit"
            }`}
          >
            {idioma.toUpperCase()}
          </Link>
        );
      })}
    </nav>
  );
}
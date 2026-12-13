import Link from "next/link";
import { locales, type Locale } from "@/i18n/config";

type LanguageSwitcherProps = {
  current: Locale;
  label: string;
  replace?: boolean;
};

export function LanguageSwitcher({ current, label, replace }: LanguageSwitcherProps) {
  return (
    <nav aria-label={label} className="flex gap-1 font-mono text-xs tracking-widest">
      {locales.map((locale) => {
        const isActive = locale === current;
        return (
          <Link
            key={locale}
            href={`/${locale}`}
            hrefLang={locale}
            replace={replace}
            aria-current={isActive ? "page" : undefined}
            className={`rounded-md px-2 py-1 transition-colors ${
              isActive ? "text-brand-amber" : "text-brand-mist hover:text-inherit"
            }`}
          >
            {locale.toUpperCase()}
          </Link>
        );
      })}
    </nav>
  );
}
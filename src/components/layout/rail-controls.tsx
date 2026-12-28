"use client";

import { Moon, Sun } from "lucide-react";
import Link from "next/link";
import type { Dictionary, Locale } from "@/i18n";

const LOCALE_LABELS: Array<{ code: Locale; desktop: string; mobile: string; aria: string }> = [
  { code: "en", desktop: "EN", mobile: "EN", aria: "English" },
  { code: "ja", desktop: "日本語", mobile: "JA", aria: "Japanese" },
  { code: "id", desktop: "ID", mobile: "ID", aria: "Bahasa Indonesia" },
];

const SWITCHER_ARIA: Record<Locale, string> = {
  en: "Language switcher",
  ja: "言語切り替え",
  id: "Pemilih bahasa",
};

export function buildLocaleHref(pathname: string, targetLocale: Locale): string {
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length === 0) return `/${targetLocale}`;
  if (segments[0] === "en" || segments[0] === "ja" || segments[0] === "id") {
    segments[0] = targetLocale;
    return `/${segments.join("/")}`;
  }
  return `/${targetLocale}/${segments.join("/")}`;
}

export function RailLocaleThemeControls({
  locale,
  pathname,
  dict,
  isDark,
  onToggleTheme,
  variant,
}: {
  locale: Locale;
  pathname: string;
  dict: Dictionary;
  isDark: boolean;
  onToggleTheme: () => void;
  variant: "mobile" | "desktop";
}) {
  const isMobile = variant === "mobile";

  return (
    <>
      <div
        role="group"
        aria-label={SWITCHER_ARIA[locale]}
        className="inline-flex shrink-0 items-center rounded-md border border-hairline bg-canvas p-0.5"
      >
        {LOCALE_LABELS.map((item) => {
          const active = item.code === locale;
          return (
            <Link
              key={item.code}
              href={buildLocaleHref(pathname, item.code)}
              aria-label={item.aria}
              aria-current={active ? "page" : undefined}
              className={`craft-interactive inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-[4px] font-mono text-xs font-medium ${
                isMobile ? "min-w-[34px] px-1.5" : "min-w-[38px] px-2.5"
              } ${
                active
                  ? "bg-matcha text-on-matcha"
                  : "text-muted hover:bg-rail hover:text-ink"
              }`}
            >
              {isMobile ? item.mobile : item.desktop}
            </Link>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onToggleTheme}
        aria-label={isDark ? dict.nav.switchThemeToLight : dict.nav.switchThemeToDark}
        className={`craft-interactive inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-md border border-hairline bg-canvas text-ink ${
          isMobile ? "hover:border-matcha/60" : "hover:border-matcha/60 hover:text-matcha"
        }`}
      >
        {isDark ? (
          <Sun className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Moon className="h-4 w-4" aria-hidden="true" />
        )}
      </button>
    </>
  );
}

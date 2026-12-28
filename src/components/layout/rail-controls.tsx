"use client";

import { Moon, Sun } from "lucide-react";
import Link from "next/link";
import type { Dictionary, Locale } from "@/i18n";

const LOCALE_LABELS: Array<{ code: Locale; label: string; aria: string }> = [
  { code: "en", label: "EN", aria: "English" },
  { code: "ja", label: "日本語", aria: "日本語" },
  { code: "id", label: "ID", aria: "Bahasa Indonesia" },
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
              className={`craft-interactive inline-flex items-center justify-center whitespace-nowrap rounded-[4px] font-mono font-medium ${
                isMobile ? "min-h-[40px] min-w-[30px] px-1.5 text-[11px]" : "min-h-[44px] min-w-[38px] px-2.5 text-xs"
              } ${
                active
                  ? "bg-matcha text-on-matcha"
                  : "text-muted hover:bg-rail hover:text-ink"
              }`}
            >
              {item.label}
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

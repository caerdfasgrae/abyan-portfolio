"use client";

import { Menu, Moon, Sun, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { Dictionary, Locale } from "@/i18n";

const LOCALE_LABELS: Array<{ code: Locale; label: string; aria: string }> = [
  { code: "en", label: "EN", aria: "English" },
  { code: "ja", label: "日本語", aria: "Japanese" },
  { code: "id", label: "ID", aria: "Bahasa Indonesia" },
];

function buildLocaleHref(pathname: string, targetLocale: Locale): string {
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length === 0) return `/${targetLocale}`;
  if (segments[0] === "en" || segments[0] === "ja" || segments[0] === "id") {
    segments[0] = targetLocale;
    return `/${segments.join("/")}`;
  }
  return `/${targetLocale}/${segments.join("/")}`;
}

export function SiteHeader({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const pathname = usePathname() || `/${locale}`;
  const [menuOpen, setMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    document.documentElement.classList.toggle("dark", nextDark);
    try {
      localStorage.setItem("abyan-theme", nextDark ? "dark" : "light");
    } catch {
      // Ignore storage errors in private browsing contexts
    }
  };

  const navLinks = [
    { href: `/${locale}#work`, label: dict.nav.work },
    { href: `/${locale}#architecture`, label: dict.nav.architecture },
    { href: `/${locale}#experience`, label: dict.nav.experience },
    { href: `/${locale}#credentials`, label: dict.nav.credentials },
    { href: `/${locale}/resume`, label: dict.nav.resume },
  ];

  return (
    <header className="no-print sticky top-0 z-40 border-b border-hairline bg-canvas/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2.5 sm:gap-4 sm:px-6 sm:py-3 lg:px-8">
        <Link
          href={`/${locale}`}
          className="editorial-interactive flex min-h-[44px] shrink-0 items-center gap-2.5 pr-1 sm:gap-3"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/logo-mark.png"
            alt="AZ"
            width={34}
            height={34}
            className="h-[34px] w-[34px] shrink-0 rounded-[4px] border border-hairline object-cover"
          />
          <span className="flex flex-col leading-tight">
            <span className="whitespace-nowrap font-display text-sm font-bold tracking-tight text-ink sm:text-base">
              <span className="sm:hidden">Abyan N. Z.</span>
              <span className="hidden sm:inline">Abyan N. Zachary</span>
            </span>
            <span className="hidden whitespace-nowrap font-mono text-[11px] uppercase tracking-wider text-muted sm:inline">
              SWE · Applied ML
            </span>
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="editorial-interactive inline-flex min-h-[44px] items-center rounded px-3 text-sm font-medium text-muted hover:bg-subtle hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <div
            role="group"
            aria-label="Language switcher"
            className="inline-flex shrink-0 items-center rounded border border-hairline bg-surface p-0.5"
          >
            {LOCALE_LABELS.map((item) => {
              const active = item.code === locale;
              return (
                <Link
                  key={item.code}
                  href={buildLocaleHref(pathname, item.code)}
                  aria-label={item.aria}
                  aria-current={active ? "page" : undefined}
                  className={`editorial-interactive inline-flex min-h-[38px] min-w-[34px] items-center justify-center whitespace-nowrap rounded-[3px] px-2 font-mono text-xs font-medium ${
                    active
                      ? "bg-accent text-on-accent"
                      : "text-muted hover:bg-subtle hover:text-ink"
                  }`}
                >
                  {item.code === "ja" ? (
                    <>
                      <span className="sm:hidden">JP</span>
                      <span className="hidden sm:inline">{item.label}</span>
                    </>
                  ) : (
                    item.label
                  )}
                </Link>
              );
            })}
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? dict.nav.switchThemeToLight : dict.nav.switchThemeToDark}
            className="editorial-interactive inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded border border-hairline bg-surface text-ink hover:bg-subtle"
          >
            {isDark ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? dict.nav.closeMenu : dict.nav.openMenu}
            className="editorial-interactive inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded border border-hairline bg-surface text-ink hover:bg-subtle md:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {menuOpen ? (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-hairline bg-surface px-4 py-3 md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {navLinks.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="editorial-interactive flex min-h-[44px] items-center rounded px-3 text-sm font-medium text-ink hover:bg-subtle"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}

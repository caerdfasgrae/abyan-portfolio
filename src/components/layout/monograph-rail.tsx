"use client";

import { ArrowUpRight, Menu, Moon, Sun, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { Dictionary, Locale } from "@/i18n";

const LOCALE_LABELS: Array<{ code: Locale; desktop: string; mobile: string; aria: string }> = [
  { code: "en", desktop: "EN", mobile: "EN", aria: "English" },
  { code: "ja", desktop: "日本語", mobile: "JP", aria: "Japanese" },
  { code: "id", desktop: "ID", mobile: "ID", aria: "Bahasa Indonesia" },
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

export function MonographRail({ locale, dict }: { locale: Locale; dict: Dictionary }) {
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

  const navItems = [
    { href: `/${locale}#intro`, label: dict.nav.intro },
    { href: `/${locale}#systems`, label: dict.nav.systems },
    { href: `/${locale}#honors`, label: dict.nav.honors },
    { href: `/${locale}#experience`, label: dict.nav.experience },
    { href: `/${locale}/resume`, label: dict.nav.resume },
  ];

  return (
    <>
      {/* Mobile / Tablet Single-Row Sticky Bar (< lg) */}
      <header className="no-print sticky top-0 z-40 border-b border-hairline bg-rail/95 backdrop-blur-sm lg:hidden">
        <div className="flex items-center justify-between gap-2 px-4 py-2.5">
          <Link
            href={`/${locale}`}
            className="craft-interactive flex min-h-[44px] shrink-0 items-center gap-2.5"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/logo-mark.png"
              alt="AZ"
              width={34}
              height={34}
              className="h-[34px] w-[34px] shrink-0 rounded-[4px] border border-hairline object-cover"
            />
            <span className="whitespace-nowrap font-display text-lg font-normal tracking-tight text-ink">
              Abyan N. Z.
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-1.5">
            <div
              role="group"
              aria-label="Language switcher"
              className="inline-flex shrink-0 items-center rounded bg-canvas p-0.5"
            >
              {LOCALE_LABELS.map((item) => {
                const active = item.code === locale;
                return (
                  <Link
                    key={item.code}
                    href={buildLocaleHref(pathname, item.code)}
                    aria-label={item.aria}
                    aria-current={active ? "page" : undefined}
                    className={`craft-interactive inline-flex min-h-[38px] min-w-[34px] items-center justify-center whitespace-nowrap rounded px-2 font-mono text-xs font-medium ${
                      active ? "bg-matcha text-on-matcha" : "text-muted hover:text-ink"
                    }`}
                  >
                    {item.mobile}
                  </Link>
                );
              })}
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? dict.nav.switchThemeToLight : dict.nav.switchThemeToDark}
              className="craft-interactive inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded bg-canvas text-ink"
            >
              {isDark ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? dict.nav.closeMenu : dict.nav.openMenu}
              className="craft-interactive inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded bg-canvas text-ink"
            >
              {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {menuOpen ? (
          <nav aria-label="Mobile navigation" className="border-t border-hairline bg-canvas px-4 py-3">
            <ul className="flex flex-col gap-1">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className="craft-interactive flex min-h-[44px] items-center px-2 text-sm font-medium text-ink hover:text-matcha"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </header>

      {/* Desktop Sticky Left Monograph Rail (>= lg) */}
      <aside className="no-print hidden lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-[276px] lg:shrink-0 lg:flex-col lg:justify-between lg:border-r lg:border-hairline lg:bg-rail lg:px-7 lg:py-9">
        <div>
          <Link href={`/${locale}`} className="craft-interactive inline-flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/logo-mark.png"
              alt="AZ"
              width={42}
              height={42}
              className="h-[42px] w-[42px] rounded-[4px] border border-hairline object-cover"
            />
          </Link>

          <h2 className="mt-5 font-display text-2xl leading-tight text-ink">
            Abyan Nandana Zachary
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            {dict.nav.railTagline}
          </p>

          <nav aria-label="Primary" className="mt-8 border-t border-hairline pt-6">
            <ul className="space-y-1">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="craft-interactive flex min-h-[44px] items-center justify-between text-sm font-medium text-muted hover:text-ink"
                  >
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="space-y-4 border-t border-hairline pt-6">
          <div className="flex items-center justify-between gap-2">
            <div
              role="group"
              aria-label="Language switcher"
              className="inline-flex items-center rounded bg-canvas p-0.5"
            >
              {LOCALE_LABELS.map((item) => {
                const active = item.code === locale;
                return (
                  <Link
                    key={item.code}
                    href={buildLocaleHref(pathname, item.code)}
                    aria-label={item.aria}
                    aria-current={active ? "page" : undefined}
                    className={`craft-interactive inline-flex min-h-[36px] items-center justify-center whitespace-nowrap rounded px-2 font-mono text-xs font-medium ${
                      active ? "bg-matcha text-on-matcha" : "text-muted hover:text-ink"
                    }`}
                  >
                    {item.desktop}
                  </Link>
                );
              })}
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? dict.nav.switchThemeToLight : dict.nav.switchThemeToDark}
              className="craft-interactive inline-flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded bg-canvas text-ink hover:text-matcha"
            >
              {isDark ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
            </button>
          </div>

          <div className="flex items-center gap-4 text-xs text-muted">
            <a
              href="https://github.com/caerdfasgrae"
              target="_blank"
              rel="noreferrer"
              className="craft-interactive inline-flex items-center gap-1 hover:text-matcha"
            >
              <span>GitHub</span>
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </a>
            <a
              href="https://linkedin.com/in/abyannandanaz"
              target="_blank"
              rel="noreferrer"
              className="craft-interactive inline-flex items-center gap-1 hover:text-matcha"
            >
              <span>LinkedIn</span>
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
          <p className="font-mono text-[11px] text-muted">{dict.nav.railMeta}</p>
        </div>
      </aside>
    </>
  );
}

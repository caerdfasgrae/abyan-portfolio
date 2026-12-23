"use client";

import { ArrowUpRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { Dictionary, Locale } from "@/i18n";
import { openCommandPalette } from "./command-palette";
import { RailLocaleThemeControls } from "./rail-controls";

const HOME_SECTION_IDS = ["intro", "systems", "honors", "experience"] as const;

export function MonographRail({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const pathname = usePathname() || `/${locale}`;
  const [menuOpen, setMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const [activeSection, setActiveSection] = useState<string>("intro");

  const isResumePage = pathname.endsWith("/resume");
  const isWorkPage = pathname.includes("/work/");
  const isHomePage = !isResumePage && !isWorkPage;

  useEffect(() => {
    const syncTheme = () => setIsDark(document.documentElement.classList.contains("dark"));
    syncTheme();
    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isHomePage) {
      setActiveSection(isResumePage ? "resume" : "systems");
      return;
    }

    const elements = HOME_SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    if (elements.length === 0) return;

    const visibleRatios = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          visibleRatios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        }
        let bestId = activeSection;
        let bestScore = -1;
        for (const id of HOME_SECTION_IDS) {
          const score = visibleRatios.get(id) ?? 0;
          if (score > bestScore && score > 0) {
            bestScore = score;
            bestId = id;
          }
        }
        if (bestScore > 0) setActiveSection(bestId);
      },
      { rootMargin: "-18% 0px -38% 0px", threshold: [0.05, 0.2, 0.45, 0.7] },
    );

    const handleBottomScroll = () => {
      const nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 80;
      if (nearBottom) setActiveSection("experience");
    };

    elements.forEach((el) => observer.observe(el));
    window.addEventListener("scroll", handleBottomScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", handleBottomScroll);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHomePage, isResumePage, pathname]);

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
    { id: "intro", href: `/${locale}#intro`, label: dict.nav.intro },
    { id: "systems", href: `/${locale}#systems`, label: dict.nav.systems },
    { id: "honors", href: `/${locale}#honors`, label: dict.nav.honors },
    { id: "experience", href: `/${locale}#experience`, label: dict.nav.experience },
    { id: "resume", href: `/${locale}/resume`, label: dict.nav.resume },
  ];

  return (
    <>
      {/* Mobile / Tablet Single-Row Sticky Bar (< lg) */}
      <header className="no-print sticky top-0 z-40 border-b border-hairline bg-rail lg:hidden">
        <div className="flex items-center justify-between gap-2 px-3 py-2 sm:px-4">
          <Link
            href={`/${locale}`}
            className="craft-interactive flex min-h-[44px] shrink-0 items-center gap-2"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/logo-mark.png"
              alt="AZ"
              width={32}
              height={32}
              className="h-[32px] w-[32px] shrink-0 rounded-[4px] border border-hairline object-cover"
            />
            <span className="whitespace-nowrap font-display text-base font-normal tracking-tight text-ink sm:text-lg">
              Abyan N. Z.
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-1">
            <RailLocaleThemeControls
              locale={locale}
              pathname={pathname}
              dict={dict}
              isDark={isDark}
              onToggleTheme={toggleTheme}
              variant="mobile"
            />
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

        <div aria-hidden="true" className="h-[2px] w-full bg-hairline/40">
          <div
            className="h-full origin-left bg-matcha"
            style={{ transform: "scaleX(var(--scroll-progress, 0))" }}
          />
        </div>

        {menuOpen ? (
          <nav aria-label="Mobile navigation" className="border-t border-hairline bg-canvas px-4 py-3">
            <ul className="flex flex-col gap-1">
              {navItems.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      aria-current={isActive ? "location" : undefined}
                      className={`craft-interactive flex min-h-[44px] items-center justify-between px-2 text-sm font-medium ${
                        isActive ? "text-matcha" : "text-ink hover:text-matcha"
                      }`}
                    >
                      <span>{item.label}</span>
                      {isActive ? <span className="h-1.5 w-1.5 rounded-full bg-matcha" aria-hidden="true" /> : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        ) : null}
      </header>

      {/* Desktop Sticky Left Monograph Rail (>= lg) */}
      <aside className="no-print relative z-30 hidden lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-[276px] lg:shrink-0 lg:flex-col lg:justify-between lg:border-r lg:border-hairline lg:bg-rail lg:px-7 lg:py-9">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-0 bottom-0 w-[2px] bg-transparent"
        >
          <div
            className="h-full w-full origin-top bg-matcha/85"
            style={{ transform: "scaleY(var(--scroll-progress, 0))" }}
          />
        </div>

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
          <p className="mt-2 text-xs leading-relaxed text-muted">{dict.nav.railTagline}</p>

          <nav aria-label="Primary" className="mt-8 border-t border-hairline pt-6">
            <ul className="space-y-1">
              {navItems.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={isActive ? "location" : undefined}
                      className={`craft-interactive flex min-h-[44px] items-center justify-between text-sm font-medium ${
                        isActive ? "text-ink" : "text-muted hover:text-ink"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 rounded-full transition-opacity duration-150 ${
                            isActive ? "bg-matcha opacity-100" : "bg-hairline opacity-0"
                          }`}
                        />
                        <span>{item.label}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        <div className="space-y-4 border-t border-hairline pt-6">
          <div className="flex items-center justify-between gap-2">
            <RailLocaleThemeControls
              locale={locale}
              pathname={pathname}
              dict={dict}
              isDark={isDark}
              onToggleTheme={toggleTheme}
              variant="desktop"
            />
          </div>

          <div className="flex items-center justify-between gap-2 text-xs text-muted">
            <div className="flex items-center gap-4">
              <a
                href="https://github.com/caerdfasgrae"
                target="_blank"
                rel="noreferrer"
                className="craft-interactive inline-flex min-h-[44px] items-center gap-1 hover:text-matcha"
              >
                <span>GitHub</span>
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
              <a
                href="https://linkedin.com/in/abyannandanaz"
                target="_blank"
                rel="noreferrer"
                className="craft-interactive inline-flex min-h-[44px] items-center gap-1 hover:text-matcha"
              >
                <span>LinkedIn</span>
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
            <button
              type="button"
              onClick={openCommandPalette}
              aria-label="Open quick command palette (Ctrl+K)"
              className="craft-interactive inline-flex min-h-[36px] cursor-pointer items-center rounded border border-hairline bg-canvas px-2 font-mono text-[11px] text-muted hover:border-matcha hover:text-ink"
            >
              ⌘K
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

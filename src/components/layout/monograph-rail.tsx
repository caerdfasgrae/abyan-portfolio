"use client";

import { ArrowUpRight, Menu, Search, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { Dictionary, Locale } from "@/i18n";
import { openCommandPalette } from "./command-palette";
import { RailLocaleThemeControls } from "./rail-controls";

const HOME_SECTION_IDS = ["intro", "systems", "honors", "experience"] as const;

const RAIL_META: Record<Locale, {
  indexLabel: string;
  deskLabel: string;
  availability: string;
  coordinates: string;
  searchLabel: string;
  searchAria: string;
  mobileNavAria: string;
  primaryNavAria: string;
}> = {
  en: {
    indexLabel: "Monograph Index",
    deskLabel: "3D Desk",
    availability: "Available for engineering roles",
    coordinates: "JKT · WIB (UTC+7) — TYO · JST (UTC+9)",
    searchLabel: "Search & Commands",
    searchAria: "Open quick command palette (Ctrl+K)",
    mobileNavAria: "Mobile navigation",
    primaryNavAria: "Primary navigation",
  },
  ja: {
    indexLabel: "目次",
    deskLabel: "3Dデスク",
    availability: "エンジニアリング職を募集中",
    coordinates: "JKT · WIB (UTC+7) — TYO · JST (UTC+9)",
    searchLabel: "検索・コマンド",
    searchAria: "コマンドパレットを開く (Ctrl+K)",
    mobileNavAria: "モバイルナビゲーション",
    primaryNavAria: "メインナビゲーション",
  },
  id: {
    indexLabel: "Indeks Monograf",
    deskLabel: "Meja 3D",
    availability: "Terbuka untuk peran engineering",
    coordinates: "JKT · WIB (UTC+7) — TYO · JST (UTC+9)",
    searchLabel: "Cari & Perintah",
    searchAria: "Buka palet perintah cepat (Ctrl+K)",
    mobileNavAria: "Navigasi seluler",
    primaryNavAria: "Navigasi utama",
  },
};

export function MonographRail({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const pathname = usePathname() || `/${locale}`;
  const [menuOpen, setMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const [activeSection, setActiveSection] = useState<string>("intro");
  const meta = RAIL_META[locale];

  const isResumePage = pathname.endsWith("/resume");
  const isWorkPage = pathname.includes("/work/");
  const isDeskPage = pathname.endsWith("/desk");
  const isHomePage = !isResumePage && !isWorkPage && !isDeskPage;

  useEffect(() => {
    const syncTheme = () => setIsDark(document.documentElement.classList.contains("dark"));
    syncTheme();
    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isHomePage) {
      setActiveSection(isResumePage ? "resume" : isDeskPage ? "desk" : "systems");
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
        let bestId: string | null = null;
        let bestScore = -1;
        for (const id of HOME_SECTION_IDS) {
          const score = visibleRatios.get(id) ?? 0;
          if (score > bestScore && score > 0) {
            bestScore = score;
            bestId = id;
          }
        }
        if (bestId && bestScore > 0) setActiveSection(bestId);
      },
      { rootMargin: "-18% 0px -38% 0px", threshold: [0.05, 0.2, 0.45, 0.7] },
    );

    const handleBottomScroll = () => {
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80) {
        setActiveSection("experience");
      }
    };

    elements.forEach((el) => observer.observe(el));
    window.addEventListener("scroll", handleBottomScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", handleBottomScroll);
    };
  }, [isHomePage, isResumePage, isDeskPage, pathname]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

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
    { id: "intro", index: "01", href: `/${locale}#intro`, label: dict.nav.intro },
    { id: "systems", index: "02", href: `/${locale}#systems`, label: dict.nav.systems },
    { id: "honors", index: "03", href: `/${locale}#honors`, label: dict.nav.honors },
    { id: "experience", index: "04", href: `/${locale}#experience`, label: dict.nav.experience },
    { id: "resume", index: "05", href: `/${locale}/resume`, label: dict.nav.resume },
    { id: "desk", index: "06", href: `/${locale}/desk`, label: meta.deskLabel },
  ];

  const renderNavItem = (item: (typeof navItems)[number], variant: "mobile" | "desktop") => {
    const isActive = activeSection === item.id;
    const isMobile = variant === "mobile";
    return (
      <li key={item.href}>
        <Link
          href={item.href}
          onClick={isMobile ? () => setMenuOpen(false) : undefined}
          aria-current={isActive ? "location" : undefined}
          className={`craft-interactive relative flex min-h-[44px] items-center justify-between rounded-r-md pl-3.5 pr-2 text-sm font-medium ${
            isActive
              ? isMobile ? "bg-rail/70 text-ink" : "bg-canvas/55 text-ink"
              : isMobile ? "text-muted hover:bg-rail/40 hover:text-ink" : "text-muted hover:bg-canvas/30 hover:text-ink"
          }`}
        >
          <span
            aria-hidden="true"
            className={`absolute top-2 bottom-2 left-0 w-[2px] rounded-full bg-matcha transition-opacity duration-150 ${
              isActive ? "opacity-100" : "opacity-0"
            }`}
          />
          <span className="flex items-center gap-3">
            <span className={`font-mono text-[11px] font-tabular ${isActive ? "text-matcha" : "text-muted"}`}>
              {item.index}
            </span>
            <span>{item.label}</span>
          </span>
        </Link>
      </li>
    );
  };

  if (isDeskPage) return null;

  return (
    <>
      {menuOpen ? (
        <div
          aria-hidden="true"
          onClick={() => setMenuOpen(false)}
          className="no-print fixed inset-0 top-[61px] z-30 bg-black/45 backdrop-blur-[1px] lg:hidden"
        />
      ) : null}

      {/* Mobile / Tablet Single-Row Sticky Bar (< lg) */}
      <header className="no-print sticky top-0 z-40 border-b border-hairline bg-rail lg:hidden">
        <div className="flex w-full items-center justify-between gap-1.5 px-3 py-1.5 sm:px-4">
          <Link href={`/${locale}`} className="craft-interactive flex min-h-[44px] min-w-0 shrink items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/logo-mark.png" alt="AZ" width={30} height={30} className="h-[30px] w-[30px] shrink-0 rounded-[4px] border border-hairline object-cover" />
            <span className="truncate font-display text-[15px] font-normal tracking-tight text-ink sm:text-lg">
              Abyan N. Z.
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-1">
            <RailLocaleThemeControls locale={locale} pathname={pathname} dict={dict} isDark={isDark} onToggleTheme={toggleTheme} variant="mobile" />
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? dict.nav.closeMenu : dict.nav.openMenu}
              className="craft-interactive inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-md border border-hairline bg-canvas text-ink hover:border-matcha/60"
            >
              {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        <div aria-hidden="true" className="h-[2px] w-full bg-hairline/40">
          <div className="h-full origin-left bg-matcha" style={{ transform: "scaleX(var(--scroll-progress, 0))" }} />
        </div>

        {menuOpen ? (
          <nav aria-label={meta.mobileNavAria} className="border-t border-hairline bg-canvas px-4 py-3">
            <ul className="flex flex-col gap-0.5">{navItems.map((item) => renderNavItem(item, "mobile"))}</ul>
            <div className="mt-3 flex flex-col gap-2 border-t border-hairline pt-3">
              <button
                type="button"
                onClick={() => { setMenuOpen(false); openCommandPalette(); }}
                aria-label={meta.searchAria}
                className="craft-interactive flex min-h-[44px] w-full cursor-pointer items-center justify-between rounded-md border border-hairline bg-rail/60 px-3 text-xs font-medium text-ink hover:border-matcha/60"
              >
                <span className="flex items-center gap-2">
                  <Search className="h-3.5 w-3.5 text-matcha" aria-hidden="true" />
                  <span>{meta.searchLabel}</span>
                </span>
                <kbd className="rounded border border-hairline bg-canvas px-1.5 py-0.5 font-mono text-[10px] text-muted">⌘K</kbd>
              </button>
              <p className="flex items-center gap-2 px-1 pt-1 font-mono text-[10px] font-tabular leading-snug text-muted">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-matcha" aria-hidden="true" />
                <span>{meta.coordinates}</span>
              </p>
            </div>
          </nav>
        ) : null}
      </header>

      {/* Desktop Sticky Left Monograph Rail (>= lg) */}
      <aside className="no-print relative z-30 hidden lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-[276px] lg:shrink-0 lg:flex-col lg:justify-between lg:border-r lg:border-hairline lg:bg-rail lg:px-7 lg:py-8">
        <div aria-hidden="true" className="pointer-events-none absolute top-0 right-0 bottom-0 w-[2px] bg-transparent">
          <div className="h-full w-full origin-top bg-matcha/85" style={{ transform: "scaleY(var(--scroll-progress, 0))" }} />
        </div>

        <div>
          <Link href={`/${locale}`} className="craft-interactive inline-flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/logo-mark.png" alt="AZ" width={40} height={40} className="h-[40px] w-[40px] rounded-[4px] border border-hairline object-cover" />
          </Link>

          <h2 className="mt-5 font-display text-[22px] leading-tight text-ink">Abyan Nandana Zachary</h2>
          <p className="mt-2 text-xs leading-relaxed text-muted">{dict.nav.railTagline}</p>

          <nav aria-label={meta.primaryNavAria} className="mt-7 border-t border-hairline pt-5">
            <p className="mb-2.5 px-3 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">{meta.indexLabel}</p>
            <ul className="space-y-0.5">{navItems.map((item) => renderNavItem(item, "desktop"))}</ul>
          </nav>
        </div>

        <div className="space-y-3.5 border-t border-hairline pt-5">
          {/* Calm steady availability + dual-timezone colophon */}
          <div className="space-y-1 text-[11px] leading-snug text-muted">
            <p className="flex items-center gap-2 text-ink">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-matcha" aria-hidden="true" />
              <span>{meta.availability}</span>
            </p>
            <p className="pl-3.5 font-mono text-[10px] font-tabular text-muted">{meta.coordinates}</p>
          </div>

          <div className="flex items-center justify-between gap-2">
            <RailLocaleThemeControls locale={locale} pathname={pathname} dict={dict} isDark={isDark} onToggleTheme={toggleTheme} variant="desktop" />
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-hairline/70 pt-2.5 text-xs text-muted">
            <div className="flex items-center gap-3.5">
              <a href="https://github.com/caerdfasgrae" target="_blank" rel="noreferrer" className="craft-interactive inline-flex min-h-[44px] items-center gap-1 hover:text-matcha">
                <span>GitHub</span>
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
              <a href="https://linkedin.com/in/abyannandanaz" target="_blank" rel="noreferrer" className="craft-interactive inline-flex min-h-[44px] items-center gap-1 hover:text-matcha">
                <span>LinkedIn</span>
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
            <button
              type="button"
              onClick={openCommandPalette}
              aria-label={meta.searchAria}
              className="craft-interactive inline-flex min-h-[44px] cursor-pointer items-center gap-1 rounded-md border border-hairline bg-canvas px-2.5 font-mono text-[11px] text-muted hover:border-matcha/70 hover:text-ink"
            >
              <Search className="h-3 w-3 text-matcha" aria-hidden="true" />
              <span>⌘K</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

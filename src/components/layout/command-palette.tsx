"use client";

import { ArrowUpRight, Copy, Globe, Moon, Search, X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { buildLocaleHref } from "@/components/layout/rail-controls";
import { showSpatialToast } from "@/components/ui/spatial-toast";
import type { Dictionary, Locale } from "@/i18n";

const OPEN_EVENT = "abyan:open-command-palette";

export function openCommandPalette() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(OPEN_EVENT));
}

interface CommandItem {
  id: string;
  label: string;
  group: string;
  keywords: string;
  kind: "nav" | "action" | "external";
  run: () => void;
}

export function CommandPalette({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const router = useRouter();
  const pathname = usePathname() || `/${locale}`;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    const onOpenEvent = () => setOpen(true);

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(OPEN_EVENT, onOpenEvent);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(OPEN_EVENT, onOpenEvent);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setQuery("");
      setSelectedIdx(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const commands = useMemo<CommandItem[]>(() => {
    const go = (href: string) => {
      setOpen(false);
      router.push(href);
    };
    const openExt = (url: string) => {
      setOpen(false);
      window.open(url, "_blank", "noopener,noreferrer");
    };
    const toggleTheme = () => {
      const nextDark = !document.documentElement.classList.contains("dark");
      document.documentElement.classList.toggle("dark", nextDark);
      try {
        localStorage.setItem("abyan-theme", nextDark ? "dark" : "light");
      } catch {
        // ignore
      }
      setOpen(false);
      showSpatialToast(nextDark ? "Night Pine (Dark)" : "Morning Mist (Light)");
    };
    const copyEmail = async () => {
      setOpen(false);
      try {
        await navigator.clipboard.writeText("abyannz2003@gmail.com");
      } catch {
        // ignore
      }
      showSpatialToast("abyannz2003@gmail.com copied");
    };

    return [
      { id: "nav-intro", label: dict.nav.intro, group: "Sections", keywords: "about hero profile", kind: "nav", run: () => go(`/${locale}#intro`) },
      { id: "nav-systems", label: dict.nav.systems, group: "Sections", keywords: "projects celengankita arisu", kind: "nav", run: () => go(`/${locale}#systems`) },
      { id: "nav-honors", label: dict.nav.honors, group: "Sections", keywords: "awards pedas open source stack", kind: "nav", run: () => go(`/${locale}#honors`) },
      { id: "nav-experience", label: dict.nav.experience, group: "Sections", keywords: "career softem changhong ninomiya japan", kind: "nav", run: () => go(`/${locale}#experience`) },
      { id: "nav-resume", label: dict.nav.resume, group: "Sections", keywords: "cv pdf print a4", kind: "nav", run: () => go(`/${locale}/resume`) },
      { id: "act-email", label: "Copy Email (abyannz2003@gmail.com)", group: "Actions", keywords: "contact mail copy", kind: "action", run: copyEmail },
      { id: "act-theme", label: "Toggle Light / Dark Mode", group: "Actions", keywords: "theme night pine morning mist dark light", kind: "action", run: toggleTheme },
      { id: "lang-en", label: "Switch Language -> English (EN)", group: "Actions", keywords: "language english en", kind: "action", run: () => go(buildLocaleHref(pathname, "en")) },
      { id: "lang-ja", label: "Switch Language -> 日本語 (JA)", group: "Actions", keywords: "language japanese ja jp", kind: "action", run: () => go(buildLocaleHref(pathname, "ja")) },
      { id: "lang-id", label: "Switch Language -> Bahasa Indonesia (ID)", group: "Actions", keywords: "language indonesian id", kind: "action", run: () => go(buildLocaleHref(pathname, "id")) },
      { id: "gh-cua", label: "GitHub: arisu-computer-use", group: "Open Source", keywords: "mcp windows lens cdp", kind: "external", run: () => openExt("https://github.com/caerdfasgrae/arisu-computer-use") },
      { id: "gh-flow", label: "GitHub: arisu-flow", group: "Open Source", keywords: "yaml workflow mcp studio", kind: "external", run: () => openExt("https://github.com/caerdfasgrae/arisu-flow") },
      { id: "gh-pedas", label: "GitHub: PEDAS-2026 (1st National)", group: "Open Source", keywords: "ml catboost pandi data science", kind: "external", run: () => openExt("https://github.com/caerdfasgrae/PEDAS-2026") },
      { id: "gh-drive", label: "GitHub: gdrive-onedrive-switch", group: "Open Source", keywords: "windows powershell drive", kind: "external", run: () => openExt("https://github.com/caerdfasgrae/gdrive-onedrive-switch") },
    ];
  }, [dict.nav, locale, pathname, router]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.group.toLowerCase().includes(q) ||
        c.keywords.toLowerCase().includes(q),
    );
  }, [commands, query]);

  if (!open) return null;

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIdx((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIdx((prev) => (filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      filtered[selectedIdx]?.run();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick command palette"
      className="no-print fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-[14vh]"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-hairline bg-canvas shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-hairline px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-matcha" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIdx(0);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Jump to section, toggle theme, copy email, open repo..."
            className="w-full bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close command palette"
            className="craft-interactive inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-muted hover:bg-rail hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <ul className="max-h-[340px] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <li className="px-3 py-6 text-center font-mono text-xs text-muted">
              No matching command
            </li>
          ) : (
            filtered.map((item, idx) => {
              const active = idx === selectedIdx;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onMouseEnter={() => setSelectedIdx(idx)}
                    onClick={item.run}
                    className={`flex min-h-[44px] w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors duration-100 ${
                      active ? "bg-rail text-ink" : "text-muted hover:text-ink"
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      {item.id === "act-email" ? (
                        <Copy className="h-3.5 w-3.5 text-matcha" aria-hidden="true" />
                      ) : item.id === "act-theme" ? (
                        <Moon className="h-3.5 w-3.5 text-matcha" aria-hidden="true" />
                      ) : item.id.startsWith("lang-") ? (
                        <Globe className="h-3.5 w-3.5 text-matcha" aria-hidden="true" />
                      ) : item.kind === "external" ? (
                        <ArrowUpRight className="h-3.5 w-3.5 text-matcha" aria-hidden="true" />
                      ) : (
                        <span className="h-1.5 w-1.5 rounded-full bg-matcha" aria-hidden="true" />
                      )}
                      <span className="truncate font-medium">{item.label}</span>
                    </span>
                    <span className="shrink-0 font-mono text-[10px] text-muted">
                      {item.group}
                    </span>
                  </button>
                </li>
              );
            })
          )}
        </ul>
      </div>
    </div>
  );
}

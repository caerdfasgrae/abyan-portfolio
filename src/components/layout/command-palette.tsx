"use client";

import { ArrowUpRight, Copy, CornerDownLeft, Globe, Moon, Search, X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { buildLocaleHref } from "@/components/layout/rail-controls";
import { showSpatialToast } from "@/components/ui/spatial-toast";
import { useDialogFocusTrap } from "@/hooks/use-dialog-focus-trap";
import type { Dictionary, Locale } from "@/i18n";

const OPEN_EVENT = "abyan:open-command-palette";
export function openCommandPalette() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(OPEN_EVENT));
}

type GroupKey = "sections" | "actions" | "openSource";
const GROUP_ORDER: readonly GroupKey[] = ["sections", "actions", "openSource"];

interface CommandItem {
  id: string;
  label: string;
  groupKey: GroupKey;
  keywords: string;
  kind: "nav" | "action" | "external";
  run: () => void;
}

interface PaletteCopy {
  dialogAria: string; placeholder: string; closeAria: string; empty: string;
  groups: Record<GroupKey, string>;
  actions: {
    copyEmail: string; emailCopiedToast: string; toggleTheme: string;
    themeDarkToast: string; themeLightToast: string;
    langEn: string; langJa: string; langId: string; pedasSuffix: string; deskNav: string;
  };
  hints: { navigate: string; select: string; close: string };
}

const PALETTE_COPY: Record<Locale, PaletteCopy> = {
  en: {
    dialogAria: "Quick command palette",
    placeholder: "Jump to section, toggle theme, copy email, open repo...",
    closeAria: "Close command palette",
    empty: "No matching command found",
    groups: { sections: "Sections", actions: "Actions", openSource: "Open Source" },
    actions: {
      copyEmail: "Copy Email (abyannz2003@gmail.com)",
      emailCopiedToast: "abyannz2003@gmail.com copied",
      toggleTheme: "Toggle Light / Dark Mode",
      themeDarkToast: "Dark Mode",
      themeLightToast: "Light Mode",
      langEn: "Switch Language → English (EN)",
      langJa: "Switch Language → 日本語 (JA)",
      langId: "Switch Language → Bahasa Indonesia (ID)",
      pedasSuffix: "1st National",
      deskNav: "3D Desk",
    },
    hints: { navigate: "Navigate", select: "Select", close: "Close" },
  },
  id: {
    dialogAria: "Menu perintah cepat",
    placeholder: "Cari bagian, ganti tema, salin email, atau buka repo...",
    closeAria: "Tutup menu perintah",
    empty: "Perintah tidak ditemukan",
    groups: { sections: "Bagian", actions: "Aksi", openSource: "Open Source" },
    actions: {
      copyEmail: "Salin Email (abyannz2003@gmail.com)",
      emailCopiedToast: "abyannz2003@gmail.com disalin",
      toggleTheme: "Ganti Mode Terang / Gelap",
      themeDarkToast: "Mode Gelap",
      themeLightToast: "Mode Terang",
      langEn: "Ganti Bahasa → English (EN)",
      langJa: "Ganti Bahasa → 日本語 (JA)",
      langId: "Ganti Bahasa → Bahasa Indonesia (ID)",
      pedasSuffix: "Juara 1 Nasional",
      deskNav: "Meja 3D",
    },
    hints: { navigate: "Navigasi", select: "Pilih", close: "Tutup" },
  },
  ja: {
    dialogAria: "クイックコマンドパレット",
    placeholder: "セクション移動、テーマ切替、メールコピー、リポジトリ...",
    closeAria: "コマンドパレットを閉じる",
    empty: "一致するコマンドが見つかりません",
    groups: { sections: "セクション", actions: "アクション", openSource: "オープンソース" },
    actions: {
      copyEmail: "メールをコピー (abyannz2003@gmail.com)",
      emailCopiedToast: "abyannz2003@gmail.com をコピーしました",
      toggleTheme: "ライト / ダークモード切替",
      themeDarkToast: "ダークモード",
      themeLightToast: "ライトモード",
      langEn: "言語切替 → English (EN)",
      langJa: "言語切替 → 日本語 (JA)",
      langId: "言語切替 → Bahasa Indonesia (ID)",
      pedasSuffix: "全国1位",
      deskNav: "3Dデスク",
    },
    hints: { navigate: "移動", select: "決定", close: "閉じる" },
  },
};

function CommandIcon({ item }: { item: CommandItem }) {
  if (item.id === "act-email") return <Copy className="h-3.5 w-3.5 shrink-0 text-matcha" aria-hidden="true" />;
  if (item.id === "act-theme") return <Moon className="h-3.5 w-3.5 shrink-0 text-matcha" aria-hidden="true" />;
  if (item.id.startsWith("lang-")) return <Globe className="h-3.5 w-3.5 shrink-0 text-matcha" aria-hidden="true" />;
  if (item.kind === "external") return <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-matcha" aria-hidden="true" />;
  return <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-matcha" aria-hidden="true" />;
}

export function CommandPalette({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const router = useRouter();
  const pathname = usePathname() || `/${locale}`;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIdx, setSelectedIdx] = useState(0);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const copy = PALETTE_COPY[locale];

  useDialogFocusTrap(dialogRef, open, { initialFocusRef: inputRef });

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
    if (!open) return;
    setQuery("");
    setSelectedIdx(0);
  }, [open]);

  const commands = useMemo<CommandItem[]>(() => {
    const go = (href: string) => { setOpen(false); router.push(href); };
    const openExt = (url: string) => { setOpen(false); window.open(url, "_blank", "noopener,noreferrer"); };
    const toggleTheme = () => {
      const nextDark = !document.documentElement.classList.contains("dark");
      document.documentElement.classList.toggle("dark", nextDark);
      try { localStorage.setItem("abyan-theme", nextDark ? "dark" : "light"); } catch { /* ignore */ }
      setOpen(false);
      showSpatialToast(nextDark ? copy.actions.themeDarkToast : copy.actions.themeLightToast);
    };
    const copyEmail = async () => {
      setOpen(false);
      try { await navigator.clipboard.writeText("abyannz2003@gmail.com"); } catch { /* ignore */ }
      showSpatialToast(copy.actions.emailCopiedToast);
    };

    return [
      { id: "nav-intro", label: dict.nav.intro, groupKey: "sections", keywords: "about hero profile profil", kind: "nav", run: () => go(`/${locale}#intro`) },
      { id: "nav-systems", label: dict.nav.systems, groupKey: "sections", keywords: "projects celengankita arisu proyek", kind: "nav", run: () => go(`/${locale}#systems`) },
      { id: "nav-honors", label: dict.nav.honors, groupKey: "sections", keywords: "awards pedas open source stack penghargaan", kind: "nav", run: () => go(`/${locale}#honors`) },
      { id: "nav-experience", label: dict.nav.experience, groupKey: "sections", keywords: "career softem changhong ninomiya japan pengalaman", kind: "nav", run: () => go(`/${locale}#experience`) },
      { id: "nav-resume", label: dict.nav.resume, groupKey: "sections", keywords: "cv pdf print a4", kind: "nav", run: () => go(`/${locale}/resume`) },
      { id: "nav-desk", label: copy.actions.deskNav, groupKey: "sections", keywords: "3d desk lofi interactive room blender meja", kind: "nav", run: () => go(`/${locale}/desk`) },
      { id: "act-email", label: copy.actions.copyEmail, groupKey: "actions", keywords: "contact mail copy email salin", kind: "action", run: copyEmail },
      { id: "act-theme", label: copy.actions.toggleTheme, groupKey: "actions", keywords: "theme night pine morning mist dark light tema", kind: "action", run: toggleTheme },
      { id: "lang-en", label: copy.actions.langEn, groupKey: "actions", keywords: "language english en bahasa", kind: "action", run: () => go(buildLocaleHref(pathname, "en")) },
      { id: "lang-ja", label: copy.actions.langJa, groupKey: "actions", keywords: "language japanese ja jp nihongo", kind: "action", run: () => go(buildLocaleHref(pathname, "ja")) },
      { id: "lang-id", label: copy.actions.langId, groupKey: "actions", keywords: "language indonesian id bahasa", kind: "action", run: () => go(buildLocaleHref(pathname, "id")) },
      { id: "gh-cua", label: "GitHub: arisu-computer-use", groupKey: "openSource", keywords: "mcp windows lens cdp", kind: "external", run: () => openExt("https://github.com/caerdfasgrae/arisu-computer-use") },
      { id: "gh-flow", label: "GitHub: arisu-flow", groupKey: "openSource", keywords: "yaml workflow mcp studio", kind: "external", run: () => openExt("https://github.com/caerdfasgrae/arisu-flow") },
      { id: "gh-pedas", label: `GitHub: PEDAS-2026 (${copy.actions.pedasSuffix})`, groupKey: "openSource", keywords: "ml catboost pandi data science", kind: "external", run: () => openExt("https://github.com/caerdfasgrae/PEDAS-2026") },
      { id: "gh-drive", label: "GitHub: gdrive-onedrive-switch", groupKey: "openSource", keywords: "windows powershell drive", kind: "external", run: () => openExt("https://github.com/caerdfasgrae/gdrive-onedrive-switch") },
    ];
  }, [copy.actions, dict.nav, locale, pathname, router]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (c) => c.label.toLowerCase().includes(q) || copy.groups[c.groupKey].toLowerCase().includes(q) || c.keywords.toLowerCase().includes(q),
    );
  }, [commands, copy.groups, query]);

  useEffect(() => {
    if (open) itemRefs.current[selectedIdx]?.scrollIntoView({ block: "nearest" });
  }, [open, selectedIdx]);

  if (!open) return null;

  const grouped = GROUP_ORDER.map((groupKey) => ({
    groupKey,
    items: filtered.map((item, flatIndex) => ({ item, flatIndex })).filter((e) => e.item.groupKey === groupKey),
  })).filter((g) => g.items.length > 0);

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
      aria-label={copy.dialogAria}
      className="no-print fixed inset-0 z-50 flex items-start justify-center bg-[#091211]/65 px-4 pt-[12vh] backdrop-blur-sm"
      onClick={() => setOpen(false)}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-hairline bg-canvas shadow-[0_24px_64px_-16px_rgba(4,12,11,0.5)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-hairline bg-rail/60 px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-matcha" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setSelectedIdx(0); }}
            onKeyDown={handleInputKeyDown}
            placeholder={copy.placeholder}
            className="min-h-[36px] w-full bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={copy.closeAria}
            className="craft-interactive inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted hover:bg-canvas hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[360px] overflow-y-auto px-2 py-2">
          {filtered.length === 0 ? (
            <p className="px-3 py-8 text-center font-mono text-xs text-muted">{copy.empty}</p>
          ) : (
            grouped.map(({ groupKey, items }, groupIdx) => (
              <div key={groupKey} className={groupIdx > 0 ? "mt-2 border-t border-hairline/70 pt-2" : ""}>
                <p className="px-3 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted">
                  {copy.groups[groupKey]}
                </p>
                <ul className="space-y-0.5">
                  {items.map(({ item, flatIndex }) => {
                    const active = flatIndex === selectedIdx;
                    return (
                      <li key={item.id}>
                        <button
                          ref={(el) => { itemRefs.current[flatIndex] = el; }}
                          type="button"
                          onMouseEnter={() => setSelectedIdx(flatIndex)}
                          onClick={item.run}
                          className={`flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-sm transition-colors duration-100 ${
                            active ? "border-matcha/40 bg-rail text-ink" : "border-transparent text-muted hover:text-ink"
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-2.5">
                            <CommandIcon item={item} />
                            <span className="truncate font-medium">{item.label}</span>
                          </span>
                          <span className="flex shrink-0 items-center gap-1.5 font-mono text-[10px] text-muted">
                            {active ? <CornerDownLeft className="h-3.5 w-3.5 text-matcha" aria-hidden="true" /> : <span>{copy.groups[item.groupKey]}</span>}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline bg-rail/60 px-4 py-2.5 font-mono text-[11px] text-muted">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5"><kbd className="rounded border border-hairline bg-canvas px-1.5 py-0.5 text-[10px] text-ink">↑↓</kbd><span>{copy.hints.navigate}</span></span>
            <span className="inline-flex items-center gap-1.5"><kbd className="rounded border border-hairline bg-canvas px-1.5 py-0.5 text-[10px] text-ink">↵</kbd><span>{copy.hints.select}</span></span>
          </div>
          <span className="inline-flex items-center gap-1.5"><kbd className="rounded border border-hairline bg-canvas px-1.5 py-0.5 text-[10px] text-ink">Esc</kbd><span>{copy.hints.close}</span></span>
        </div>
      </div>
    </div>
  );
}

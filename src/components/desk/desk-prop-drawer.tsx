"use client";

import { ArrowUpRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import type { DeskPropSpec } from "@/components/desk/desk-props";
import type { Locale } from "@/i18n";

export interface DeskPropDrawerProps {
  prop: DeskPropSpec | null;
  locale: Locale;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  tourPosition?: string;
}

const DRAWER_COPY: Record<
  Locale,
  { closeLabel: string; detailsHeading: string; linksHeading: string; defaultCta: string; wipLabel: string; prev: string; next: string; tourLabel: string }
> = {
  en: {
    closeLabel: "Close inspector drawer", detailsHeading: "Notes & Highlights", linksHeading: "Public Links",
    defaultCta: "Open Case Study", wipLabel: "Work in Progress", prev: "Previous", next: "Next", tourLabel: "Guided exhibition tour",
  },
  id: {
    closeLabel: "Tutup panel inspeksi", detailsHeading: "Catatan & Poin Utama", linksHeading: "Tautan Publik",
    defaultCta: "Buka Studi Kasus", wipLabel: "Sedang Dikerjakan", prev: "Sebelumnya", next: "Berikutnya", tourLabel: "Tur pameran terpandu",
  },
  ja: {
    closeLabel: "インスペクタを閉じる", detailsHeading: "メモとハイライト", linksHeading: "公開リンク",
    defaultCta: "ケーススタディを見る", wipLabel: "制作中", prev: "前へ", next: "次へ", tourLabel: "ガイド付き展示ツアー",
  },
};

export function DeskPropDrawer({
  prop,
  locale,
  onClose,
  onPrev,
  onNext,
  tourPosition,
}: DeskPropDrawerProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const isOpen = prop !== null;
  const copy = DRAWER_COPY[locale];

  useEffect(() => {
    if (!isOpen) return;
    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 30);
    return () => window.clearTimeout(focusTimer);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === "Escape") {
        onClose();
      } else if (event.key === "ArrowLeft" && onPrev) {
        event.preventDefault();
        onPrev();
      } else if (event.key === "ArrowRight" && onNext) {
        event.preventDefault();
        onNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, onNext, onPrev]);

  const bullets = prop ? prop.bullets[locale] : [];
  const primaryHref = prop?.primaryHref ? prop.primaryHref(locale) : null;
  const primaryLabel = prop?.primaryCta ? prop.primaryCta[locale] : copy.defaultCta;
  const wipNotice = prop?.wipNotice ? prop.wipNotice[locale] : null;
  const externalLinks = prop?.externalLinks ?? [];
  const hasTour = Boolean(onPrev && onNext);

  return (
    <div
      className={`fixed inset-0 z-50 flex justify-end transition-opacity duration-200 ease-out ${
        isOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
      }`}
      aria-hidden={!isOpen}
    >
      <button
        type="button"
        onClick={onClose}
        tabIndex={isOpen ? 0 : -1}
        aria-label={copy.closeLabel}
        className="absolute inset-0 cursor-default bg-[#0e1a19]/55 backdrop-blur-[2px]"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="desk-prop-drawer-title"
        className={`relative z-10 flex h-dvh w-full max-w-[440px] flex-col border-l border-hairline bg-rail text-ink shadow-2xl transition-transform duration-300 ease-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {prop ? (
          <>
            <header className="flex items-start justify-between gap-4 border-b border-hairline px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
                  <span className="font-tabular text-matcha">{prop.index}</span>
                  <span aria-hidden="true">/</span>
                  <span className="editorial-chip">{prop.badge[locale]}</span>
                </div>
                <h2
                  id="desk-prop-drawer-title"
                  className="mt-2 font-display text-2xl leading-tight tracking-[-0.02em] text-ink"
                >
                  {prop.title[locale]}
                </h2>
                <p className="mt-1 text-sm text-muted">{prop.subtitle[locale]}</p>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label={copy.closeLabel}
                className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full border border-hairline bg-surface text-ink transition-colors duration-150 hover:border-matcha hover:text-matcha"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
              <p className="text-sm leading-relaxed text-ink/90">{prop.description[locale]}</p>

              {wipNotice ? (
                <div className="mt-5 rounded-lg border border-camellia/40 bg-camellia/10 px-4 py-3">
                  <p className="font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-camellia">
                    {copy.wipLabel}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-ink">{wipNotice}</p>
                </div>
              ) : null}

              {bullets.length > 0 ? (
                <section className="mt-6">
                  <h3 className="editorial-kicker">{copy.detailsHeading}</h3>
                  <ol className="mt-3 divide-y divide-hairline/80 border-t border-b border-hairline/80">
                    {bullets.map((bullet, idx) => (
                      <li key={`${prop.id}-${idx}`} className="flex gap-3 py-3 text-sm">
                        <span className="font-mono font-tabular text-xs font-medium text-matcha">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="leading-relaxed text-ink/90">{bullet}</span>
                      </li>
                    ))}
                  </ol>
                </section>
              ) : null}

              {externalLinks.length > 0 ? (
                <section className="mt-6">
                  <h3 className="editorial-kicker">{copy.linksHeading}</h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {externalLinks.map((link) => (
                      <a
                        key={link.url}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-hairline bg-surface px-4 py-2 font-mono text-xs text-ink transition-colors duration-150 hover:border-matcha hover:text-matcha"
                      >
                        <span>{link.label}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                </section>
              ) : null}
            </div>

            {primaryHref || hasTour ? (
              <footer className="flex flex-col gap-3 border-t border-hairline bg-rail px-5 py-4 sm:px-6">
                {primaryHref ? (
                  <Link
                    href={primaryHref}
                    onClick={onClose}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-matcha px-5 py-2.5 text-sm font-medium text-on-matcha transition-colors duration-150 hover:bg-matcha-hover"
                  >
                    <span>{primaryLabel}</span>
                    <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </Link>
                ) : null}

                {hasTour ? (
                  <nav aria-label={copy.tourLabel} className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={onPrev}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-hairline bg-surface px-3.5 py-2 text-xs font-medium text-ink transition-colors duration-150 hover:border-matcha hover:text-matcha"
                    >
                      <ChevronLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{copy.prev}</span>
                    </button>
                    {tourPosition ? (
                      <span className="font-mono font-tabular text-xs tracking-[0.12em] text-muted">
                        {tourPosition}
                      </span>
                    ) : null}
                    <button
                      type="button"
                      onClick={onNext}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-hairline bg-surface px-3.5 py-2 text-xs font-medium text-ink transition-colors duration-150 hover:border-matcha hover:text-matcha"
                    >
                      <span>{copy.next}</span>
                      <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </button>
                  </nav>
                ) : null}
              </footer>
            ) : null}
          </>
        ) : null}
      </aside>
    </div>
  );
}

"use client";

import { FileText, User, X, ZoomIn, ZoomOut } from "lucide-react";
import Link from "next/link";
import { type MouseEvent, useEffect, useRef, useState } from "react";
import { withDeskAssetVersion } from "@/components/desk/desk-asset-version";
import { useDialogFocusTrap } from "@/hooks/use-dialog-focus-trap";
import type { Locale } from "@/i18n";

export interface DeskPortraitLightboxProps {
  open: boolean;
  locale: Locale;
  onClose: () => void;
  onOpenAbout: () => void;
}

const COPY: Record<
  Locale,
  {
    kicker: string;
    title: string;
    subtitle: string;
    note: string;
    zoomIn: string;
    zoomOut: string;
    about: string;
    resume: string;
    close: string;
    alt: string;
    hint: string;
  }
> = {
  en: {
    kicker: "Studio Wall Portrait",
    title: "Abyan Nandana Zachary",
    subtitle: "Shibuya, Tokyo · Evening Walk",
    note: "A candid snapshot from an evening walk around Shibuya, Tokyo — taken during my time in Japan, now framed beside my software engineering desk.",
    zoomIn: "Zoom 1.65×",
    zoomOut: "Reset Zoom",
    about: "About Me",
    resume: "Resume (A4)",
    close: "Close portrait lightbox",
    alt: "Abyan Nandana Zachary during an evening walk in Shibuya, Tokyo",
    hint: "Click photo to zoom · Esc to close",
  },
  id: {
    kicker: "Foto Profil Dinding",
    title: "Abyan Nandana Zachary",
    subtitle: "Shibuya, Tokyo · Jalan Malam",
    note: "Foto santai saat jalan-jalan malam di Shibuya, Tokyo — kenangan dari masa tinggal di Jepang yang kini dipajang di sudut meja kerja Software Engineering.",
    zoomIn: "Perbesar 1,65×",
    zoomOut: "Ukuran Normal",
    about: "Profil Saya",
    resume: "CV (A4)",
    close: "Tutup foto profil",
    alt: "Abyan Nandana Zachary saat jalan-jalan malam di Shibuya, Tokyo",
    hint: "Klik foto untuk zoom · Esc untuk tutup",
  },
  ja: {
    kicker: "壁のポートレート写真",
    title: "Abyan Nandana Zachary",
    subtitle: "東京・渋谷の夜散歩",
    note: "日本滞在中に東京・渋谷を散策した際のスナップ写真です。今はソフトウェア開発デスクの壁に飾っています。",
    zoomIn: "1.65倍に拡大",
    zoomOut: "等倍に戻す",
    about: "プロフィール",
    resume: "履歴書 (A4)",
    close: "ポートレートを閉じる",
    alt: "夜の東京・渋谷で撮影されたAbyan Nandana Zacharyのポートレート写真",
    hint: "写真クリックで拡大 · Escで閉じる",
  },
};

export function DeskPortraitLightbox({
  open,
  locale,
  onClose,
  onOpenAbout,
}: DeskPortraitLightboxProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState<{ x: number; y: number }>({ x: 50, y: 38 });
  const copy = COPY[locale];

  useDialogFocusTrap(dialogRef, open, { initialFocusRef: closeRef });

  useEffect(() => {
    if (!open) {
      setZoomed(false);
      setOrigin({ x: 50, y: 38 });
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const updateOrigin = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.max(12, Math.min(88, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(12, Math.min(88, ((e.clientY - rect.top) / rect.height) * 100));
    setOrigin({ x, y });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="desk-portrait-lightbox-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-[#080c0d]/82 backdrop-blur-md"
      />

      <div ref={dialogRef} tabIndex={-1} className="relative z-10 flex max-h-[90dvh] w-full max-w-[760px] flex-col overflow-hidden rounded-2xl border border-[var(--desk-border)] bg-[var(--desk-panel)] text-[var(--desk-ink)] shadow-2xl backdrop-blur-md md:flex-row">
        {/* Framed Photo Stage with Interactive Click-to-Zoom */}
        <div className="relative flex min-h-[300px] flex-1 items-center justify-center overflow-hidden bg-[#0e1214] p-3 sm:min-h-[420px] sm:p-4">
          <button
            type="button"
            onClick={(e) => {
              if (!zoomed) updateOrigin(e);
              setZoomed((prev) => !prev);
            }}
            onMouseMove={(e) => {
              if (zoomed) updateOrigin(e);
            }}
            aria-label={zoomed ? copy.zoomOut : copy.zoomIn}
            aria-pressed={zoomed}
            className={`relative block max-h-[68dvh] w-full overflow-hidden rounded-xl border border-[#e6dfd2]/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)] ${
              zoomed ? "cursor-zoom-out" : "cursor-zoom-in"
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={withDeskAssetVersion("/textures/desk/abyan-wall-portrait.webp")}
              alt={copy.alt}
              draggable={false}
              style={{
                transform: zoomed ? "scale(1.65)" : "scale(1)",
                transformOrigin: `${origin.x.toFixed(1)}% ${origin.y.toFixed(1)}%`,
              }}
              className="mx-auto max-h-[68dvh] w-full object-contain will-change-transform transition-transform duration-150 ease-out"
            />
          </button>

          <button
            type="button"
            onClick={() => setZoomed((prev) => !prev)}
            aria-label={zoomed ? copy.zoomOut : copy.zoomIn}
            className="absolute right-5 bottom-5 inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 rounded-full border border-white/15 bg-[#121518]/85 px-3.5 font-mono text-[11px] text-[#ece9e2] backdrop-blur-md transition-colors duration-150 hover:border-[var(--desk-matcha)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)]"
          >
            {zoomed ? (
              <ZoomOut className="h-4 w-4 text-[var(--desk-matcha)]" aria-hidden="true" />
            ) : (
              <ZoomIn className="h-4 w-4 text-[var(--desk-matcha)]" aria-hidden="true" />
            )}
            <span>{zoomed ? copy.zoomOut : copy.zoomIn}</span>
          </button>
        </div>

        {/* Gallery Caption & Quick Links Column */}
        <div className="flex shrink-0 flex-col justify-between gap-4 border-t border-[var(--desk-border)] p-4 sm:p-5 md:w-[268px] md:border-t-0 md:border-l">
          <div>
            <div className="flex items-start justify-between gap-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--desk-matcha)]">
                {copy.kicker}
              </p>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label={copy.close}
                className="inline-flex min-h-[44px] min-w-[44px] -mt-2 -mr-2 items-center justify-center rounded-full border border-[var(--desk-border)] text-[var(--desk-ink)] transition-colors duration-150 hover:border-[var(--desk-matcha)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <h2
              id="desk-portrait-lightbox-title"
              className="mt-1 font-display text-xl font-medium leading-tight tracking-[-0.02em]"
            >
              {copy.title}
            </h2>
            <p className="mt-1 font-mono text-[11px] text-[var(--desk-muted)]">{copy.subtitle}</p>
            <p className="mt-3 text-xs leading-relaxed text-[var(--desk-ink)]/90 sm:text-[13px]">
              {copy.note}
            </p>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              onClick={onOpenAbout}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[var(--desk-matcha)] px-4 text-xs font-medium text-[var(--desk-on-matcha)] transition-opacity duration-150 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)]"
            >
              <User className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{copy.about}</span>
            </button>
            <Link
              href={`/${locale}/resume`}
              onClick={onClose}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[var(--desk-border)] px-4 text-xs font-medium text-[var(--desk-ink)] transition-colors duration-150 hover:border-[var(--desk-matcha)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)]"
            >
              <FileText className="h-3.5 w-3.5 shrink-0 text-[var(--desk-matcha)]" aria-hidden="true" />
              <span>{copy.resume}</span>
            </Link>
            <p className="pt-1 text-center font-mono text-[10px] text-[var(--desk-muted)]">
              {copy.hint}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

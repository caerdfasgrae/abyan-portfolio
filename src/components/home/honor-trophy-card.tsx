"use client";

import { X, ZoomIn } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/i18n";

const TROPHY_COPY: Record<
  Locale,
  {
    openAria: string;
    caption: string;
    modalTitle: string;
    modalSub: string;
    closeAria: string;
    alt: string;
    hint: string;
  }
> = {
  en: {
    openAria: "Inspect actual PeDaS 2026 marble trophy photo",
    caption: "Actual Trophy",
    modalTitle: "PeDaS 2026 Marble Plaque",
    modalSub: "1st Place National & 1st Place DKI Jakarta · APTIKOM Fest 2026 × PANDI",
    closeAria: "Close trophy preview",
    alt: "Actual marble plaque trophy awarded for 1st Place National at Pesta Data Nasional (PeDaS) 2026",
    hint: "Press Esc to close",
  },
  id: {
    openAria: "Perbesar foto plakat marmer asli Juara 1 Nasional PeDaS 2026",
    caption: "Plakat Asli",
    modalTitle: "Plakat Marmer PeDaS 2026",
    modalSub: "Juara 1 Nasional & Juara 1 DKI Jakarta · APTIKOM Fest 2026 × PANDI",
    closeAria: "Tutup foto plakat",
    alt: "Foto plakat marmer asli Juara 1 Nasional Pesta Data Nasional (PeDaS) 2026",
    hint: "Tekan Esc untuk tutup",
  },
  ja: {
    openAria: "PeDaS 2026 実物の大理石記念盾を拡大表示",
    caption: "実物記念盾",
    modalTitle: "PeDaS 2026 大理石記念盾",
    modalSub: "全国第1位・ジャカルタ特別州第1位 · APTIKOM Fest 2026 × PANDI",
    closeAria: "記念盾の拡大表示を閉じる",
    alt: "Pesta Data Nasional (PeDaS) 2026 全国第1位の実物大理石記念盾",
    hint: "Escで閉じる",
  },
};

export function HonorTrophyCard({ locale }: { locale: Locale }) {
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const copy = TROPHY_COPY[locale];

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => closeRef.current?.focus(), 40);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={copy.openAria}
        className="craft-interactive group relative shrink-0 cursor-pointer overflow-hidden rounded-xl border border-hairline bg-rail/60 p-1.5 text-left hover:border-matcha"
      >
        <div className="relative aspect-[4/5] w-[108px] overflow-hidden rounded-lg bg-[#0d1918] sm:w-[122px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/textures/desk/pedas-trophy-actual.webp"
            alt={copy.alt}
            width={400}
            height={500}
            loading="lazy"
            className="h-full w-full object-cover object-center transition-transform duration-200 group-hover:scale-[1.04]"
          />
          <span
            aria-hidden="true"
            className="absolute right-1.5 bottom-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-[#0e1a19]/80 text-[#f4f6f1]"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </span>
        </div>
        <p className="mt-1.5 text-center font-mono text-[10px] font-medium text-muted group-hover:text-ink">
          {copy.caption}
        </p>
      </button>

      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pedas-trophy-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
        >
          <div
            aria-hidden="true"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-[#080f0e]/82 backdrop-blur-md"
          />
          <div className="relative z-10 w-full max-w-[460px] overflow-hidden rounded-2xl border border-hairline bg-surface p-4 text-ink shadow-2xl sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3
                  id="pedas-trophy-modal-title"
                  className="font-display text-xl font-medium leading-tight"
                >
                  {copy.modalTitle}
                </h3>
                <p className="mt-1 font-mono text-[11px] text-muted">{copy.modalSub}</p>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setOpen(false)}
                aria-label={copy.closeAria}
                className="craft-interactive inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-hairline bg-canvas text-ink hover:border-matcha"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-4 overflow-hidden rounded-xl border border-hairline bg-[#0d1918]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/textures/desk/pedas-trophy-actual.webp"
                alt={copy.alt}
                className="mx-auto max-h-[65dvh] w-full object-contain"
              />
            </div>
            <p className="mt-3 text-center font-mono text-[10.5px] text-muted">{copy.hint}</p>
          </div>
        </div>
      ) : null}
    </>
  );
}

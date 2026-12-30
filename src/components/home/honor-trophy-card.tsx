"use client";

import { X, ZoomIn } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { withDeskAssetVersion } from "@/components/desk/desk-asset-version";
import type { Locale } from "@/i18n";

type ProofPhotoKey = "trophy" | "stage";

const TROPHY_COPY: Record<
  Locale,
  {
    openAria: string;
    trophyTab: string;
    stageTab: string;
    trophyCaption: string;
    stageCaption: string;
    modalTitle: string;
    modalSub: string;
    closeAria: string;
    trophyAlt: string;
    stageAlt: string;
    hint: string;
    groupAria: string;
  }
> = {
  en: {
    openAria: "Inspect PeDaS 2026 winning photos",
    trophyTab: "Trophy",
    stageTab: "Stage",
    trophyCaption: "Actual Trophy",
    stageCaption: "National Stage",
    modalTitle: "PeDaS 2026 — 1st Place National",
    modalSub: "1st Place National & DKI Jakarta · APTIKOM Fest 2026 × PANDI",
    closeAria: "Close photo preview",
    trophyAlt: "Actual marble plaque trophy awarded for 1st Place National at Pesta Data Nasional (PeDaS) 2026",
    stageAlt: "Team Universitas Darma Persada on stage receiving 1st Place National at Pesta Data Nasional 2026",
    hint: "Press Esc to close",
    groupAria: "Switch PeDaS 2026 photo proof",
  },
  id: {
    openAria: "Perbesar foto bukti juara PeDaS 2026",
    trophyTab: "Plakat",
    stageTab: "Panggung",
    trophyCaption: "Plakat Asli",
    stageCaption: "Foto Panggung",
    modalTitle: "PeDaS 2026 — Juara 1 Nasional",
    modalSub: "Juara 1 Nasional & DKI Jakarta · APTIKOM Fest 2026 × PANDI",
    closeAria: "Tutup foto bukti",
    trophyAlt: "Foto plakat marmer asli Juara 1 Nasional Pesta Data Nasional (PeDaS) 2026",
    stageAlt: "Tim Universitas Darma Persada di panggung penerimaan Juara 1 Nasional PeDaS 2026",
    hint: "Tekan Esc untuk tutup",
    groupAria: "Pilih foto bukti PeDaS 2026",
  },
  ja: {
    openAria: "PeDaS 2026 の受賞写真を拡大表示",
    trophyTab: "記念盾",
    stageTab: "表彰式",
    trophyCaption: "実物記念盾",
    stageCaption: "ステージ写真",
    modalTitle: "PeDaS 2026 — 全国第1位",
    modalSub: "全国第1位・ジャカルタ特別州第1位 · APTIKOM Fest 2026 × PANDI",
    closeAria: "写真プレビューを閉じる",
    trophyAlt: "Pesta Data Nasional (PeDaS) 2026 全国第1位の実物大理石記念盾",
    stageAlt: "Pesta Data Nasional 2026 全国第1位の表彰式ステージ写真",
    hint: "Escで閉じる",
    groupAria: "PeDaS 2026 受賞写真の切替",
  },
};

export function HonorTrophyCard({ locale }: { locale: Locale }) {
  const [open, setOpen] = useState(false);
  const [photo, setPhoto] = useState<ProofPhotoKey>("stage");
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const copy = TROPHY_COPY[locale];

  const src =
    photo === "stage"
      ? withDeskAssetVersion("/archive/pedas-2026-stage.webp")
      : withDeskAssetVersion("/textures/desk/pedas-trophy-actual.webp");
  const alt = photo === "stage" ? copy.stageAlt : copy.trophyAlt;
  const caption = photo === "stage" ? copy.stageCaption : copy.trophyCaption;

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
      <div className="flex shrink-0 flex-col items-center gap-2">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={copy.openAria}
          className="craft-interactive group relative shrink-0 cursor-pointer overflow-hidden rounded-xl border border-hairline bg-rail/60 p-1.5 text-left hover:border-matcha"
        >
          <div className="relative aspect-[4/5] w-[142px] overflow-hidden rounded-lg bg-[#0d1918] sm:w-[158px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={alt}
              width={480}
              height={546}
              loading="lazy"
              className="h-full w-full object-cover object-center transition-transform duration-200 group-hover:scale-[1.03]"
            />
            <span
              aria-hidden="true"
              className="absolute right-1.5 bottom-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-[#0e1a19]/80 text-[#f4f6f1]"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </span>
          </div>
          <p className="mt-1.5 text-center font-mono text-[10px] font-medium text-muted group-hover:text-ink">
            {caption}
          </p>
        </button>

        <div
          role="group"
          aria-label={copy.groupAria}
          className="grid w-full grid-cols-2 gap-1 rounded-full border border-hairline bg-canvas p-0.5"
        >
          {(["stage", "trophy"] as const).map((key) => {
            const active = photo === key;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={active}
                onClick={() => setPhoto(key)}
                className={`craft-interactive min-h-[34px] cursor-pointer rounded-full px-2 font-mono text-[10px] font-semibold ${
                  active ? "bg-matcha text-on-matcha" : "text-muted hover:text-ink"
                }`}
              >
                {key === "stage" ? copy.stageTab : copy.trophyTab}
              </button>
            );
          })}
        </div>
      </div>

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
          <div className="relative z-10 w-full max-w-[560px] overflow-hidden rounded-2xl border border-hairline bg-surface p-4 text-ink shadow-2xl sm:p-5">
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

            <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-full border border-hairline bg-canvas p-1">
              {(["stage", "trophy"] as const).map((key) => {
                const active = photo === key;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setPhoto(key)}
                    className={`craft-interactive min-h-[44px] cursor-pointer rounded-full font-mono text-xs font-semibold ${
                      active ? "bg-matcha text-on-matcha" : "text-muted hover:text-ink"
                    }`}
                  >
                    {key === "stage" ? copy.stageCaption : copy.trophyCaption}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 overflow-hidden rounded-xl border border-hairline bg-[#0d1918]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt={alt}
                className="mx-auto max-h-[60dvh] w-full object-contain"
              />
            </div>
            <p className="mt-3 text-center font-mono text-[10.5px] text-muted">{copy.hint}</p>
          </div>
        </div>
      ) : null}
    </>
  );
}

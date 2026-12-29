"use client";

import { ChevronLeft, ChevronRight, ExternalLink, Pause, Play, X } from "lucide-react";
import type { DeskCameraPreset } from "@/components/desk/desk-scene-canvas";
import type { DeskPropId } from "@/components/desk/desk-props";
import type { Locale } from "@/i18n";

export interface DeskTourStop {
  propId: DeskPropId | null;
  preset: DeskCameraPreset;
  title: Record<Locale, string>;
  caption: Record<Locale, string>;
}

export const DESK_TOUR_STOPS: readonly DeskTourStop[] = [
  {
    propId: null,
    preset: "overview",
    title: { en: "Overview — Abyan's 3D Desk", id: "Utama — Meja 3D Abyan", ja: "全体 — Abyanの3Dデスク" },
    caption: {
      en: "A 30-second guided walkthrough of my interactive studio desk: everyday apps, open-source MCP tools, national honors, and A4 resume.",
      id: "Tur terpandu 30 detik menjelajahi meja studio interaktif saya: aplikasi harian, tools MCP open-source, juara nasional, dan CV A4.",
      ja: "約30秒で巡る3Dスタジオデスクのガイドツアー。実運用アプリ、OSSのMCPツール、全国優勝実績、A4経歴書を紹介します。",
    },
  },
  {
    propId: "DESK_PHONE_CELENGAN",
    preset: "workspace",
    title: { en: "CelenganKita", id: "CelenganKita", ja: "CelenganKita" },
    caption: {
      en: "Shared expense & savings tracker on Web PWA and Android, pairing strict-timeout Cloud Vision OCR with lazy on-device Tesseract fallback and Supabase RLS.",
      id: "Aplikasi keuangan & tabungan berdua di Web PWA & Android dengan OCR Cloud Vision berbatas waktu, fallback Tesseract lokal, dan isolasi Supabase RLS.",
      ja: "Web PWA・Android向けの共有家計・貯金アプリ。クラウドVisionと端末内Tesseractフォールバック、Supabase RLSで安全に運用しています。",
    },
  },
  {
    propId: "DESK_MONITOR_ARISU",
    preset: "workspace",
    title: { en: "Portfolio Monitor & Arisu AI", id: "Monitor Portofolio & Arisu AI", ja: "ポートフォリオ画面とArisu AI" },
    caption: {
      en: "Zoom into the monitor to inspect interactive architecture flowcharts and open-source automation tools (arisu-computer-use & arisu-flow).",
      id: "Zoom ke monitor untuk memeriksa diagram arsitektur interaktif dan tools otomasi open-source (arisu-computer-use & arisu-flow).",
      ja: "モニターにズームしてインタラクティブな構成図やOSS自動化ツール（arisu-computer-use・arisu-flow）を確認できます。",
    },
  },
  {
    propId: "DESK_PLAQUE_PEDAS",
    preset: "workspace",
    title: { en: "PeDaS 2026 — 1st Place National", id: "PeDaS 2026 — Juara 1 Nasional", ja: "PeDaS 2026 — 全国第1位" },
    caption: {
      en: "1st Place National & DKI Jakarta winner at APTIKOM Fest 2026 x PANDI, built with a leak-free cross-validation .id domain threat pipeline.",
      id: "Juara 1 Nasional & DKI Jakarta di APTIKOM Fest 2026 x PANDI lewat pipeline deteksi ancaman domain .id bervalidasi silang bebas kebocoran data.",
      ja: "APTIKOM Fest 2026 × PANDI全国第1位（ジャカルタ州第1位同時受賞）。データリークを防いだ.idドメイン脅威検知パイプラインを構築しました。",
    },
  },
  {
    propId: "DESK_NOTEBOOK_CV",
    preset: "overview",
    title: { en: "CV (A4) & Contact", id: "CV (A4) & Kontak", ja: "A4経歴書・連絡先" },
    caption: {
      en: "Open the print-ready A4 resume or email me directly at abyannz2003@gmail.com for software engineering or Indonesia–Japan collaborations.",
      id: "Buka CV A4 siap cetak atau hubungi langsung di abyannz2003@gmail.com untuk peran software engineering atau kolaborasi Indonesia–Jepang.",
      ja: "印刷対応のA4経歴書を開くか、開発職・日尼連携のご相談は abyannz2003@gmail.com までご連絡ください。",
    },
  },
];

const TOUR_COPY: Record<
  Locale,
  { prev: string; next: string; inspect: string; skip: string; play: string; pause: string; aria: string }
> = {
  en: { prev: "Prev", next: "Next", inspect: "Inspect", skip: "Close", play: "Auto-play tour", pause: "Pause auto-play", aria: "Desk tour controls" },
  id: { prev: "Sebelumnya", next: "Berikutnya", inspect: "Lihat", skip: "Tutup", play: "Putar otomatis", pause: "Jeda otomatis", aria: "Kontrol tur meja" },
  ja: { prev: "前へ", next: "次へ", inspect: "詳細", skip: "終了", play: "自動再生", pause: "一時停止", aria: "ガイドツアー操作" },
};

export function DeskTourBar(props: {
  locale: Locale;
  stepIndex: number;
  autoPlay: boolean;
  progressRatio: number;
  onToggleAutoPlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onInspect: () => void;
  onSkip: () => void;
}) {
  const { locale, stepIndex, autoPlay, progressRatio, onToggleAutoPlay, onPrev, onNext, onInspect, onSkip } = props;
  const stop = DESK_TOUR_STOPS[stepIndex] ?? DESK_TOUR_STOPS[0];
  const copy = TOUR_COPY[locale];
  const counter = `${String(stepIndex + 1).padStart(2, "0")} / ${String(DESK_TOUR_STOPS.length).padStart(2, "0")}`;
  const clampedRatio = Math.max(0, Math.min(1, progressRatio));

  return (
    <div
      role="region"
      aria-label={copy.aria}
      className="pointer-events-auto absolute inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 mx-auto max-w-3xl overflow-hidden rounded-2xl border border-[var(--desk-border)] bg-[var(--desk-panel)] p-3 text-[var(--desk-ink)] backdrop-blur-md sm:inset-x-4 sm:bottom-4 sm:p-4"
    >
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[2px] bg-[var(--desk-border)]/50">
        <div
          className="h-full w-full bg-[var(--desk-matcha)] transition-transform duration-150 ease-linear"
          style={{ transform: `scaleX(${clampedRatio})`, transformOrigin: "left" }}
        />
      </div>

      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 font-mono text-[11px] font-tabular">
            <span className="text-[var(--desk-matcha)]">{counter}</span>
            <span aria-hidden="true" className="opacity-35">·</span>
            <span className="truncate font-medium text-[var(--desk-ink)]">{stop?.title[locale]}</span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[var(--desk-muted)] sm:text-[13px]">{stop?.caption[locale]}</p>
        </div>

        <div className="flex shrink-0 items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={onToggleAutoPlay}
            aria-pressed={autoPlay}
            aria-label={autoPlay ? copy.pause : copy.play}
            title={autoPlay ? copy.pause : copy.play}
            className={`inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-full border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)] sm:min-h-[44px] sm:min-w-[44px] ${
              autoPlay
                ? "border-[var(--desk-matcha)]/60 bg-[var(--desk-matcha)]/14 text-[var(--desk-matcha)]"
                : "border-[var(--desk-border)] text-[var(--desk-ink)] hover:border-[var(--desk-matcha)]"
            }`}
          >
            {autoPlay ? <Pause className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5" aria-hidden="true" />}
          </button>

          {stop?.propId ? (
            <button
              type="button"
              onClick={onInspect}
              className="inline-flex min-h-[42px] items-center gap-1 rounded-full border border-[var(--desk-matcha)]/50 px-3 font-mono text-[11px] text-[var(--desk-matcha)] transition-colors duration-150 hover:bg-[var(--desk-matcha)]/14 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)] sm:min-h-[44px] sm:px-3.5"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.inspect}</span>
            </button>
          ) : null}
          <button
            type="button"
            onClick={onPrev}
            aria-label={copy.prev}
            className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-full border border-[var(--desk-border)] text-[var(--desk-ink)] transition-colors duration-150 hover:border-[var(--desk-matcha)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)] sm:min-h-[44px] sm:min-w-[44px]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onNext}
            aria-label={copy.next}
            className="inline-flex min-h-[42px] items-center gap-1 rounded-full bg-[var(--desk-matcha)] px-3.5 font-mono text-[11px] font-medium text-[var(--desk-on-matcha)] transition-colors duration-150 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)] sm:min-h-[44px] sm:px-4"
          >
            <span>{copy.next}</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onSkip}
            aria-label={copy.skip}
            className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-full border border-[var(--desk-border)] text-[var(--desk-muted)] transition-colors duration-150 hover:text-[var(--desk-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)] sm:min-h-[44px] sm:min-w-[44px]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

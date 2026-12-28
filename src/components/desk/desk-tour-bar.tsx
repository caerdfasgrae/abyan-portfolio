"use client";

import { ChevronLeft, ChevronRight, ExternalLink, X } from "lucide-react";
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
    title: { en: "Overview — Matcha & Rain Studio", id: "Ikhtisar — Studio Matcha & Rain", ja: "全体 — Matcha & Rain スタジオ" },
    caption: {
      en: "A quiet architectural desk connecting engineering craft across Jakarta (WIB) and Saitama (JST).",
      id: "Meja kerja arsitektural tenang yang menjembatani karya rekayasa antara Jakarta (WIB) dan Saitama (JST).",
      ja: "ジャカルタ（WIB）と埼玉（JST）を結ぶものづくりを映す、静かな建築的書斎です。",
    },
  },
  {
    propId: "DESK_MONITOR_ARISU",
    preset: "workspace",
    title: { en: "Arisu AI Ecosystem", id: "Ekosistem Arisu AI", ja: "Arisu AI エコシステム" },
    caption: {
      en: "Local-first MCP computer-use server and modular workflow engine built for reliable desktop automation.",
      id: "Server MCP computer-use local-first dan mesin alur kerja modular untuk otomasi desktop yang andal.",
      ja: "信頼性の高いデスクトップ自動化に向けた、ローカル志向MCP操作サーバーとフロー基盤です。",
    },
  },
  {
    propId: "DESK_WATCH_AMAZFIT",
    preset: "workspace",
    title: { en: "Bip Max — Live Dual-Clock Watch", id: "Bip Max — Jam Dua Zona Waktu", ja: "Bip Max — 2拠点ライブ時計" },
    caption: {
      en: "Early Zepp OS companion concept displaying synchronized WIB and JST time directly on the 3D dial.",
      id: "Konsep awal pendamping Zepp OS yang menampilkan waktu WIB dan JST tersinkronisasi langsung di layar 3D.",
      ja: "3D文字盤にWIBとJSTの時刻を同期表示する、Zepp OS連携の初期プロトタイプ構想です。",
    },
  },
  {
    propId: "DESK_PHONE_CELENGAN",
    preset: "workspace",
    title: { en: "CelenganKita", id: "CelenganKita", ja: "CelenganKita" },
    caption: {
      en: "Calm full-stack shared savings and household expense tracker designed for fast daily mobile logging.",
      id: "Aplikasi tabungan bersama dan pencatatan pengeluaran full-stack yang tenang untuk input harian cepat.",
      ja: "日々の入力を軽やかに行える、カップル・家族向けの共同貯金・家計管理アプリです。",
    },
  },
  {
    propId: "DESK_NOTEBOOK_CV",
    preset: "overview",
    title: { en: "Resume & Collaborate", id: "Resume & Kolaborasi", ja: "職務経歴とコラボレーション" },
    caption: {
      en: "Open the print-ready A4 resume or reach out directly at abyannz2003@gmail.com to build together.",
      id: "Buka resume A4 siap cetak atau hubungi langsung di abyannz2003@gmail.com untuk berkolaborasi.",
      ja: "印刷対応のA4レジュメ、または abyannz2003@gmail.com までお気軽にお問い合わせください。",
    },
  },
];

const TOUR_COPY: Record<Locale, { prev: string; next: string; inspect: string; skip: string; aria: string }> = {
  en: { prev: "Prev", next: "Next", inspect: "Inspect", skip: "Skip", aria: "Guided studio tour controls" },
  id: { prev: "Sebelumnya", next: "Berikutnya", inspect: "Detail", skip: "Lewati", aria: "Kontrol tur studio terpandu" },
  ja: { prev: "前へ", next: "次へ", inspect: "詳細", skip: "終了", aria: "ガイドツアー操作" },
};

export function DeskTourBar(props: {
  locale: Locale; stepIndex: number;
  onPrev: () => void; onNext: () => void; onInspect: () => void; onSkip: () => void;
}) {
  const { locale, stepIndex, onPrev, onNext, onInspect, onSkip } = props;
  const stop = DESK_TOUR_STOPS[stepIndex] ?? DESK_TOUR_STOPS[0];
  const copy = TOUR_COPY[locale];
  const counter = `${String(stepIndex + 1).padStart(2, "0")} / ${String(DESK_TOUR_STOPS.length).padStart(2, "0")}`;

  return (
    <div
      role="region" aria-label={copy.aria}
      className="pointer-events-auto absolute inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 mx-auto max-w-3xl rounded-2xl border border-[var(--desk-border)] bg-[var(--desk-panel)] p-3 text-[var(--desk-ink)] backdrop-blur-md sm:inset-x-4 sm:bottom-4 sm:p-4"
    >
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
          {stop?.propId ? (
            <button
              type="button" onClick={onInspect}
              className="inline-flex min-h-[42px] items-center gap-1 rounded-full border border-[var(--desk-matcha)]/50 px-3 font-mono text-[11px] text-[var(--desk-matcha)] transition-colors duration-150 hover:bg-[var(--desk-matcha)]/14 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)] sm:min-h-[44px] sm:px-3.5"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.inspect}</span>
            </button>
          ) : null}
          <button
            type="button" onClick={onPrev} aria-label={copy.prev}
            className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-full border border-[var(--desk-border)] text-[var(--desk-ink)] transition-colors duration-150 hover:border-[var(--desk-matcha)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)] sm:min-h-[44px] sm:min-w-[44px]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button" onClick={onNext} aria-label={copy.next}
            className="inline-flex min-h-[42px] items-center gap-1 rounded-full bg-[var(--desk-matcha)] px-3.5 font-mono text-[11px] font-medium text-[var(--desk-on-matcha)] transition-colors duration-150 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)] sm:min-h-[44px] sm:px-4"
          >
            <span>{copy.next}</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button" onClick={onSkip} aria-label={copy.skip}
            className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-full border border-[var(--desk-border)] text-[var(--desk-muted)] transition-colors duration-150 hover:text-[var(--desk-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)] sm:min-h-[44px] sm:min-w-[44px]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

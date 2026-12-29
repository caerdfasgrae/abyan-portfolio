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
    title: { en: "Overview — Abyan's 3D Desk", id: "Utama — Meja 3D Abyan", ja: "全体 — Abyanの3Dデスク" },
    caption: {
      en: "An interactive 3D studio desk showcasing my software engineering projects, open-source MCP automation tools, and career highlights.",
      id: "Meja kerja 3D interaktif yang merangkum proyek software engineering, tools otomasi MCP open-source, dan profil karier saya.",
      ja: "ソフトウェア開発プロジェクトやOSSのMCP自動化ツール、これまでの経歴をまとめた3Dデスクです。",
    },
  },
  {
    propId: "DESK_MONITOR_ARISU",
    preset: "workspace",
    title: { en: "Portfolio Monitor & Arisu AI", id: "Monitor Portofolio & Arisu AI", ja: "ポートフォリオ画面とArisu AI" },
    caption: {
      en: "Zoom into the monitor to browse all projects, interactive architecture flowcharts, and my open-source MCP tools.",
      id: "Zoom ke monitor untuk melihat semua proyek, flowchart arsitektur interaktif, dan tools MCP open-source saya.",
      ja: "モニターにズームして全プロジェクト、インタラクティブな構成図、OSSのMCPツールを確認できます。",
    },
  },
  {
    propId: "DESK_WATCH_AMAZFIT",
    preset: "workspace",
    title: { en: "Arisu Watch — Amazfit Bip Max (WIP)", id: "Arisu Watch — Amazfit Bip Max (WIP)", ja: "Arisu Watch — Amazfit Bip Max（開発中）" },
    caption: {
      en: "My real custom Arisu watchface and experimental Zepp OS BLE voice assistant prototype running on Amazfit Bip Max.",
      id: "Watchface Arisu asli dan prototipe asisten suara BLE di Amazfit Bip Max yang masih terus saya kembangkan.",
      ja: "Amazfit Bip Max実機で試作中のカスタムArisu文字盤とZepp OS BLE音声アシスタントです。",
    },
  },
  {
    propId: "DESK_PHONE_CELENGAN",
    preset: "workspace",
    title: { en: "CelenganKita", id: "CelenganKita", ja: "CelenganKita" },
    caption: {
      en: "Shared expense and savings tracker for couples on Web PWA and Android, with receipt OCR and offline fallback.",
      id: "Aplikasi catat pengeluaran dan tabungan berdua di Web PWA & Android, lengkap dengan scan struk OCR dan cadangan offline.",
      ja: "Web PWAとAndroidで毎日使える、レシートOCR・オフライン対応の共有家計・貯金アプリです。",
    },
  },
  {
    propId: "DESK_NOTEBOOK_CV",
    preset: "overview",
    title: { en: "CV (A4) & Contact", id: "CV (A4) & Kontak", ja: "A4経歴書・連絡先" },
    caption: {
      en: "Open the print-ready A4 resume or email me directly at abyannz2003@gmail.com to connect.",
      id: "Buka halaman CV A4 siap cetak atau kirim email langsung ke abyannz2003@gmail.com untuk ngobrol lebih lanjut.",
      ja: "印刷対応のA4経歴書を開くか、abyannz2003@gmail.com までお気軽にご連絡ください。",
    },
  },
];

const TOUR_COPY: Record<Locale, { prev: string; next: string; inspect: string; skip: string; aria: string }> = {
  en: { prev: "Prev", next: "Next", inspect: "Inspect", skip: "Close", aria: "Desk tour controls" },
  id: { prev: "Sebelumnya", next: "Berikutnya", inspect: "Lihat", skip: "Tutup", aria: "Kontrol tur meja" },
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

"use client";

import { X, ZoomIn } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { withDeskAssetVersion } from "@/components/desk/desk-asset-version";
import { useDialogFocusTrap } from "@/hooks/use-dialog-focus-trap";
import type { Locale } from "@/i18n";

type WatchViewKey = "awake" | "app" | "mic" | "sleepy" | "wrist";

const WATCH_VIEWS: readonly WatchViewKey[] = ["awake", "app", "mic", "sleepy", "wrist"];

const WATCH_URLS: Record<WatchViewKey, string> = {
  awake: withDeskAssetVersion("/textures/desk/watch-awake.webp"),
  app: withDeskAssetVersion("/textures/desk/watch-app.webp"),
  mic: withDeskAssetVersion("/textures/desk/watch-mic-wip.webp"),
  sleepy: withDeskAssetVersion("/textures/desk/watch-sleepy.webp"),
  wrist: withDeskAssetVersion("/textures/desk/watch-actual-wrist.webp"),
};

const VIEW_META: Record<
  WatchViewKey,
  {
    label: Record<Locale, string>;
    badge: Record<Locale, string>;
    caption: Record<Locale, string>;
    isConcept?: boolean;
  }
> = {
  awake: {
    label: { en: "Active", id: "Aktif", ja: "文字盤" },
    badge: { en: "Real Watchface", id: "Watchface Asli", ja: "実機文字盤" },
    caption: {
      en: "Custom Arisu watchface displaying live local time, date, steps, heart rate, and battery.",
      id: "Watchface Arisu dengan jam lokal live, tanggal, langkah, detak jantung, dan indikator baterai.",
      ja: "現在時刻・日付・歩数・心拍・電池をライブ表示する自作Arisu文字盤です。",
    },
  },
  app: {
    label: { en: "Voice UI", id: "UI Suara", ja: "音声UI" },
    badge: { en: "Concept UI", id: "Konsep UI", ja: "コンセプトUI" },
    isConcept: true,
    caption: {
      en: "Target voice companion screen for quick spoken questions over the phone BLE bridge.",
      id: "Konsep tampilan asisten suara untuk tanya cepat lewat jembatan BLE ke HP.",
      ja: "スマホBLE中継経由で音声質問・応答を行う目標画面のコンセプトUIです。",
    },
  },
  mic: {
    label: { en: "Alerts UI", id: "Notifikasi UI", ja: "通知UI" },
    badge: { en: "Concept UI", id: "Konsep UI", ja: "コンセプトUI" },
    isConcept: true,
    caption: {
      en: "Concept notification cards pairing workflow digests with quick voice-reply actions.",
      id: "Konsep kartu notifikasi yang memadukan ringkasan alur dengan tombol balas suara cepat.",
      ja: "ワークフロー通知やリマインダーと音声返信ボタンを組み合わせたコンセプト画面です。",
    },
  },
  sleepy: {
    label: { en: "Sleep", id: "Tidur", ja: "スリープ" },
    badge: { en: "Real Watchface", id: "Watchface Asli", ja: "実機文字盤" },
    caption: {
      en: "Dimmed idle state that swaps Arisu's expression to sleepy during quiet hours.",
      id: "Mode santai redup yang otomatis mengganti ekspresi Arisu jadi mengantuk.",
      ja: "待機中にArisuの表情がスリープモードに切り替わる省電力表示です。",
    },
  },
  wrist: {
    label: { en: "Real Photo", id: "Foto Asli", ja: "実機写真" },
    badge: { en: "Hardware Photo", id: "Foto Perangkat", ja: "実機写真" },
    caption: {
      en: "Actual Amazfit Bip Max worn on wrist running the custom Arisu watchface build.",
      id: "Foto langsung Amazfit Bip Max di pergelangan tangan saat menjalankan watchface Arisu.",
      ja: "手首で実際にカスタムArisu文字盤を動かしているAmazfit Bip Maxの実機写真です。",
    },
  },
};

const DAYS_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const DAYS_ID = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"] as const;
const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;
const MONTHS_ID = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"] as const;

const UI_COPY: Record<
  Locale,
  {
    selectorAria: string;
    zoomBtn: string;
    zoomAria: string;
    closeAria: string;
    modalHint: string;
    watchAltPrefix: string;
  }
> = {
  en: {
    selectorAria: "Arisu Watch screen selector",
    zoomBtn: "Zoom HD",
    zoomAria: "Open HD smartwatch screen viewer",
    closeAria: "Close smartwatch preview",
    modalHint: "Switch screens above · Esc to close",
    watchAltPrefix: "Amazfit Bip Max",
  },
  id: {
    selectorAria: "Pilihan layar Arisu Watch",
    zoomBtn: "Perbesar HD",
    zoomAria: "Buka tampilan HD layar smartwatch",
    closeAria: "Tutup pratinjau smartwatch",
    modalHint: "Ganti layar di atas · Esc untuk tutup",
    watchAltPrefix: "Amazfit Bip Max",
  },
  ja: {
    selectorAria: "Arisu Watch 画面切替",
    zoomBtn: "HD拡大表示",
    zoomAria: "スマートウォッチ画面をHDで拡大表示",
    closeAria: "プレビューを閉じる",
    modalHint: "上のボタンで切替 · Escで閉じる",
    watchAltPrefix: "Amazfit Bip Max",
  },
};

function formatClock(date: Date): string {
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function formatDateLabel(date: Date, locale: Locale): string {
  if (locale === "ja") {
    return `${date.getMonth() + 1}月${date.getDate()}日 · ${DAYS_EN[date.getDay()] ?? "Mon"}`;
  }
  const days = locale === "id" ? DAYS_ID : DAYS_EN;
  const months = locale === "id" ? MONTHS_ID : MONTHS_EN;
  return `${days[date.getDay()] ?? "Mon"} · ${String(date.getDate()).padStart(2, "0")} ${months[date.getMonth()] ?? "Dec"}`;
}

export function ArisuWatchShowcase({ locale }: { locale: Locale }) {
  const copy = UI_COPY[locale];
  const [view, setView] = useState<WatchViewKey>("awake");
  const [clock, setClock] = useState("09:38");
  const [dateLabel, setDateLabel] = useState("Tue · 10 Nov");
  const [zoomOpen, setZoomOpen] = useState(false);

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useDialogFocusTrap(dialogRef, zoomOpen, { initialFocusRef: closeRef });

  useEffect(() => {
    const sync = () => {
      const now = new Date();
      setClock(formatClock(now));
      setDateLabel(formatDateLabel(now, locale));
    };
    sync();
    const timer = setInterval(sync, 30_000);
    return () => clearInterval(timer);
  }, [locale]);

  useEffect(() => {
    if (!zoomOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setZoomOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [zoomOpen]);

  const active = VIEW_META[view];
  const showClock = view === "awake" || view === "sleepy";

  return (
    <div className="flex flex-col items-center gap-5 rounded-xl border border-stage-hairline/75 bg-stage/60 p-4 sm:flex-row sm:items-center sm:gap-7 sm:p-5">
      {/* Realistic Smartwatch Bezel */}
      <div className="flex shrink-0 flex-col items-center">
        <div className="h-3.5 w-14 rounded-t-md bg-[#0a1413] ring-1 ring-white/5" aria-hidden="true" />
        <div className="relative flex items-center">
          <button
            type="button"
            onClick={() => setZoomOpen(true)}
            aria-label={copy.zoomAria}
            className="craft-interactive relative aspect-[1024/1200] w-[178px] cursor-pointer overflow-hidden rounded-[34px] border-[5px] border-[#263f3d] bg-[#0B1215] shadow-[0_20px_40px_-14px_rgba(0,0,0,0.65)] hover:border-stage-matcha/70 sm:w-[196px]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={WATCH_URLS[view]}
              alt={`${copy.watchAltPrefix} — ${active.label[locale]}`}
              width={1024}
              height={1200}
              className="h-full w-full object-cover"
            />
            {showClock ? (
              <div
                className={`pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0b121e]/95 via-[#0b121e]/82 to-transparent px-2.5 pt-6 pb-3 text-center ${
                  view === "sleepy" ? "opacity-80" : "opacity-100"
                }`}
              >
                <p className="font-mono text-[1.45rem] font-bold leading-none tracking-wider text-[#f4f2f8] font-tabular">
                  {clock}
                </p>
                <p className="mt-1 font-mono text-[9.5px] font-medium text-[#b8c3df]">
                  {dateLabel}
                </p>
                <div className="mt-1.5 flex items-center justify-center gap-2 font-mono text-[8.5px] text-[#d9e4fa] font-tabular">
                  <span className="text-[#67c3ff]">● 1469</span>
                  <span className="text-[#ef6688]">♥ 77</span>
                  <span className="text-[#7ad89a]">85%</span>
                </div>
              </div>
            ) : null}
          </button>
          <div
            aria-hidden="true"
            className="absolute -right-[7px] top-[68px] h-7 w-[6px] rounded-r-sm border border-l-0 border-white/15 bg-[#314a47] shadow-sm"
          />
        </div>
        <div className="h-3.5 w-14 rounded-b-md bg-[#0a1413] ring-1 ring-white/5" aria-hidden="true" />
      </div>

      {/* Controls & Screen Context */}
      <div className="w-full min-w-0 flex-1 space-y-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
              active.isConcept
                ? "border-stage-camellia/50 bg-stage-camellia/10 text-stage-camellia"
                : "border-stage-matcha/45 bg-stage-matcha/10 text-stage-matcha"
            }`}
          >
            {active.badge[locale]}
          </span>
          <span className="font-mono text-[10px] text-stage-muted">1024 × 1200 HD</span>
        </div>

        <p className="text-xs leading-relaxed text-stage-ink/90 sm:text-sm">
          {active.caption[locale]}
        </p>

        <div
          role="group"
          aria-label={copy.selectorAria}
          className="flex flex-wrap gap-1.5"
        >
          {WATCH_VIEWS.map((key) => {
            const selected = view === key;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={selected}
                onClick={() => setView(key)}
                className={`craft-interactive min-h-[44px] cursor-pointer rounded-full border px-3.5 font-mono text-[11px] font-semibold ${
                  selected
                    ? "border-stage-matcha bg-stage-matcha text-[#132322]"
                    : "border-stage-hairline bg-stage-subtle/80 text-stage-muted hover:border-stage-matcha/60 hover:text-stage-ink"
                }`}
              >
                {VIEW_META[key].label[locale]}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setZoomOpen(true)}
          className="craft-interactive inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-stage-hairline bg-stage-subtle/80 px-4 font-mono text-[11px] font-medium text-stage-ink hover:border-stage-matcha hover:text-stage-matcha"
        >
          <ZoomIn className="h-3.5 w-3.5 text-stage-matcha" aria-hidden="true" />
          <span>{copy.zoomBtn}</span>
        </button>
      </div>

      {/* HD Lightbox Modal */}
      {zoomOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="arisu-watch-showcase-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
        >
          <div
            aria-hidden="true"
            onClick={() => setZoomOpen(false)}
            className="absolute inset-0 bg-[#070d0c]/88 backdrop-blur-md"
          />
          <div
            ref={dialogRef}
            tabIndex={-1}
            className="relative z-10 flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-stage-hairline bg-[#0e1918] p-4 text-stage-ink shadow-2xl sm:p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3
                  id="arisu-watch-showcase-modal-title"
                  className="font-display text-xl font-medium leading-tight"
                >
                  Arisu Watch (Amazfit Bip Max)
                </h3>
                <p
                  className={`mt-0.5 font-mono text-[11px] ${
                    active.isConcept ? "text-stage-camellia" : "text-stage-matcha"
                  }`}
                >
                  {active.label[locale]} · {active.badge[locale]}
                </p>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setZoomOpen(false)}
                aria-label={copy.closeAria}
                className="craft-interactive inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-stage-hairline bg-stage text-stage-ink hover:border-stage-matcha"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {WATCH_VIEWS.map((key) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={view === key}
                  onClick={() => setView(key)}
                  className={`craft-interactive min-h-[40px] cursor-pointer rounded-full border px-3 font-mono text-[10.5px] font-semibold ${
                    view === key
                      ? "border-stage-matcha bg-stage-matcha text-[#132322]"
                      : "border-stage-hairline bg-stage text-stage-muted hover:text-stage-ink"
                  }`}
                >
                  {VIEW_META[key].label[locale]}
                </button>
              ))}
            </div>

            <div className="mt-3 flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-xl border border-stage-hairline bg-[#070e0d] p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={WATCH_URLS[view]}
                alt={`${copy.watchAltPrefix} — ${active.label[locale]}`}
                className="mx-auto max-h-[60dvh] w-auto rounded-lg object-contain"
              />
            </div>

            <p className="mt-2.5 text-center font-mono text-[10px] text-stage-muted">
              {copy.modalHint}
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}

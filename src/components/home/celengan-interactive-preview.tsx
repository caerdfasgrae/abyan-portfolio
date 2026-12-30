"use client";

import { Plus, ScanLine, Wifi, WifiOff, X, ZoomIn } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { withDeskAssetVersion } from "@/components/desk/desk-asset-version";
import { useDialogFocusTrap } from "@/hooks/use-dialog-focus-trap";
import type { Locale } from "@/i18n";
import { DewGlassStage } from "./dew-glass-stage";

type CelenganViewMode = "real" | "demo";
type CelenganScreenKey = "dashboard" | "savings" | "record";

const SCREEN_URLS: Record<CelenganScreenKey, string> = {
  dashboard: withDeskAssetVersion("/textures/desk/celengan-dashboard.webp"),
  savings: withDeskAssetVersion("/textures/desk/celengan-savings.webp"),
  record: withDeskAssetVersion("/textures/desk/celengan-record.webp"),
};

const COPY: Record<
  Locale,
  {
    realToggle: string;
    demoToggle: string;
    tabs: Record<CelenganScreenKey, string>;
    screenAlts: Record<CelenganScreenKey, string>;
    badge: string;
    wallet: string;
    scanBtn: string;
    saveBtn: string;
    scanning: string;
    cloudLabel: string;
    offlineLabel: string;
    cloudStatus: string;
    offlineStatus: string;
    initialScan: string;
    initialScanDelta: string;
    initialGoal: string;
    initialGoalDelta: string;
    savedItem: string;
    savedDelta: string;
    scannedCloud: string;
    scannedOffline: string;
    scannedDelta: string;
    modeGroupAria: string;
    screenGroupAria: string;
    zoomAria: string;
    closeAria: string;
    modalHint: string;
  }
> = {
  en: {
    realToggle: "Real UI",
    demoToggle: "OCR Demo",
    tabs: { dashboard: "Home", savings: "Savings", record: "Record" },
    screenAlts: {
      dashboard: "CelenganKita real dashboard screen showing shared balance and recent entries",
      savings: "CelenganKita real savings goal progress screen",
      record: "CelenganKita real expense recording and OCR screen",
    },
    badge: "Shared",
    wallet: "Shared Balance",
    scanBtn: "Scan OCR",
    saveBtn: "+250k",
    scanning: "Scanning...",
    cloudLabel: "Gemini",
    offlineLabel: "Offline OCR",
    cloudStatus: "Gemini Vision active",
    offlineStatus: "On-device Tesseract active",
    initialScan: "Grocery Receipt",
    initialScanDelta: "-48k",
    initialGoal: "Dream Savings",
    initialGoalDelta: "+500k",
    savedItem: "Top-up Savings",
    savedDelta: "+250k",
    scannedCloud: "Coffee (Gemini)",
    scannedOffline: "Mart (Tesseract)",
    scannedDelta: "-48k",
    modeGroupAria: "CelenganKita preview mode",
    screenGroupAria: "CelenganKita app screens",
    zoomAria: "Open HD CelenganKita screenshot",
    closeAria: "Close screenshot preview",
    modalHint: "Switch screens above · Esc to close",
  },
  id: {
    realToggle: "UI Asli",
    demoToggle: "Demo OCR",
    tabs: { dashboard: "Beranda", savings: "Tabungan", record: "Catat" },
    screenAlts: {
      dashboard: "Tangkapan layar asli beranda CelenganKita menampilkan saldo bersama",
      savings: "Tangkapan layar asli target tabungan bersama CelenganKita",
      record: "Tangkapan layar asli pencatatan pengeluaran dan OCR CelenganKita",
    },
    badge: "Berdua",
    wallet: "Kas Bersama",
    scanBtn: "Pindai",
    saveBtn: "+250rb",
    scanning: "Memindai...",
    cloudLabel: "Gemini",
    offlineLabel: "OCR Lokal",
    cloudStatus: "Gemini Vision aktif",
    offlineStatus: "Tesseract di perangkat aktif",
    initialScan: "Pindai Struk",
    initialScanDelta: "-48rb",
    initialGoal: "Celengan Impian",
    initialGoalDelta: "+500rb",
    savedItem: "Nabung Bareng",
    savedDelta: "+250rb",
    scannedCloud: "Kopi (Gemini)",
    scannedOffline: "Belanja (Tesseract)",
    scannedDelta: "-48rb",
    modeGroupAria: "Mode pratinjau CelenganKita",
    screenGroupAria: "Layar aplikasi CelenganKita",
    zoomAria: "Perbesar screenshot CelenganKita HD",
    closeAria: "Tutup pratinjau screenshot",
    modalHint: "Ganti layar di atas · Esc untuk tutup",
  },
  ja: {
    realToggle: "実画面",
    demoToggle: "OCR体験",
    tabs: { dashboard: "ホーム", savings: "貯金", record: "記録" },
    screenAlts: {
      dashboard: "CelenganKita 実機のホーム画面（共有残高と最近の履歴）",
      savings: "CelenganKita 実機の共同貯金目標画面",
      record: "CelenganKita 実機の支出記録・OCR画面",
    },
    badge: "共有",
    wallet: "共有残高",
    scanBtn: "読取",
    saveBtn: "+250k",
    scanning: "解析中...",
    cloudLabel: "Gemini",
    offlineLabel: "端末OCR",
    cloudStatus: "Gemini Vision 有効",
    offlineStatus: "端末内 Tesseract 有効",
    initialScan: "レシート読取",
    initialScanDelta: "-48k",
    initialGoal: "共同貯金目標",
    initialGoalDelta: "+500k",
    savedItem: "共同貯金追加",
    savedDelta: "+250k",
    scannedCloud: "カフェ (Gemini)",
    scannedOffline: "買物 (Tesseract)",
    scannedDelta: "-48k",
    modeGroupAria: "CelenganKita プレビュー切替",
    screenGroupAria: "CelenganKita アプリ画面",
    zoomAria: "CelenganKita 画面を拡大表示",
    closeAria: "プレビューを閉じる",
    modalHint: "上のボタンで画面切替 · Escで閉じる",
  },
};

function formatIdr(amount: number): string {
  return `Rp ${amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
}

export function CelenganInteractivePreview({ locale = "en" }: { locale?: Locale }) {
  const c = COPY[locale];
  const [viewMode, setViewMode] = useState<CelenganViewMode>("real");
  const [screen, setScreen] = useState<CelenganScreenKey>("dashboard");
  const [balance, setBalance] = useState(6450000);
  const [offlineMode, setOfflineMode] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [rows, setRows] = useState<Array<{ label: string; delta: string; positive: boolean }>>([
    { label: c.initialScan, delta: c.initialScanDelta, positive: false },
    { label: c.initialGoal, delta: c.initialGoalDelta, positive: true },
  ]);
  const [zoomOpen, setZoomOpen] = useState(false);
  const scanTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useDialogFocusTrap(dialogRef, zoomOpen, { initialFocusRef: closeRef });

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

  useEffect(() => {
    return () => {
      if (scanTimerRef.current) clearTimeout(scanTimerRef.current);
    };
  }, []);

  const goalTarget = 8500000;
  const pct = Math.min(100, Math.round((balance / goalTarget) * 100));

  const handleSave = () => {
    setBalance((prev) => prev + 250000);
    setRows((prev) => [{ label: c.savedItem, delta: c.savedDelta, positive: true }, ...prev.slice(0, 1)]);
  };

  const handleScan = () => {
    if (scanning) return;
    setScanning(true);
    scanTimerRef.current = setTimeout(() => {
      setScanning(false);
      setBalance((prev) => Math.max(500000, prev - 48000));
      setRows((prev) => [
        {
          label: offlineMode ? c.scannedOffline : c.scannedCloud,
          delta: c.scannedDelta,
          positive: false,
        },
        ...prev.slice(0, 1),
      ]);
    }, 420);
  };

  return (
    <DewGlassStage className="mx-auto max-w-[320px]">
      {/* Mode Switcher: Real App UI vs Interactive OCR Demo */}
      <div
        role="group"
        aria-label={c.modeGroupAria}
        className="mx-auto mb-3 grid w-fit grid-cols-2 gap-1 rounded-full border border-stage-hairline bg-[#0b1514] p-0.5"
      >
        {(["real", "demo"] as const).map((m) => {
          const active = viewMode === m;
          return (
            <button
              key={m}
              type="button"
              aria-pressed={active}
              onClick={() => setViewMode(m)}
              className={`craft-interactive min-h-[30px] cursor-pointer rounded-full px-3 font-mono text-[10px] font-semibold ${
                active ? "bg-stage-matcha text-[#132322]" : "text-stage-muted hover:text-stage-ink"
              }`}
            >
              {m === "real" ? c.realToggle : c.demoToggle}
            </button>
          );
        })}
      </div>

      {/* Phone Bezel */}
      <div className="mx-auto w-full max-w-[244px] rounded-[34px] border-[5px] border-[#0a1413] bg-[#FFFDF8] p-2.5 text-[#1C1917] shadow-[0_24px_48px_-16px_rgba(0,0,0,0.65),inset_0_0_0_1px_rgba(255,255,255,0.45)] ring-1 ring-white/15">
        <div
          aria-hidden="true"
          className="mx-auto mb-2 flex h-[12px] w-[54px] items-center justify-end rounded-full bg-[#0c1615] px-1.5"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#243b39]" />
        </div>

        {viewMode === "real" ? (
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              aria-label={`${c.zoomAria}: ${c.tabs[screen]}`}
              className="craft-interactive group relative block w-full cursor-pointer overflow-hidden rounded-[22px] border border-[#e7e2d8] bg-[#f8f4ec] pt-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#27543A]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={SCREEN_URLS[screen]}
                alt={c.screenAlts[screen]}
                width={709}
                height={1466}
                className="h-[346px] w-full object-contain object-top transition-transform duration-200 group-hover:scale-[1.02]"
              />
              <span
                aria-hidden="true"
                className="absolute right-2 bottom-2 inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/25 bg-[#132322]/85 text-[#f4f6f1] backdrop-blur-xs"
              >
                <ZoomIn className="h-3.5 w-3.5 text-[#9cd19b]" />
              </span>
            </button>

            <div
              role="tablist"
              aria-label={c.screenGroupAria}
              className="grid grid-cols-3 gap-1 rounded-xl bg-[#f1ede4] p-0.5"
            >
              {(["dashboard", "savings", "record"] as const).map((key) => {
                const active = screen === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setScreen(key)}
                    className={`craft-interactive min-h-[28px] cursor-pointer rounded-lg px-1 font-mono text-[9.5px] font-semibold ${
                      active ? "bg-[#132322] text-[#F4F6F1]" : "text-[#445753] hover:text-[#132322]"
                    }`}
                  >
                    {c.tabs[key]}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="p-1">
            <div className="flex items-center justify-between gap-2 text-xs font-semibold">
              <span className="tracking-tight text-[#132322]">CelenganKita</span>
              <button
                type="button"
                onClick={() => setOfflineMode((prev) => !prev)}
                aria-pressed={offlineMode}
                className="craft-interactive inline-flex min-h-[28px] cursor-pointer items-center gap-1 rounded-full border border-[#fed7aa] bg-[#FFEAD5] px-2.5 py-0.5 font-mono text-[9.5px] font-semibold text-[#9A3412] hover:bg-[#fed7aa]"
              >
                {offlineMode ? (
                  <WifiOff className="h-2.5 w-2.5" aria-hidden="true" />
                ) : (
                  <Wifi className="h-2.5 w-2.5" aria-hidden="true" />
                )}
                <span>{offlineMode ? c.offlineLabel : c.badge}</span>
              </button>
            </div>

            <p aria-live="polite" className="mt-1.5 flex items-center gap-1.5 font-mono text-[9.5px] text-[#445753]">
              <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${offlineMode ? "bg-[#9A3412]" : "bg-[#27543A]"}`} />
              <span>{offlineMode ? c.offlineStatus : c.cloudStatus}</span>
            </p>

            <div className="relative mt-2.5 overflow-hidden rounded-2xl bg-[#132322] p-3.5 text-[#F4F6F1]">
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-transparent via-[#8ad1a2]/30 to-[#8ad1a2]/75 transition-[transform,opacity] duration-[420ms] ease-in-out ${
                  scanning ? "translate-y-[84px] opacity-100" : "-translate-y-full opacity-0"
                }`}
              />
              <div className="relative z-10 flex items-center justify-between text-[10px] text-[#B7C9C3]">
                <span>{c.wallet}</span>
                <span className="font-mono font-tabular">{pct}%</span>
              </div>
              <p className="relative z-10 mt-0.5 font-mono text-[17px] font-bold tracking-tight font-tabular">
                {formatIdr(balance)}
              </p>
              <div className="relative z-10 mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full origin-left rounded-full bg-[#FFA259] transition-transform duration-300 ease-out"
                  style={{ transform: `scaleX(${pct / 100})` }}
                />
              </div>
            </div>

            <div className="mt-2.5 grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={handleSave}
                className="craft-interactive inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1 rounded-xl bg-[#27543A] px-2 py-1.5 font-mono text-[10.5px] font-semibold text-white hover:bg-[#1e422d]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{c.saveBtn}</span>
              </button>
              <button
                type="button"
                onClick={handleScan}
                disabled={scanning}
                className="craft-interactive inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1 rounded-xl border border-[#D4DFD7] bg-[#F5F2EB] px-2 py-1.5 font-mono text-[10.5px] font-semibold text-[#132322] hover:bg-[#e8efe8] disabled:opacity-75"
              >
                <ScanLine className="h-3.5 w-3.5 text-[#9A3412]" aria-hidden="true" />
                <span>{scanning ? c.scanning : c.scanBtn}</span>
              </button>
            </div>

            <div className="mt-2.5 space-y-1.5 text-[11px]">
              {rows.map((row, idx) => (
                <div key={`${row.label}-${idx}`} className="flex items-center justify-between rounded-xl border border-[#e7e2d8] bg-[#F5F2EB] px-3 py-2">
                  <span className="truncate pr-2 font-medium text-[#1C1917]">{row.label}</span>
                  <span className={`shrink-0 font-mono font-semibold font-tabular ${row.positive ? "text-[#27543A]" : "text-[#9A3412]"}`}>
                    {row.delta}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {zoomOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="celengan-hd-modal-title"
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
                <h3 id="celengan-hd-modal-title" className="font-display text-xl font-medium leading-tight">
                  CelenganKita
                </h3>
                <p className="mt-0.5 font-mono text-[11px] text-stage-matcha">
                  {c.tabs[screen]}
                </p>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setZoomOpen(false)}
                aria-label={c.closeAria}
                className="craft-interactive inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-stage-hairline bg-stage text-stage-ink hover:border-stage-matcha"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-1.5 rounded-full border border-stage-hairline bg-stage p-1">
              {(["dashboard", "savings", "record"] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={screen === key}
                  onClick={() => setScreen(key)}
                  className={`craft-interactive min-h-[44px] cursor-pointer rounded-full font-mono text-xs font-semibold ${
                    screen === key
                      ? "bg-stage-matcha text-[#132322]"
                      : "text-stage-muted hover:text-stage-ink"
                  }`}
                >
                  {c.tabs[key]}
                </button>
              ))}
            </div>
            <div className="mt-3 flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-xl border border-stage-hairline bg-[#f8f4ec] p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={SCREEN_URLS[screen]}
                alt={c.screenAlts[screen]}
                className="mx-auto max-h-[62dvh] w-auto rounded-lg object-contain"
              />
            </div>
            <p className="mt-2.5 text-center font-mono text-[10px] text-stage-muted">{c.modalHint}</p>
          </div>
        </div>
      ) : null}
    </DewGlassStage>
  );
}

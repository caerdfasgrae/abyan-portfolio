"use client";

import { Plus, ScanLine, Wifi, WifiOff } from "lucide-react";
import { useState } from "react";
import type { Locale } from "@/i18n";
import { DewGlassStage } from "./dew-glass-stage";

const COPY: Record<
  Locale,
  {
    badge: string;
    wallet: string;
    scanBtn: string;
    saveBtn: string;
    scanning: string;
    cloudLabel: string;
    offlineLabel: string;
    initialScan: string;
    initialGoal: string;
    savedItem: string;
    scannedCloud: string;
    scannedOffline: string;
  }
> = {
  en: {
    badge: "Shared",
    wallet: "Shared Balance",
    scanBtn: "Scan OCR",
    saveBtn: "+250k",
    scanning: "Scanning...",
    cloudLabel: "Vision",
    offlineLabel: "Offline OCR",
    initialScan: "Grocery Receipt",
    initialGoal: "Dream Savings",
    savedItem: "Top-up Savings",
    scannedCloud: "Coffee (Vision)",
    scannedOffline: "Mart (Tesseract)",
  },
  id: {
    badge: "Berdua",
    wallet: "Kas Bersama",
    scanBtn: "Pindai",
    saveBtn: "+250rb",
    scanning: "Memindai...",
    cloudLabel: "Vision",
    offlineLabel: "OCR Lokal",
    initialScan: "Pindai Struk",
    initialGoal: "Celengan Impian",
    savedItem: "Nabung Bareng",
    scannedCloud: "Kopi (Vision)",
    scannedOffline: "Belanja (Lokal)",
  },
  ja: {
    badge: "共有",
    wallet: "共有残高",
    scanBtn: "読取",
    saveBtn: "+250k",
    scanning: "解析中...",
    cloudLabel: "Vision",
    offlineLabel: "端末OCR",
    initialScan: "レシート読取",
    initialGoal: "共同貯金目標",
    savedItem: "共同貯金追加",
    scannedCloud: "カフェ (Vision)",
    scannedOffline: "買物 (端末OCR)",
  },
};

function formatIdr(amount: number): string {
  return `Rp ${amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
}

export function CelenganInteractivePreview({ locale = "en" }: { locale?: Locale }) {
  const c = COPY[locale];
  const [balance, setBalance] = useState(6450000);
  const [offlineMode, setOfflineMode] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [rows, setRows] = useState<Array<{ label: string; delta: string; positive: boolean }>>([
    { label: c.initialScan, delta: "-48rb", positive: false },
    { label: c.initialGoal, delta: "+500rb", positive: true },
  ]);

  const goalTarget = 8500000;
  const pct = Math.min(100, Math.round((balance / goalTarget) * 100));

  const handleSave = () => {
    setBalance((prev) => prev + 250000);
    setRows((prev) => [{ label: c.savedItem, delta: "+250rb", positive: true }, ...prev.slice(0, 1)]);
  };

  const handleScan = () => {
    if (scanning) return;
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      setBalance((prev) => Math.max(500000, prev - 48000));
      setRows((prev) => [
        {
          label: offlineMode ? c.scannedOffline : c.scannedCloud,
          delta: "-48rb",
          positive: false,
        },
        ...prev.slice(0, 1),
      ]);
    }, 420);
  };

  return (
    <DewGlassStage className="mx-auto max-w-[306px]">
      <div className="mx-auto w-[232px] rounded-[30px] border-[5px] border-[#0a1413] bg-[#FFFDF8] p-4 text-[#1C1917] shadow-2xl">
        <div className="mx-auto mb-3 h-1 w-11 rounded-full bg-[#D6D3CD]" />
        <div className="flex items-center justify-between text-xs font-semibold">
          <span>CelenganKita</span>
          <button
            type="button"
            onClick={() => setOfflineMode((prev) => !prev)}
            aria-pressed={offlineMode}
            title={offlineMode ? c.offlineLabel : c.cloudLabel}
            className="craft-interactive inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#FFEAD5] px-2 py-0.5 font-mono text-[9.5px] font-semibold text-[#9A3412] hover:bg-[#fed7aa]"
          >
            {offlineMode ? (
              <WifiOff className="h-2.5 w-2.5" aria-hidden="true" />
            ) : (
              <Wifi className="h-2.5 w-2.5" aria-hidden="true" />
            )}
            <span>{offlineMode ? c.offlineLabel : c.badge}</span>
          </button>
        </div>

        <div className="mt-3 rounded-2xl bg-[#132322] p-3.5 text-[#F4F6F1]">
          <div className="flex items-center justify-between text-[10px] text-[#B7C9C3]">
            <span>{c.wallet}</span>
            <span className="font-mono font-tabular">{pct}%</span>
          </div>
          <p className="mt-0.5 font-mono text-base font-bold font-tabular">
            {formatIdr(balance)}
          </p>
          <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full origin-left rounded-full bg-[#FFA259] transition-transform duration-300 ease-out"
              style={{ transform: `scaleX(${pct / 100})` }}
            />
          </div>
        </div>

        {/* Interactive Mini Controls */}
        <div className="mt-2.5 grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={handleSave}
            className="craft-interactive inline-flex min-h-[36px] cursor-pointer items-center justify-center gap-1 rounded-xl bg-[#27543A] px-2 py-1.5 font-mono text-[10.5px] font-semibold text-white hover:bg-[#1e422d]"
          >
            <Plus className="h-3 w-3" aria-hidden="true" />
            <span>{c.saveBtn}</span>
          </button>
          <button
            type="button"
            onClick={handleScan}
            className="craft-interactive inline-flex min-h-[36px] cursor-pointer items-center justify-center gap-1 rounded-xl border border-[#D4DFD7] bg-[#F5F2EB] px-2 py-1.5 font-mono text-[10.5px] font-semibold text-[#132322] hover:bg-[#e8efe8]"
          >
            <ScanLine className="h-3 w-3 text-[#9A3412]" aria-hidden="true" />
            <span>{scanning ? c.scanning : c.scanBtn}</span>
          </button>
        </div>

        <div className="mt-2.5 space-y-1.5 text-[11px]">
          {rows.map((row, idx) => (
            <div
              key={`${row.label}-${idx}`}
              className="flex items-center justify-between rounded-xl bg-[#F5F2EB] px-3 py-2"
            >
              <span className="truncate pr-2 font-medium">{row.label}</span>
              <span
                className={`shrink-0 font-mono font-semibold font-tabular ${
                  row.positive ? "text-[#27543A]" : "text-[#9A3412]"
                }`}
              >
                {row.delta}
              </span>
            </div>
          ))}
        </div>
      </div>
    </DewGlassStage>
  );
}

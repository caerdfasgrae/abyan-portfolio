"use client";

import { Play } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/i18n";
import { DewGlassStage } from "./dew-glass-stage";

type ArisuMode = "lens" | "flow" | "watch";
type WatchFaceKey = "awake" | "sleepy" | "app" | "mic" | "wrist";

const WATCH_FACES: readonly WatchFaceKey[] = ["awake", "sleepy", "app", "mic", "wrist"];
const WATCH_URLS: Record<WatchFaceKey, string> = {
  awake: "/textures/desk/watch-awake.webp",
  sleepy: "/textures/desk/watch-sleepy.webp",
  app: "/textures/desk/watch-app.webp",
  mic: "/textures/desk/watch-mic-wip.webp",
  wrist: "/textures/desk/watch-actual-wrist.webp",
};

const WATCH_LABELS: Record<WatchFaceKey, Record<Locale, string>> = {
  awake: { en: "Awake", id: "Aktif", ja: "起動中" },
  sleepy: { en: "Sleepy", id: "Tidur", ja: "スリープ" },
  app: { en: "Zepp App", id: "App Zepp", ja: "Zeppアプリ" },
  mic: { en: "Mic WIP", id: "Mic WIP", ja: "マイク検証" },
  wrist: { en: "Real Photo", id: "Foto Asli", ja: "実機写真" },
};

const MODE_WATCH_MAP: Record<ArisuMode, WatchFaceKey> = {
  lens: "awake",
  flow: "app",
  watch: "mic",
};

const MODE_DETAILS: Record<
  ArisuMode,
  {
    tab: string;
    repo: string;
    status: Record<Locale, string>;
    cmd: string;
    result: Record<Locale, string>;
    trace: Record<Locale, string>;
  }
> = {
  lens: {
    tab: "Lens v3",
    repo: "arisu-computer-use",
    status: { en: "0 credits · local", id: "0 kredit · lokal", ja: "課金ゼロ · ローカル" },
    cmd: "arisu_lens.scrape(url)",
    result: { en: "Win32 UIA · CDP · YT/Docs", id: "Win32 UIA · CDP · Web/YT", ja: "Win32 UIA · CDP · Web/YT" },
    trace: { en: "demo · clean text read locally (0 credits)", id: "demo · teks lokal terbaca (0 kredit)", ja: "デモ · ローカル抽出完了 (課金ゼロ)" },
  },
  flow: {
    tab: "Flow v0.2",
    repo: "arisu-flow",
    status: { en: "stdio MCP · local", id: "stdio MCP · lokal", ja: "stdio MCP · ローカル" },
    cmd: "arisu-flow run radar.yaml",
    result: { en: "mcp.call -> Telegram ✓", id: "mcp.call -> Telegram ✓", ja: "mcp.call -> Telegram ✓" },
    trace: { en: "demo · YAML steps ran -> Telegram", id: "demo · alur YAML jalan -> Telegram", ja: "デモ · YAML実行 -> Telegram" },
  },
  watch: {
    tab: "Watch WIP",
    repo: "Zepp OS R&D",
    status: { en: "BLE Queue · WIP", id: "Antrean BLE · WIP", ja: "BLE転送 · 開発中" },
    cmd: "ble.transferFile(tts.mp3)",
    result: { en: "BLE audio & small-screen UI WIP", id: "Audio BLE & UI layar kecil WIP", ja: "BLE音声・小画面UI 改修中" },
    trace: { en: "wip · chunk 1/4 buffered (BLE)", id: "wip · paket 1/4 masuk buffer BLE", ja: "wip · チャンク 1/4 転送中 (BLE)" },
  },
};

const PREVIEW_COPY: Record<
  Locale,
  {
    watchAria: string;
    tablistAria: string;
    readyPrompt: string;
    running: string;
    runBtn: string;
    tapCycle: string;
    realPhotoBtn: string;
  }
> = {
  en: {
    watchAria: "Cycle real Amazfit Bip Max watchface screens and wrist photo",
    tablistAria: "Arisu AI modules",
    readyPrompt: "Ready · press Run",
    running: "Running...",
    runBtn: "Run",
    tapCycle: "Tap watch",
    realPhotoBtn: "Wrist Photo",
  },
  id: {
    watchAria: "Ganti tampilan asli smartwatch Amazfit Bip Max dan foto di tangan",
    tablistAria: "Modul Arisu AI",
    readyPrompt: "Siap · tekan Jalankan",
    running: "Menjalankan...",
    runBtn: "Jalankan",
    tapCycle: "Ketuk jam",
    realPhotoBtn: "Foto Asli",
  },
  ja: {
    watchAria: "Amazfit Bip Max 実機画面と手首写真を切り替え",
    tablistAria: "Arisu AI モジュール",
    readyPrompt: "待機中 · 実行を押す",
    running: "実行中...",
    runBtn: "実行",
    tapCycle: "タップで切替",
    realPhotoBtn: "実機写真",
  },
};

function formatLocalClock(date: Date): string {
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

export function ArisuInteractivePreview({ locale: propLocale }: { locale?: Locale } = {}) {
  const pathname = usePathname() || "/en";
  const locale: Locale =
    propLocale ?? (pathname.startsWith("/id") ? "id" : pathname.startsWith("/ja") ? "ja" : "en");
  const copy = PREVIEW_COPY[locale];

  const [mode, setMode] = useState<ArisuMode>("lens");
  const [watchFace, setWatchFace] = useState<WatchFaceKey>("awake");
  const [clock, setClock] = useState("14:32");
  const [running, setRunning] = useState(false);
  const [lastTrace, setLastTrace] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const active = MODE_DETAILS[mode];
  const watchFocused = mode === "watch" || watchFace === "mic";
  const showClockOverlay = watchFace === "awake" || watchFace === "sleepy";

  useEffect(() => {
    setClock(formatLocalClock(new Date()));
    const interval = setInterval(() => setClock(formatLocalClock(new Date())), 30_000);
    return () => {
      clearInterval(interval);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleSelectMode = (next: ArisuMode) => {
    setMode(next);
    setWatchFace(MODE_WATCH_MAP[next]);
    setRunning(false);
    setLastTrace(null);
    if (timerRef.current) clearTimeout(timerRef.current);
  };

  const handleCycleWatch = () => {
    const idx = WATCH_FACES.indexOf(watchFace);
    const next = WATCH_FACES[(idx + 1) % WATCH_FACES.length]!;
    setWatchFace(next);
  };

  const handleRun = () => {
    if (running) return;
    setRunning(true);
    setLastTrace(null);
    timerRef.current = setTimeout(() => {
      setRunning(false);
      setLastTrace(MODE_DETAILS[mode].trace[locale]);
    }, 240);
  };

  return (
    <DewGlassStage>
      <div className="flex flex-wrap items-center justify-center gap-5">
        {/* Real Amazfit Bip Max Smartwatch Preview + Real Wrist Photo */}
        <div className="flex flex-col items-center">
          <div className="h-3.5 w-14 rounded-t-md bg-[#0a1413] ring-1 ring-white/5" aria-hidden="true" />
          <div className="relative flex items-center">
            <button
              type="button"
              onClick={handleCycleWatch}
              aria-label={copy.watchAria}
              className={`craft-interactive relative h-[196px] w-[166px] cursor-pointer overflow-hidden rounded-[34px] border-[5px] bg-[#0B1215] shadow-[0_20px_40px_-14px_rgba(0,0,0,0.65)] ${
                watchFocused ? "border-[#F2A3B3]/75" : "border-[#263f3d] hover:border-stage-matcha/70"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={WATCH_URLS[watchFace]}
                alt={`Amazfit Bip Max — ${WATCH_LABELS[watchFace][locale]}`}
                width={512}
                height={600}
                className="h-full w-full object-cover"
              />
              {showClockOverlay ? (
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0b121e]/95 via-[#0b121e]/70 to-transparent px-2 pt-4 pb-2 text-center">
                  <span className="font-mono text-lg font-bold tracking-wider text-[#f4f2f8] font-tabular">
                    {clock}
                  </span>
                </div>
              ) : null}
            </button>
            <div
              aria-hidden="true"
              className="absolute -right-[7px] top-[64px] h-7 w-[6px] rounded-r-sm border border-l-0 border-white/15 bg-[#314a47] shadow-sm"
            />
          </div>
          <div className="h-3.5 w-14 rounded-b-md bg-[#0a1413] ring-1 ring-white/5" aria-hidden="true" />
          <div className="mt-2 flex items-center gap-1.5 font-mono text-[9.5px] text-stage-muted">
            <span className={`rounded-full border px-2 py-0.5 text-[8.5px] font-semibold ${watchFocused ? "border-stage-camellia/50 text-stage-camellia" : "border-stage-hairline text-stage-matcha"}`}>
              {WATCH_LABELS[watchFace][locale]}
            </span>
            <button
              type="button"
              onClick={() => setWatchFace((cur) => (cur === "wrist" ? "awake" : "wrist"))}
              className="craft-interactive cursor-pointer rounded-full border border-stage-hairline bg-stage/70 px-2 py-0.5 text-[8.5px] text-stage-ink hover:border-stage-matcha"
            >
              {watchFace === "wrist" ? copy.tapCycle : copy.realPhotoBtn}
            </button>
          </div>
        </div>

        {/* Interactive Open-Source Desktop MCP & Flow Frame */}
        <div className="w-full max-w-[244px] rounded-2xl border border-stage-hairline bg-stage-subtle p-3.5 text-stage-ink shadow-xl">
          <div className="mb-2.5 flex items-center justify-between">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2 w-2 rounded-full bg-stage-hairline" />
              <span className="h-2 w-2 rounded-full bg-stage-hairline" />
              <span className="h-2 w-2 rounded-full bg-stage-matcha/50" />
            </div>
            <span className="font-mono text-[9.5px] text-stage-muted">arisu-mcp</span>
          </div>

          <div
            role="tablist"
            aria-label={copy.tablistAria}
            className="grid grid-cols-3 gap-1 rounded-lg bg-stage/80 p-1"
          >
            {(["lens", "flow", "watch"] as const).map((key) => {
              const selected = mode === key;
              return (
                <button
                  key={key}
                  id={`arisu-tab-${key}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={`arisu-panel-${key}`}
                  onClick={() => handleSelectMode(key)}
                  className={`craft-interactive min-h-[32px] cursor-pointer rounded-md px-1 py-1 font-mono text-[9.5px] font-semibold ${
                    selected ? "bg-stage-matcha text-[#132322]" : "text-stage-muted hover:text-stage-ink"
                  }`}
                >
                  {MODE_DETAILS[key].tab}
                </button>
              );
            })}
          </div>

          <div
            id={`arisu-panel-${mode}`}
            role="tabpanel"
            aria-labelledby={`arisu-tab-${mode}`}
            className="mt-3 space-y-2 text-xs"
          >
            <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
              <span className="truncate text-stage-matcha">{active.repo}</span>
              <span className={`shrink-0 ${watchFocused ? "text-stage-camellia" : "text-stage-muted"}`}>
                {active.status[locale]}
              </span>
            </div>

            <div className="rounded-lg border border-stage-hairline/70 bg-stage/80 px-3 py-2 font-mono text-[10px] text-stage-ink">
              <p className="truncate text-stage-matcha">$ {active.cmd}</p>
              <p className="mt-1 text-stage-muted">{active.result[locale]}</p>
              <p
                aria-live="polite"
                className={`mt-1.5 border-t border-stage-hairline/60 pt-1.5 transition-opacity duration-200 ${
                  running
                    ? "text-stage-muted opacity-100"
                    : lastTrace
                      ? watchFocused
                        ? "text-stage-camellia opacity-100"
                        : "text-stage-matcha opacity-100"
                      : "opacity-60 text-stage-muted"
                }`}
              >
                {running ? copy.running : (lastTrace ?? copy.readyPrompt)}
              </p>
            </div>

            <button
              type="button"
              onClick={handleRun}
              disabled={running}
              className="craft-interactive inline-flex min-h-[34px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-stage-hairline bg-stage/90 px-3 py-1 font-mono text-[10.5px] font-semibold text-stage-ink hover:border-stage-matcha/60 hover:text-stage-matcha disabled:opacity-70"
            >
              <Play className="h-3 w-3 fill-current" aria-hidden="true" />
              <span>{running ? copy.running : copy.runBtn}</span>
            </button>
          </div>
        </div>
      </div>
    </DewGlassStage>
  );
}

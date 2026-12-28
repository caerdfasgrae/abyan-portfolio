"use client";

import { Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { DewGlassStage } from "./dew-glass-stage";

type ArisuMode = "lens" | "flow" | "watch";

const MODE_DETAILS: Record<
  ArisuMode,
  {
    tab: string;
    repo: string;
    status: string;
    cmd: string;
    result: string;
    trace: string;
    watchLine: string;
  }
> = {
  lens: {
    tab: "Lens v3",
    repo: "arisu-computer-use",
    status: "0 credits · 4ms",
    cmd: "arisu_lens.scrape(url)",
    result: "Win32 UIA · CDP · YT/Docs",
    trace: "ok · 4ms · 12 nodes extracted",
    watchLine: "Desktop MCP Active",
  },
  flow: {
    tab: "Flow v0.2",
    repo: "arisu-flow",
    status: "stdio MCP · OK",
    cmd: "arisu-flow run radar.yaml",
    result: "mcp.call -> Telegram ✓",
    trace: "ok · 240ms · digest queued",
    watchLine: "Digest Sent · 08:00",
  },
  watch: {
    tab: "Watch WIP",
    repo: "Zepp OS R&D",
    status: "BLE Queue · WIP",
    cmd: "ble.transferFile(tts.mp3)",
    result: "Audio & small-screen UX WIP",
    trace: "wip · chunk 1/4 buffered (BLE)",
    watchLine: "BLE Audio & UI R&D",
  },
};

function formatLocalClock(date: Date): string {
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

export function ArisuInteractivePreview() {
  const [mode, setMode] = useState<ArisuMode>("lens");
  const [clock, setClock] = useState("14:32");
  const [running, setRunning] = useState(false);
  const [lastTrace, setLastTrace] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const active = MODE_DETAILS[mode];
  const watchFocused = mode === "watch";

  useEffect(() => {
    setClock(formatLocalClock(new Date()));
    const interval = setInterval(() => {
      setClock(formatLocalClock(new Date()));
    }, 30_000);
    return () => {
      clearInterval(interval);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleSelectMode = (next: ArisuMode) => {
    setMode(next);
    setRunning(false);
    setLastTrace(null);
    if (timerRef.current) clearTimeout(timerRef.current);
  };

  const handleRun = () => {
    if (running) return;
    setRunning(true);
    setLastTrace(null);
    timerRef.current = setTimeout(() => {
      setRunning(false);
      setLastTrace(MODE_DETAILS[mode].trace);
    }, 240);
  };

  return (
    <DewGlassStage>
      <div className="flex flex-wrap items-center justify-center gap-5">
        {/* Amazfit Smartwatch Prototype */}
        <div className="flex flex-col items-center">
          <div className="h-4 w-14 rounded-t-md bg-[#0a1413] ring-1 ring-white/5" />
          <div className="relative flex items-center">
            <div
              className={`flex h-[178px] w-[150px] flex-col justify-between rounded-[32px] border-[5px] bg-[#0B1215] p-3.5 text-[#F4F6F1] shadow-[0_20px_40px_-14px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.08)] transition-colors duration-200 ${
                watchFocused ? "border-[#F2A3B3]/75" : "border-[#263f3d]"
              }`}
            >
              <div className="flex items-center justify-between font-mono text-[10px] text-[#8AD1A2]">
                <span>Arisu</span>
                <span className="font-tabular">{clock}</span>
              </div>
              <div className="space-y-1.5 text-center">
                <span className="inline-block rounded-full border border-[#F2A3B3]/50 bg-[#F2A3B3]/15 px-2 py-0.5 font-mono text-[9px] text-[#F2A3B3]">
                  WIP · Zepp OS
                </span>
                <p className="text-[11px] leading-snug text-[#E5EFEA]">
                  {active.watchLine}
                </p>
              </div>
              <p className="text-center font-mono text-[9px] text-[#8FA8A0]">
                Amazfit Prototype
              </p>
            </div>
            {/* Realistic knurled side crown */}
            <div
              aria-hidden="true"
              className="absolute -right-[7px] top-[58px] h-7 w-[6px] rounded-r-sm border border-l-0 border-white/15 bg-[#314a47] shadow-sm"
            />
          </div>
          <div className="h-4 w-14 rounded-b-md bg-[#0a1413] ring-1 ring-white/5" />
        </div>

        {/* Interactive Open-Source Desktop MCP & Flow Frame */}
        <div className="w-full max-w-[244px] rounded-2xl border border-stage-hairline bg-stage-subtle p-3.5 text-stage-ink shadow-xl">
          {/* Subtle monochromatic window chrome */}
          <div className="mb-2.5 flex items-center justify-between">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2 w-2 rounded-full bg-stage-hairline" />
              <span className="h-2 w-2 rounded-full bg-stage-hairline" />
              <span className="h-2 w-2 rounded-full bg-stage-matcha/50" />
            </div>
            <span className="font-mono text-[9.5px] text-stage-muted">
              arisu-studio
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Arisu AI modules"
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
                    selected
                      ? "bg-stage-matcha text-[#132322]"
                      : "text-stage-muted hover:text-stage-ink"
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
                {active.status}
              </span>
            </div>

            <div className="rounded-lg border border-stage-hairline/70 bg-stage/80 px-3 py-2 font-mono text-[10px] text-stage-ink">
              <p className="truncate text-stage-matcha">$ {active.cmd}</p>
              <p className="mt-1 text-stage-muted">{active.result}</p>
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
                {running ? "Running…" : (lastTrace ?? "Ready · press Run")}
              </p>
            </div>

            <button
              type="button"
              onClick={handleRun}
              disabled={running}
              className="craft-interactive inline-flex min-h-[34px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-stage-hairline bg-stage/90 px-3 py-1 font-mono text-[10.5px] font-semibold text-stage-ink hover:border-stage-matcha/60 hover:text-stage-matcha disabled:opacity-70"
            >
              <Play className="h-3 w-3 fill-current" aria-hidden="true" />
              <span>{running ? "Running..." : "Run"}</span>
            </button>
          </div>
        </div>
      </div>
    </DewGlassStage>
  );
}

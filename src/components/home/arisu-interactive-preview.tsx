"use client";

import { useState } from "react";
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
    watchLine: string;
  }
> = {
  lens: {
    tab: "Lens v3",
    repo: "arisu-computer-use",
    status: "0 credits · 4ms",
    cmd: "arisu_lens.scrape(url)",
    result: "Win32 UIA · CDP · YT/Docs",
    watchLine: "Desktop MCP Active",
  },
  flow: {
    tab: "Flow v0.2",
    repo: "arisu-flow",
    status: "stdio MCP · OK",
    cmd: "arisu-flow run radar.yaml",
    result: "mcp.call -> Telegram ✓",
    watchLine: "Digest Sent · 08:00",
  },
  watch: {
    tab: "Watch WIP",
    repo: "Zepp OS R&D",
    status: "BLE Queue · WIP",
    cmd: "ble.transferFile(tts.mp3)",
    result: "Audio & small-screen UX WIP",
    watchLine: "BLE Audio & UI R&D",
  },
};

export function ArisuInteractivePreview() {
  const [mode, setMode] = useState<ArisuMode>("lens");
  const active = MODE_DETAILS[mode];
  const watchFocused = mode === "watch";

  return (
    <DewGlassStage>
      <div className="flex flex-wrap items-center justify-center gap-5">
        {/* Amazfit Smartwatch Prototype */}
        <div className="flex flex-col items-center">
          <div className="h-4 w-14 rounded-t-md bg-[#0a1413]" />
          <div
            className={`flex h-[176px] w-[150px] flex-col justify-between rounded-[32px] border-[5px] bg-[#0B1215] p-3.5 text-[#F4F6F1] shadow-2xl transition-colors duration-200 ${
              watchFocused ? "border-[#F2A3B3]/75" : "border-[#263f3d]"
            }`}
          >
            <div className="flex items-center justify-between font-mono text-[10px] text-[#8AD1A2]">
              <span>Arisu</span>
              <span className="font-tabular">14:32</span>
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
          <div className="h-4 w-14 rounded-b-md bg-[#0a1413]" />
        </div>

        {/* Interactive Open-Source Desktop MCP & Flow Frame */}
        <div className="w-[228px] rounded-2xl border border-stage-hairline bg-stage-subtle p-3.5 text-stage-ink shadow-xl">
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
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setMode(key)}
                  className={`craft-interactive cursor-pointer rounded-md px-1.5 py-1.5 font-mono text-[10px] font-semibold ${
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

          <div className="mt-3 space-y-2 text-xs">
            <div className="flex items-center justify-between font-mono text-[10px]">
              <span className="text-stage-matcha">{active.repo}</span>
              <span className={watchFocused ? "text-stage-camellia" : "text-stage-muted"}>
                {active.status}
              </span>
            </div>
            <div className="rounded-lg bg-stage/75 px-3 py-2 font-mono text-[10.5px] text-stage-ink">
              <p className="truncate text-stage-matcha">$ {active.cmd}</p>
              <p className="mt-1 text-stage-muted">{active.result}</p>
            </div>
          </div>
        </div>
      </div>
    </DewGlassStage>
  );
}

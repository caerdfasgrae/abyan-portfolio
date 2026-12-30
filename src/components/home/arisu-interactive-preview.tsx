"use client";

import {
  CheckCircle2,
  Globe,
  MousePointerClick,
  Play,
  Send,
  ShieldCheck,
  Terminal,
  Workflow,
} from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/i18n";
import { DewGlassStage } from "./dew-glass-stage";

type ToolTab = "cua" | "flow";
type CuaPreset = "reader" | "uia";

const FLOW_STEPS_COUNT = 3;

const COPY: Record<
  Locale,
  {
    tablistAria: string;
    cuaTab: string;
    cuaSub: string;
    flowTab: string;
    flowSub: string;
    cuaDesc: string;
    flowDesc: string;
    presetReader: string;
    presetUia: string;
    inputLabel: string;
    engineLabel: string;
    outputLabel: string;
    safetyPill: string;
    engineReader: string;
    engineUia: string;
    inputReader: string;
    inputUia: string;
    readyReader: string;
    readyUia: string;
    runningCua: string;
    doneReader: string;
    doneUia: string;
    runCuaBtn: string;
    yamlLabel: string;
    flowSteps: readonly [
      { title: string; sub: string },
      { title: string; sub: string },
      { title: string; sub: string },
    ];
    flowReady: string;
    flowRunning: string;
    flowDone: string;
    runFlowBtn: string;
  }
> = {
  en: {
    tablistAria: "Arisu Automation tools",
    cuaTab: "arisu-computer-use",
    cuaSub: "Win32 · Reader",
    flowTab: "arisu-flow",
    flowSub: "YAML · Studio",
    cuaDesc: "Connects MCP agents to Windows UI controls, Chrome CDP, and a zero-credit web/YouTube reader.",
    flowDesc: "Chains repeatable .flow.yaml steps across stdio MCP servers and sends Telegram or email summaries.",
    presetReader: "Read Web / YouTube",
    presetUia: "Click Windows UI",
    inputLabel: "01 INPUT",
    engineLabel: "02 ENGINE",
    outputLabel: "03 OUTPUT",
    safetyPill: "Auto-pause on mouse move · Esc×2 <150ms",
    engineReader: "FastMCP · Arisu Lens v3 · 0 API credits",
    engineUia: "FastMCP · Win32 UIA / Chrome CDP · 0 API credits",
    inputReader: "https://docs.python.org/3/tutorial/",
    inputUia: 'Window: ReportApp -> Button "Export Excel"',
    readyReader: "Ready · click Run Preview to test the flow.",
    readyUia: "Ready · click Run Preview to inspect UIA action.",
    runningCua: "Running locally with safety guard armed...",
    doneReader: "✓ Clean Markdown extracted locally (1,420 words · 0 credits)",
    doneUia: "✓ Control focused & clicked via UIA · safety guard armed",
    runCuaBtn: "Run Preview",
    yamlLabel: "daily-radar.flow.yaml",
    flowSteps: [
      { title: "01 Trigger", sub: "Cron / CLI" },
      { title: "02 mcp.call", sub: "lens.scrape" },
      { title: "03 Notify", sub: "Telegram" },
    ],
    flowReady: "Ready · run to step through all 3 YAML stages.",
    flowRunning: "Executing workflow steps sequentially...",
    flowDone: "✓ Pipeline completed · Digest sent to Telegram",
    runFlowBtn: "Run Flow Demo",
  },
  id: {
    tablistAria: "Tools Arisu Automation",
    cuaTab: "arisu-computer-use",
    cuaSub: "Win32 · Pembaca",
    flowTab: "arisu-flow",
    flowSub: "YAML · Studio",
    cuaDesc: "Menghubungkan agen MCP ke kontrol tombol Windows, Chrome CDP, dan pembaca web/YouTube gratis.",
    flowDesc: "Merangkai langkah .flow.yaml lintas server MCP stdio lalu mengirim ringkasan ke Telegram atau email.",
    presetReader: "Baca Web / YouTube",
    presetUia: "Klik UI Windows",
    inputLabel: "01 INPUT",
    engineLabel: "02 PROSES",
    outputLabel: "03 OUTPUT",
    safetyPill: "Jeda otomatis saat mouse gerak · Esc×2 <150ms",
    engineReader: "FastMCP · Arisu Lens v3 · 0 kredit API",
    engineUia: "FastMCP · Win32 UIA / Chrome CDP · 0 kredit API",
    inputReader: "https://docs.python.org/3/tutorial/",
    inputUia: 'Window: ReportApp -> Button "Export Excel"',
    readyReader: "Siap · tekan Jalankan Preview untuk melihat alurnya.",
    readyUia: "Siap · tekan Jalankan Preview untuk simulasi klik UIA.",
    runningCua: "Berjalan lokal dengan pengaman aktif...",
    doneReader: "✓ Markdown bersih terekstrak lokal (1.420 kata · 0 kredit)",
    doneUia: "✓ Tombol difokuskan & diklik via UIA · pengaman siap",
    runCuaBtn: "Jalankan Preview",
    yamlLabel: "daily-radar.flow.yaml",
    flowSteps: [
      { title: "01 Pemicu", sub: "Cron / CLI" },
      { title: "02 mcp.call", sub: "lens.scrape" },
      { title: "03 Kirim", sub: "Telegram" },
    ],
    flowReady: "Siap · jalankan untuk melihat 3 tahap YAML menyala berurutan.",
    flowRunning: "Menjalankan langkah workflow satu per satu...",
    flowDone: "✓ Pipeline selesai · Ringkasan terkirim ke Telegram",
    runFlowBtn: "Jalankan Demo Flow",
  },
  ja: {
    tablistAria: "Arisu Automation ツール",
    cuaTab: "arisu-computer-use",
    cuaSub: "Win32 · 抽出",
    flowTab: "arisu-flow",
    flowSub: "YAML · Studio",
    cuaDesc: "MCPクライアントからWindows UI操作・Chrome CDP・課金ゼロのWeb/YouTube抽出を呼び出せます。",
    flowDesc: ".flow.yamlでstdio MCPツールを連結し、TelegramやHTMLメールへ結果を配信できます。",
    presetReader: "Web / YouTube 抽出",
    presetUia: "Windows UI 操作",
    inputLabel: "01 入力",
    engineLabel: "02 処理",
    outputLabel: "03 出力",
    safetyPill: "マウス操作で自動停止 · Esc×2 <150ms",
    engineReader: "FastMCP · Arisu Lens v3 · API課金ゼロ",
    engineUia: "FastMCP · Win32 UIA / Chrome CDP · API課金ゼロ",
    inputReader: "https://docs.python.org/3/tutorial/",
    inputUia: 'Window: ReportApp -> Button "Export Excel"',
    readyReader: "待機中 · プレビュー実行で抽出の流れを確認できます。",
    readyUia: "待機中 · プレビュー実行でUIA操作の流れを確認できます。",
    runningCua: "安全ガード有効でローカル実行中...",
    doneReader: "✓ ローカルでMarkdown抽出完了（1,420語 · 課金ゼロ）",
    doneUia: "✓ UIAで対象ボタンを操作完了 · 安全ガード待機中",
    runCuaBtn: "プレビュー実行",
    yamlLabel: "daily-radar.flow.yaml",
    flowSteps: [
      { title: "01 起動", sub: "定期 / CLI" },
      { title: "02 mcp.call", sub: "lens.scrape" },
      { title: "03 通知", sub: "Telegram" },
    ],
    flowReady: "待機中 · 実行すると3段階のYAML処理が順に光ります。",
    flowRunning: "ワークフローを順番に実行中...",
    flowDone: "✓ パイプライン完了 · Telegramへサマリー送信済み",
    runFlowBtn: "フローデモ実行",
  },
};

export function ArisuInteractivePreview({ locale: propLocale }: { locale?: Locale } = {}) {
  const pathname = usePathname() || "/en";
  const locale: Locale =
    propLocale ?? (pathname.startsWith("/id") ? "id" : pathname.startsWith("/ja") ? "ja" : "en");
  const copy = COPY[locale];

  const [tab, setTab] = useState<ToolTab>("cua");
  const [preset, setPreset] = useState<CuaPreset>("reader");
  const [cuaRunning, setCuaRunning] = useState(false);
  const [cuaDone, setCuaDone] = useState(false);
  const [flowStep, setFlowStep] = useState<number>(-1);
  const [flowDone, setFlowDone] = useState(false);

  const timersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);

  const clearTimers = () => {
    for (const t of timersRef.current) clearTimeout(t);
    timersRef.current = [];
  };

  useEffect(() => clearTimers, []);

  const handleTabChange = (next: ToolTab) => {
    clearTimers();
    setTab(next);
    setCuaRunning(false);
    setCuaDone(false);
    setFlowStep(-1);
    setFlowDone(false);
  };

  const handlePresetChange = (next: CuaPreset) => {
    clearTimers();
    setPreset(next);
    setCuaRunning(false);
    setCuaDone(false);
  };

  const handleRunCua = () => {
    if (cuaRunning) return;
    clearTimers();
    setCuaRunning(true);
    setCuaDone(false);
    const id = setTimeout(() => {
      setCuaRunning(false);
      setCuaDone(true);
    }, 280);
    timersRef.current.push(id);
  };

  const handleRunFlow = () => {
    if (flowStep >= 0 && !flowDone) return;
    clearTimers();
    setFlowDone(false);
    setFlowStep(0);
    const t1 = setTimeout(() => setFlowStep(1), 220);
    const t2 = setTimeout(() => setFlowStep(2), 440);
    const t3 = setTimeout(() => {
      setFlowStep(FLOW_STEPS_COUNT - 1);
      setFlowDone(true);
    }, 660);
    timersRef.current.push(t1, t2, t3);
  };

  const isFlowRunning = flowStep >= 0 && !flowDone;

  return (
    <DewGlassStage>
      <div className="w-full space-y-4">
        {/* Clean 2-tool desktop switcher */}
        <div
          role="tablist"
          aria-label={copy.tablistAria}
          className="grid grid-cols-1 gap-2 rounded-2xl border border-stage-hairline bg-stage/75 p-1.5 sm:grid-cols-2"
        >
          <button
            id="arisu-tool-tab-cua"
            type="button"
            role="tab"
            aria-selected={tab === "cua"}
            aria-controls="arisu-tool-panel-cua"
            onClick={() => handleTabChange("cua")}
            className={`craft-interactive flex min-h-[48px] cursor-pointer items-center gap-2.5 rounded-xl px-3.5 py-2 text-left ${
              tab === "cua"
                ? "bg-stage-matcha text-[#132322] shadow-xs"
                : "text-stage-ink hover:bg-stage-subtle/80"
            }`}
          >
            <Terminal className="h-4 w-4 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <p className="truncate font-mono text-[10px] font-bold leading-tight sm:text-[10.5px]">{copy.cuaTab}</p>
              <p
                className={`truncate font-mono text-[9.5px] leading-tight ${
                  tab === "cua" ? "text-[#132322]/80" : "text-stage-muted"
                }`}
              >
                {copy.cuaSub}
              </p>
            </div>
          </button>

          <button
            id="arisu-tool-tab-flow"
            type="button"
            role="tab"
            aria-selected={tab === "flow"}
            aria-controls="arisu-tool-panel-flow"
            onClick={() => handleTabChange("flow")}
            className={`craft-interactive flex min-h-[48px] cursor-pointer items-center gap-2.5 rounded-xl px-3.5 py-2 text-left ${
              tab === "flow"
                ? "bg-stage-matcha text-[#132322] shadow-xs"
                : "text-stage-ink hover:bg-stage-subtle/80"
            }`}
          >
            <Workflow className="h-4 w-4 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <p className="truncate font-mono text-[10px] font-bold leading-tight sm:text-[10.5px]">{copy.flowTab}</p>
              <p
                className={`truncate font-mono text-[9.5px] leading-tight ${
                  tab === "flow" ? "text-[#132322]/80" : "text-stage-muted"
                }`}
              >
                {copy.flowSub}
              </p>
            </div>
          </button>
        </div>

        {/* Tab 1: arisu-computer-use */}
        {tab === "cua" ? (
          <div
            id="arisu-tool-panel-cua"
            role="tabpanel"
            aria-labelledby="arisu-tool-tab-cua"
            className="space-y-3 rounded-2xl border border-stage-hairline bg-stage-subtle p-4 text-stage-ink shadow-xl sm:p-5"
          >
            <p className="text-xs leading-relaxed text-stage-muted">{copy.cuaDesc}</p>

            {/* Task Preset Toggle */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={preset === "reader"}
                onClick={() => handlePresetChange("reader")}
                className={`craft-interactive inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border px-3 font-mono text-[10.5px] font-semibold ${
                  preset === "reader"
                    ? "border-stage-matcha bg-stage-matcha/15 text-stage-matcha"
                    : "border-stage-hairline bg-stage/70 text-stage-muted hover:text-stage-ink"
                }`}
              >
                <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{copy.presetReader}</span>
              </button>
              <button
                type="button"
                aria-pressed={preset === "uia"}
                onClick={() => handlePresetChange("uia")}
                className={`craft-interactive inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border px-3 font-mono text-[10.5px] font-semibold ${
                  preset === "uia"
                    ? "border-stage-matcha bg-stage-matcha/15 text-stage-matcha"
                    : "border-stage-hairline bg-stage/70 text-stage-muted hover:text-stage-ink"
                }`}
              >
                <MousePointerClick className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{copy.presetUia}</span>
              </button>
            </div>

            {/* Structured 3-Row Input -> Engine -> Output Panel */}
            <div className="divide-y divide-stage-hairline/75 overflow-hidden rounded-xl border border-stage-hairline/80 bg-stage/85">
              <div className="space-y-1 px-3.5 py-2.5">
                <p className="font-mono text-[9.5px] font-semibold tracking-[0.1em] text-stage-muted">
                  {copy.inputLabel}
                </p>
                <p className="break-words font-mono text-[10.5px] text-stage-ink">
                  {preset === "reader" ? copy.inputReader : copy.inputUia}
                </p>
              </div>

              <div className="space-y-1.5 px-3.5 py-2.5">
                <p className="font-mono text-[9.5px] font-semibold tracking-[0.1em] text-stage-muted">
                  {copy.engineLabel}
                </p>
                <p className="font-mono text-[11px] font-medium text-stage-matcha">
                  {preset === "reader" ? copy.engineReader : copy.engineUia}
                </p>
                <p className="inline-flex items-center gap-1.5 rounded-full border border-stage-matcha/30 bg-stage-matcha/10 px-2.5 py-0.5 font-mono text-[9.5px] text-stage-ink/90">
                  <ShieldCheck className="h-3 w-3 shrink-0 text-stage-matcha" aria-hidden="true" />
                  <span>{copy.safetyPill}</span>
                </p>
              </div>

              <div className="space-y-1 px-3.5 py-2.5">
                <p className="font-mono text-[9.5px] font-semibold tracking-[0.1em] text-stage-muted">
                  {copy.outputLabel}
                </p>
                <p
                  aria-live="polite"
                  className={`font-mono text-[11px] leading-snug ${
                    cuaDone ? "font-semibold text-stage-matcha" : "text-stage-muted"
                  }`}
                >
                  {cuaRunning
                    ? copy.runningCua
                    : cuaDone
                      ? preset === "reader"
                        ? copy.doneReader
                        : copy.doneUia
                      : preset === "reader"
                        ? copy.readyReader
                        : copy.readyUia}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleRunCua}
              disabled={cuaRunning}
              className="craft-interactive inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-stage-matcha px-4 font-mono text-xs font-semibold text-[#132322] hover:opacity-90 disabled:opacity-75"
            >
              <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              <span>{cuaRunning ? copy.runningCua : copy.runCuaBtn}</span>
            </button>
          </div>
        ) : (
          /* Tab 2: arisu-flow */
          <div
            id="arisu-tool-panel-flow"
            role="tabpanel"
            aria-labelledby="arisu-tool-tab-flow"
            className="space-y-3 rounded-2xl border border-stage-hairline bg-stage-subtle p-4 text-stage-ink shadow-xl sm:p-5"
          >
            <p className="text-xs leading-relaxed text-stage-muted">{copy.flowDesc}</p>

            {/* Compact 3-line readable YAML */}
            <div className="rounded-xl border border-stage-hairline/80 bg-[#081110] px-3.5 py-2.5">
              <p className="mb-1.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-stage-muted">
                {copy.yamlLabel}
              </p>
              <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed text-[#d9ebe0]">
                <code>
                  <span className="text-stage-matcha">name:</span> daily-radar{"\n"}
                  <span className="text-stage-matcha">uses:</span> arisu_lens.scrape{"\n"}
                  <span className="text-stage-matcha">notify:</span> telegram
                </code>
              </pre>
            </div>

            {/* Interactive 3-step pipeline cards */}
            <div className="grid grid-cols-3 gap-2">
              {copy.flowSteps.map((step, idx) => {
                const active = flowStep === idx && !flowDone;
                const completed = flowDone || (flowStep > idx && flowStep >= 0);
                return (
                  <div
                    key={step.title}
                    className={`rounded-xl border px-2.5 py-2.5 transition-colors duration-200 ${
                      completed
                        ? "border-stage-matcha/70 bg-stage-matcha/15"
                        : active
                          ? "border-stage-camellia/75 bg-stage-camellia/15"
                          : "border-stage-hairline/75 bg-stage/75"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={`font-mono text-[9.5px] font-bold leading-tight ${
                          completed
                            ? "text-stage-matcha"
                            : active
                              ? "text-stage-camellia"
                              : "text-stage-ink"
                        }`}
                      >
                        {step.title}
                      </span>
                      {completed ? (
                        <CheckCircle2 className="h-3 w-3 shrink-0 text-stage-matcha" aria-hidden="true" />
                      ) : idx === 2 ? (
                        <Send className="h-3 w-3 shrink-0 text-stage-muted" aria-hidden="true" />
                      ) : null}
                    </div>
                    <p className="mt-1 truncate font-mono text-[9px] text-stage-muted">
                      {step.sub}
                    </p>
                  </div>
                );
              })}
            </div>

            <p
              aria-live="polite"
              className={`rounded-xl border border-stage-hairline/70 bg-stage/80 px-3.5 py-2 font-mono text-[11px] ${
                flowDone ? "font-semibold text-stage-matcha" : "text-stage-muted"
              }`}
            >
              {flowDone ? copy.flowDone : isFlowRunning ? copy.flowRunning : copy.flowReady}
            </p>

            <button
              type="button"
              onClick={handleRunFlow}
              disabled={isFlowRunning}
              className="craft-interactive inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-stage-matcha px-4 font-mono text-xs font-semibold text-[#132322] hover:opacity-90 disabled:opacity-75"
            >
              <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              <span>{isFlowRunning ? copy.flowRunning : copy.runFlowBtn}</span>
            </button>
          </div>
        )}
      </div>
    </DewGlassStage>
  );
}

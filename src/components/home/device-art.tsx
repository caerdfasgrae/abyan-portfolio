import type { Locale } from "@/i18n";
import { DewGlassStage } from "./dew-glass-stage";

const CELENGAN_COPY: Record<
  Locale,
  { badge: string; wallet: string; scan: string; goal: string }
> = {
  en: {
    badge: "Shared",
    wallet: "Shared Balance",
    scan: "Receipt OCR",
    goal: "Dream Savings",
  },
  id: {
    badge: "Berdua",
    wallet: "Kas Bersama",
    scan: "Pindai Struk",
    goal: "Celengan Impian",
  },
  ja: {
    badge: "共有",
    wallet: "共有残高",
    scan: "レシート読取",
    goal: "共同貯金目標",
  },
};

export function CelenganDevicePreview({ locale = "en" }: { locale?: Locale }) {
  const copy = CELENGAN_COPY[locale];
  return (
    <DewGlassStage className="mx-auto max-w-[290px]">
      <div className="mx-auto w-[216px] rounded-[30px] border-[5px] border-[#0a1413] bg-[#FFFDF8] p-4 text-[#1C1917] shadow-2xl">
        <div className="mx-auto mb-3 h-1 w-11 rounded-full bg-[#D6D3CD]" />
        <div className="flex items-center justify-between text-xs font-semibold">
          <span>CelenganKita</span>
          <span className="rounded-full bg-[#FFEAD5] px-2 py-0.5 text-[10px] font-medium text-[#9A3412]">
            {copy.badge}
          </span>
        </div>
        <div className="mt-3 rounded-2xl bg-[#132322] p-3.5 text-[#F4F6F1]">
          <p className="text-[10px] text-[#B7C9C3]">{copy.wallet}</p>
          <p className="mt-0.5 font-mono text-base font-bold font-tabular">Rp 6.450.000</p>
          <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/15">
            <div className="h-full w-3/4 rounded-full bg-[#FFA259]" />
          </div>
        </div>
        <div className="mt-3 space-y-2 text-[11px]">
          <div className="flex items-center justify-between rounded-xl bg-[#F5F2EB] px-3 py-2">
            <span className="font-medium">{copy.scan}</span>
            <span className="font-mono text-[#9A3412] font-tabular">-48rb</span>
          </div>
          <div className="flex items-center justify-between rounded-xl bg-[#F5F2EB] px-3 py-2">
            <span className="font-medium">{copy.goal}</span>
            <span className="font-mono text-[#27543A] font-tabular">+500rb</span>
          </div>
        </div>
      </div>
    </DewGlassStage>
  );
}

export function ArisuDevicePreview({ wipLabel }: { wipLabel: string }) {
  return (
    <DewGlassStage>
      <div className="flex flex-wrap items-center justify-center gap-5">
        {/* Amazfit Smartwatch Prototype */}
        <div className="flex flex-col items-center">
          <div className="h-4 w-14 rounded-t-md bg-[#0a1413]" />
          <div className="flex h-[176px] w-[150px] flex-col justify-between rounded-[32px] border-[5px] border-[#263f3d] bg-[#0B1215] p-3.5 text-[#F4F6F1] shadow-2xl">
            <div className="flex items-center justify-between font-mono text-[10px] text-[#8AD1A2]">
              <span>Arisu</span>
              <span>14:32</span>
            </div>
            <div className="space-y-1.5 text-center">
              <span className="inline-block rounded-full border border-[#F2A3B3]/50 bg-[#F2A3B3]/15 px-2 py-0.5 font-mono text-[9px] text-[#F2A3B3]">
                WIP · Zepp OS
              </span>
              <p className="text-[11px] leading-snug text-[#E5EFEA]">
                BLE Audio &amp; Watch UI R&amp;D
              </p>
            </div>
            <p className="text-center font-mono text-[9px] text-[#8FA8A0]">
              Amazfit Prototype
            </p>
          </div>
          <div className="h-4 w-14 rounded-b-md bg-[#0a1413]" />
          <span className="mt-2 font-mono text-[11px] text-stage-camellia">{wipLabel}</span>
        </div>

        {/* Open-Source Desktop MCP & Flow Frame */}
        <div className="w-[208px] rounded-2xl border border-stage-hairline bg-stage-subtle p-4 text-stage-ink shadow-xl">
          <div className="flex items-center justify-between border-b border-stage-hairline pb-2 font-mono text-[11px] text-stage-matcha">
            <span>Arisu Suite</span>
            <span>OSS</span>
          </div>
          <div className="mt-3 space-y-2 text-xs">
            <div className="rounded-lg bg-stage/70 px-3 py-2">
              <p className="font-mono text-[10px] text-stage-muted">arisu-computer-use</p>
              <p className="mt-0.5 font-medium text-stage-ink">Win32 UIA · CDP · Lens v3</p>
            </div>
            <div className="rounded-lg bg-stage/70 px-3 py-2">
              <p className="font-mono text-[10px] text-stage-muted">arisu-flow v0.2</p>
              <p className="mt-0.5 font-medium text-stage-ink">YAML + MCP · Web Studio</p>
            </div>
          </div>
        </div>
      </div>
    </DewGlassStage>
  );
}

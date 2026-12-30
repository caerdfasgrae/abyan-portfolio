"use client";

import { CheckCircle2, Layers, MoveHorizontal, Smartphone } from "lucide-react";
import { useState } from "react";
import type { Locale } from "@/i18n";

type ApplianceId = "tv" | "ac" | "fridge";

interface ApplianceSpec {
  id: ApplianceId;
  label: Record<Locale, string>;
  planeRule: Record<Locale, string>;
  detail: Record<Locale, string>;
  controls: Record<Locale, string>;
  allowVertical: boolean;
}

const APPLIANCES: readonly ApplianceSpec[] = [
  {
    id: "tv",
    label: { en: "TV", id: "TV", ja: "TV" },
    planeRule: {
      en: "Horizontal & Vertical planes",
      id: "Bidang datar & dinding",
      ja: "水平面・垂直面に対応",
    },
    detail: {
      en: "Snaps cleanly onto a table or living-room wall so promoters can show real screen size.",
      id: "Bisa diletakkan di atas meja atau ditempel di dinding supaya ukuran layar terlihat nyata.",
      ja: "テーブルや壁に配置でき、実際のテレビサイズ感をその場で伝えられます。",
    },
    controls: {
      en: "Rotate · Pinch scale · Spec card",
      id: "Putar · Cubit skala · Kartu spek",
      ja: "回転・ピンチ拡縮・仕様表示",
    },
    allowVertical: true,
  },
  {
    id: "ac",
    label: { en: "AC", id: "AC", ja: "AC" },
    planeRule: {
      en: "Horizontal & Vertical planes",
      id: "Bidang datar & dinding",
      ja: "水平面・垂直面に対応",
    },
    detail: {
      en: "Designed for wall-height preview and quick demos of unit shape and key cooling specs.",
      id: "Cocok untuk simulasi pasang di dinding sekaligus menjelaskan bentuk unit dan fitur pendingin.",
      ja: "壁面への設置イメージと製品形状・基本仕様を分かりやすく紹介できます。",
    },
    controls: {
      en: "Rotate · Scale · Spec card",
      id: "Putar · Ubah skala · Kartu spek",
      ja: "回転・拡縮・仕様表示",
    },
    allowVertical: true,
  },
  {
    id: "fridge",
    label: { en: "Fridge", id: "Kulkas", ja: "冷蔵庫" },
    planeRule: {
      en: "Horizontal floor / table only",
      id: "Khusus bidang datar (lantai/meja)",
      ja: "水平面のみ（床・テーブル限定）",
    },
    detail: {
      en: "Locked to horizontal planes so a heavy appliance never accidentally spawns sideways on a wall.",
      id: "Dikunci hanya di bidang horizontal supaya kulkas tidak pernah melayang miring di dinding.",
      ja: "冷蔵庫が壁に誤って貼られないよう、床やテーブルの水平面のみに配置を制限しています。",
    },
    controls: {
      en: "Horizontal lock · Rotate · Specs",
      id: "Kunci datar · Putar · Kartu spek",
      ja: "水平固定・回転・仕様表示",
    },
    allowVertical: false,
  },
];

const COPY: Record<
  Locale,
  { groupAria: string; ruleLabel: string; controlLabel: string; note: string }
> = {
  en: {
    groupAria: "Changhong AR appliance rules",
    ruleLabel: "ARCore surface rule",
    controlLabel: "Controls",
    note: "Real screenshot + placement rules from my Unity / ARCore build",
  },
  id: {
    groupAria: "Aturan bidang AR Changhong",
    ruleLabel: "Aturan bidang ARCore",
    controlLabel: "Kontrol",
    note: "Screenshot asli + aturan posisi dari build Unity / ARCore",
  },
  ja: {
    groupAria: "Changhong AR 製品配置ルール",
    ruleLabel: "ARCore 平面ルール",
    controlLabel: "操作",
    note: "Unity / ARCore 実機スクショと配置ルール",
  },
};

export function ChanghongArShowcase({
  locale,
  imageSrc,
  imageAlt,
}: {
  locale: Locale;
  imageSrc: string;
  imageAlt: string;
}) {
  const [selectedId, setSelectedId] = useState<ApplianceId>("tv");
  const active = APPLIANCES.find((a) => a.id === selectedId) ?? APPLIANCES[0]!;
  const copy = COPY[locale];

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-stage-hairline/90 bg-[#0d1918] p-3.5 sm:flex-row sm:items-center">
      {/* Real Screenshot Phone Frame */}
      <div className="mx-auto shrink-0 rounded-2xl bg-[#070e0d] p-2 shadow-inner sm:mx-0">
        <div className="relative w-[108px] overflow-hidden rounded-[20px] border-[3px] border-[#263c3a] bg-[#070e0d] p-0.5 shadow-lg">
          <div
            aria-hidden="true"
            className="absolute top-1.5 left-1/2 z-10 h-1.5 w-7 -translate-x-1/2 rounded-full bg-[#070e0d]/95 ring-1 ring-white/10"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageSrc}
            alt={imageAlt}
            width={374}
            height={846}
            loading="lazy"
            className="h-[196px] w-full rounded-[15px] object-cover object-center"
          />
        </div>
      </div>

      {/* Interactive 3-Appliance Placement Rule Inspector */}
      <div className="min-w-0 flex-1 space-y-3">
        <p className="inline-flex items-center gap-1.5 font-mono text-[10px] text-stage-matcha">
          <Smartphone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{copy.note}</span>
        </p>

        <div
          role="tablist"
          aria-label={copy.groupAria}
          className="grid grid-cols-3 gap-1.5"
        >
          {APPLIANCES.map((item) => {
            const activeTab = item.id === selectedId;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={activeTab}
                onClick={() => setSelectedId(item.id)}
                className={`craft-interactive min-h-[44px] cursor-pointer rounded-lg border px-2 font-mono text-[11px] font-semibold ${
                  activeTab
                    ? "border-stage-matcha bg-stage-matcha text-[#132322]"
                    : "border-stage-hairline bg-stage-subtle/60 text-stage-muted hover:border-stage-matcha/50 hover:text-stage-ink"
                }`}
              >
                {item.label[locale]}
              </button>
            );
          })}
        </div>

        <div className="rounded-lg border border-stage-hairline/80 bg-stage-subtle/50 p-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-stage-muted">
              {copy.ruleLabel}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-stage-matcha/40 bg-stage/70 px-2 py-0.5 font-mono text-[10px] font-medium text-stage-matcha">
              {active.allowVertical ? (
                <Layers className="h-3 w-3 shrink-0" aria-hidden="true" />
              ) : (
                <MoveHorizontal className="h-3 w-3 shrink-0" aria-hidden="true" />
              )}
              <span>{active.planeRule[locale]}</span>
            </span>
          </div>

          <p className="mt-2 leading-relaxed text-stage-ink/90">{active.detail[locale]}</p>

          <p className="mt-2 flex items-center gap-1.5 border-t border-stage-hairline/60 pt-2 font-mono text-[10px] text-stage-muted">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-stage-matcha" aria-hidden="true" />
            <span>
              {copy.controlLabel}: {active.controls[locale]}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

"use client";

import { CheckCircle2, Layers, MoveHorizontal, Smartphone, X, ZoomIn } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { withDeskAssetVersion } from "@/components/desk/desk-asset-version";
import { useDialogFocusTrap } from "@/hooks/use-dialog-focus-trap";
import type { Locale } from "@/i18n";

type ApplianceId = "tv" | "ac" | "fridge";

interface ApplianceSpec {
  id: ApplianceId;
  imgSrc: string;
  width: number;
  height: number;
  label: Record<Locale, string>;
  shotCaption: Record<Locale, string>;
  shotAlt: Record<Locale, string>;
  planeRule: Record<Locale, string>;
  detail: Record<Locale, string>;
  controls: Record<Locale, string>;
  allowVertical: boolean;
}

const APPLIANCES: readonly ApplianceSpec[] = [
  {
    id: "tv",
    imgSrc: withDeskAssetVersion("/archive/changhong-ar-tv.webp"),
    width: 748,
    height: 1692,
    label: { en: "TV", id: "TV", ja: "TV" },
    shotCaption: {
      en: "3D TV model placed on table",
      id: "Model 3D TV di atas meja",
      ja: "テーブル上に配置した3Dテレビ",
    },
    shotAlt: {
      en: "Changhong AR Virtual Showcase displaying a 3D television model on a table with TV, AC, and Fridge selectors",
      id: "Screenshot Changhong AR menampilkan model 3D TV di atas meja dengan tombol pilihan TV, AC, dan Kulkas",
      ja: "テーブル上に3Dテレビを表示するChanghong AR画面",
    },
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
    imgSrc: withDeskAssetVersion("/archive/changhong-ar-ac.webp"),
    width: 790,
    height: 1782,
    label: { en: "AC", id: "AC", ja: "AC" },
    shotCaption: {
      en: "AC Guardian Series + AR spec card",
      id: "AC Guardian Series + kartu spek AR",
      ja: "AC Guardian Series・AR仕様カード",
    },
    shotAlt: {
      en: "Changhong AR Virtual Showcase displaying a 3D air conditioner unit alongside its floating Product Information Card",
      id: "Screenshot Changhong AR menampilkan unit 3D AC beserta kartu informasi produk melayang di sampingnya",
      ja: "3Dエアコンと製品情報カードを表示するChanghong AR画面",
    },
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
    imgSrc: withDeskAssetVersion("/archive/changhong-ar-fridge.webp"),
    width: 846,
    height: 1908,
    label: { en: "Fridge", id: "Kulkas", ja: "冷蔵庫" },
    shotCaption: {
      en: "Multi-Door Fridge + AR spec card",
      id: "Kulkas Multi Door + kartu spek AR",
      ja: "マルチドア冷蔵庫・AR仕様カード",
    },
    shotAlt: {
      en: "Changhong AR Virtual Showcase displaying a 3D multi-door refrigerator alongside its floating Product Information Card",
      id: "Screenshot Changhong AR menampilkan model 3D kulkas multi door beserta kartu informasi produk melayang",
      ja: "3Dマルチドア冷蔵庫と製品情報カードを表示するChanghong AR画面",
    },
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
  {
    groupAria: string;
    ruleLabel: string;
    controlLabel: string;
    note: string;
    zoomAria: string;
    modalTitle: string;
    closeAria: string;
    hint: string;
  }
> = {
  en: {
    groupAria: "Changhong AR appliance screenshots and rules",
    ruleLabel: "ARCore surface rule",
    controlLabel: "Controls",
    note: "Real TV, AC & Fridge screenshots from my Unity / ARCore build",
    zoomAria: "Open HD AR screenshot",
    modalTitle: "Changhong AR Virtual Showcase",
    closeAria: "Close AR screenshot preview",
    hint: "Switch TV / AC / Fridge above · Esc to close",
  },
  id: {
    groupAria: "Screenshot dan aturan bidang AR Changhong",
    ruleLabel: "Aturan bidang ARCore",
    controlLabel: "Kontrol",
    note: "Screenshot asli TV, AC & Kulkas dari build Unity / ARCore",
    zoomAria: "Perbesar screenshot AR HD",
    modalTitle: "Changhong AR Virtual Showcase",
    closeAria: "Tutup pratinjau screenshot AR",
    hint: "Ganti TV / AC / Kulkas di atas · Esc untuk tutup",
  },
  ja: {
    groupAria: "Changhong AR 製品画面と配置ルール",
    ruleLabel: "ARCore 平面ルール",
    controlLabel: "操作",
    note: "Unity / ARCore 実機スクショ（TV・AC・冷蔵庫）",
    zoomAria: "HD AR画面を拡大表示",
    modalTitle: "Changhong AR Virtual Showcase",
    closeAria: "AR画面プレビューを閉じる",
    hint: "上のボタンでTV・AC・冷蔵庫を切替 · Escで閉じる",
  },
};

export function ChanghongArShowcase({
  locale,
}: {
  locale: Locale;
  imageSrc?: string;
  imageAlt?: string;
}) {
  const [selectedId, setSelectedId] = useState<ApplianceId>("tv");
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const active = APPLIANCES.find((a) => a.id === selectedId) ?? APPLIANCES[0]!;
  const copy = COPY[locale];

  useDialogFocusTrap(dialogRef, lightboxOpen, { initialFocusRef: closeRef });

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setLightboxOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen]);

  return (
    <>
      <div className="flex flex-col gap-4 rounded-xl border border-stage-hairline/90 bg-[#0d1918] p-3.5 sm:flex-row sm:items-center">
        {/* Real HD Screenshot Phone Frame — Click to Zoom */}
        <div className="mx-auto flex shrink-0 flex-col items-center gap-1.5 sm:mx-0">
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label={`${copy.zoomAria}: ${active.label[locale]}`}
            className="craft-interactive group relative cursor-pointer rounded-2xl bg-[#070e0d] p-2 shadow-inner focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stage-matcha"
          >
            <div className="relative w-[132px] overflow-hidden rounded-[22px] border-[3px] border-[#263c3a] bg-[#070e0d] p-0.5 shadow-lg transition-colors duration-150 group-hover:border-stage-matcha/70 sm:w-[138px]">
              <div
                aria-hidden="true"
                className="absolute top-1.5 left-1/2 z-10 h-1.5 w-8 -translate-x-1/2 rounded-full bg-[#070e0d]/95 ring-1 ring-white/10"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={active.imgSrc}
                alt={active.shotAlt[locale]}
                width={active.width}
                height={active.height}
                loading="lazy"
                className="aspect-[395/891] w-full rounded-[17px] bg-[#070e0d] object-contain object-center transition-transform duration-200 group-hover:scale-[1.02]"
              />
              <span
                aria-hidden="true"
                className="absolute right-2 bottom-2 inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/25 bg-[#0a1413]/85 text-[#f4f6f1] backdrop-blur-xs"
              >
                <ZoomIn className="h-3.5 w-3.5 text-stage-matcha" />
              </span>
            </div>
          </button>
          <span className="max-w-[162px] text-center font-mono text-[9.5px] leading-snug text-stage-muted">
            {active.shotCaption[locale]}
          </span>
        </div>

        {/* Interactive 3-Appliance Switcher & Placement Rule Inspector */}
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

      {lightboxOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="changhong-ar-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
        >
          <div
            aria-hidden="true"
            onClick={() => setLightboxOpen(false)}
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
                  id="changhong-ar-modal-title"
                  className="font-display text-xl font-medium leading-tight"
                >
                  {copy.modalTitle}
                </h3>
                <p className="mt-0.5 font-mono text-[11px] text-stage-matcha">
                  {active.shotCaption[locale]}
                </p>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label={copy.closeAria}
                className="craft-interactive inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-stage-hairline bg-stage text-stage-ink hover:border-stage-matcha"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-1.5 rounded-full border border-stage-hairline bg-stage p-1">
              {APPLIANCES.map((item) => {
                const selected = item.id === selectedId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setSelectedId(item.id)}
                    className={`craft-interactive min-h-[44px] cursor-pointer rounded-full font-mono text-xs font-semibold ${
                      selected
                        ? "bg-stage-matcha text-[#132322]"
                        : "text-stage-muted hover:text-stage-ink"
                    }`}
                  >
                    {item.label[locale]}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-xl border border-stage-hairline bg-[#070e0d] p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={active.imgSrc}
                alt={active.shotAlt[locale]}
                className="mx-auto max-h-[62dvh] w-auto rounded-lg object-contain"
              />
            </div>

            <p className="mt-2.5 text-center font-mono text-[10px] text-stage-muted">
              {copy.hint}
            </p>
          </div>
        </div>
      ) : null}
    </>
  );
}

"use client";

import { ArrowRight, Award, Box, Smartphone, Terminal } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { withDeskAssetVersion } from "@/components/desk/desk-asset-version";
import type { Locale } from "@/i18n";

type DeckKey = "desk" | "pedas" | "celengan" | "arisu";

interface DeckSlide {
  key: DeckKey;
  img: string;
  aspect: "landscape" | "portrait";
  href: (locale: Locale) => string;
  tabLabel: Record<Locale, string>;
  badge: Record<Locale, string>;
  title: Record<Locale, string>;
  caption: Record<Locale, string>;
  cta: Record<Locale, string>;
  alt: Record<Locale, string>;
}

const SLIDES: readonly DeckSlide[] = [
  {
    key: "desk",
    img: withDeskAssetVersion("/scenes/desk-studio-preview.webp"),
    aspect: "landscape",
    href: (locale) => `/${locale}/desk`,
    tabLabel: { en: "3D Desk", id: "Meja 3D", ja: "3Dデスク" },
    badge: { en: "WebGL2 · Interactive", id: "WebGL2 · Interaktif", ja: "WebGL2 · 体験型" },
    title: { en: "Interactive 3D Desk", id: "Meja Kerja 3D Interaktif", ja: "インタラクティブ3Dデスク" },
    caption: {
      en: "Click props, browse 7 project flowcharts on the monitor, toggle lamp, rain & Lo-Fi.",
      id: "Klik objek meja, lihat 7 diagram alur di monitor, atur lampu, hujan & Lo-Fi.",
      ja: "小物をクリックして7つの構成図・ランプ・雨音・Lo-Fiを操作できます。",
    },
    cta: { en: "Enter 3D Desk", id: "Buka Meja 3D", ja: "3Dデスクを開く" },
    alt: {
      en: "Preview of Abyan's interactive 3D developer desk studio",
      id: "Pratinjau meja kerja 3D interaktif milik Abyan",
      ja: "Abyanのインタラクティブ3Dデスクのプレビュー",
    },
  },
  {
    key: "pedas",
    img: withDeskAssetVersion("/archive/pedas-2026-stage.webp"),
    aspect: "portrait",
    href: () => "#honors",
    tabLabel: { en: "PeDaS #1", id: "PeDaS #1", ja: "PeDaS 1位" },
    badge: { en: "National 1st Place · 2026", id: "Juara 1 Nasional · 2026", ja: "全国第1位 · 2026" },
    title: { en: "Pesta Data Nasional", id: "Juara 1 PeDaS 2026", ja: "Pesta Data Nasional" },
    caption: {
      en: "APTIKOM Fest × PANDI .id domain threat classification built with Python & LightGBM.",
      id: "Lomba data science APTIKOM × PANDI deteksi domain .id pakai Python & LightGBM.",
      ja: "APTIKOM × PANDI開催の.idドメイン脅威検知大会で全国1位を受賞。",
    },
    cta: { en: "Try Domain Demo", id: "Coba Demo Domain", ja: "ドメインデモを見る" },
    alt: {
      en: "Abyan and team receiving 1st Place National trophy at Pesta Data Nasional 2026",
      id: "Abyan dan tim menerima piala Juara 1 Nasional Pesta Data Nasional 2026 di panggung",
      ja: "Pesta Data Nasional 2026 全国第1位表彰式のステージ写真",
    },
  },
  {
    key: "celengan",
    img: withDeskAssetVersion("/textures/desk/celengan-dashboard.webp"),
    aspect: "portrait",
    href: () => "#project-celengankita",
    tabLabel: { en: "Celengan", id: "Celengan", ja: "Celengan" },
    badge: { en: "Web PWA & Android", id: "Web PWA & Android", ja: "Web PWA・Android" },
    title: { en: "CelenganKita", id: "CelenganKita", ja: "CelenganKita" },
    caption: {
      en: "Shared expense & savings app with Gemini Vision OCR and offline Tesseract backup.",
      id: "Catatan keuangan & tabungan berdua dengan OCR Gemini Vision + cadangan offline.",
      ja: "Gemini VisionとオフラインOCRを備えたふたり向けの共有家計アプリ。",
    },
    cta: { en: "Try OCR Demo", id: "Coba Demo OCR", ja: "OCRデモを試す" },
    alt: {
      en: "CelenganKita real dashboard showing shared balance and recent spending",
      id: "Layar beranda asli aplikasi CelenganKita menampilkan saldo bersama",
      ja: "CelenganKita実機のダッシュボード画面",
    },
  },
  {
    key: "arisu",
    img: withDeskAssetVersion("/archive/arisu-hero-hd.webp"),
    aspect: "landscape",
    href: () => "#project-arisu-ai",
    tabLabel: { en: "Arisu", id: "Arisu", ja: "Arisu" },
    badge: { en: "Open Source · MCP & YAML", id: "Open Source · MCP & YAML", ja: "OSS · MCP & YAML" },
    title: { en: "Arisu Automation", id: "Arisu Automation", ja: "Arisu Automation" },
    caption: {
      en: "Two standalone open-source tools: arisu-computer-use (MCP) and arisu-flow (YAML).",
      id: "Dua tools open-source terpisah: arisu-computer-use (MCP) dan arisu-flow (YAML).",
      ja: "独立した2つのOSSツール：arisu-computer-use（MCP）とarisu-flow（YAML）。",
    },
    cta: { en: "Explore Tools", id: "Lihat Tools", ja: "ツールを見る" },
    alt: {
      en: "Arisu Automation open-source desktop MCP and YAML tools preview",
      id: "Pratinjau tools otomasi desktop open-source Arisu Automation",
      ja: "Arisu Automation OSSデスクトップ自動化ツールのプレビュー",
    },
  },
];

const DECK_ICON: Record<DeckKey, typeof Box> = {
  desk: Box,
  pedas: Award,
  celengan: Smartphone,
  arisu: Terminal,
};

const GROUP_ARIA: Record<Locale, string> = {
  en: "Quick portfolio previews",
  id: "Pratinjau cepat portofolio",
  ja: "ポートフォリオのクイックプレビュー",
};

export function HeroCraftDeck({ locale }: { locale: Locale }) {
  const [activeKey, setActiveKey] = useState<DeckKey>("desk");
  const active = SLIDES.find((s) => s.key === activeKey) ?? SLIDES[0]!;
  const href = active.href(locale);
  const isHash = href.startsWith("#");

  return (
    <div
      data-hero-enter
      className="w-full overflow-hidden rounded-2xl border border-hairline bg-surface/88 shadow-[0_24px_56px_-28px_rgba(6,16,15,0.45)] backdrop-blur-sm dark:bg-surface/78"
    >
      {/* Top tab strip */}
      <div
        role="tablist"
        aria-label={GROUP_ARIA[locale]}
        className="grid grid-cols-4 border-b border-hairline bg-rail/60 p-1"
      >
        {SLIDES.map((slide) => {
          const selected = slide.key === activeKey;
          const Icon = DECK_ICON[slide.key];
          return (
            <button
              key={slide.key}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveKey(slide.key)}
              className={`craft-interactive inline-flex min-h-[44px] cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl px-1 font-mono text-[10px] font-semibold sm:flex-row sm:gap-1.5 sm:text-[10.5px] ${
                selected
                  ? "bg-canvas text-matcha shadow-xs ring-1 ring-hairline"
                  : "text-muted hover:text-ink"
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{slide.tabLabel[locale]}</span>
            </button>
          );
        })}
      </div>

      {/* Preview Visual Stage */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0c1615]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={active.img}
          alt={active.alt[locale]}
          width={active.aspect === "landscape" ? 960 : 480}
          height={active.aspect === "landscape" ? 600 : 640}
          loading={active.key === "desk" ? "eager" : "lazy"}
          className={`h-full w-full transition-opacity duration-200 ${
            active.aspect === "landscape"
              ? "object-cover object-center"
              : "object-contain bg-[#0c1615] py-2"
          }`}
        />
        <span className="absolute top-3 left-3 rounded-full border border-white/15 bg-[#0b1514]/82 px-2.5 py-1 font-mono text-[10px] font-medium text-[#d8eadf] backdrop-blur-xs">
          {active.badge[locale]}
        </span>
      </div>

      {/* Caption & Action Footer */}
      <div className="flex flex-col gap-3 border-t border-hairline p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="font-display text-lg leading-tight text-ink">
            {active.title[locale]}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            {active.caption[locale]}
          </p>
        </div>

        {isHash ? (
          <a
            href={href}
            className="craft-interactive inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-full bg-matcha px-4 font-mono text-[11px] font-semibold text-on-matcha hover:bg-matcha-hover"
          >
            <span>{active.cta[locale]}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        ) : (
          <Link
            href={href}
            className="craft-interactive inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-full bg-matcha px-4 font-mono text-[11px] font-semibold text-on-matcha hover:bg-matcha-hover"
          >
            <span>{active.cta[locale]}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        )}
      </div>
    </div>
  );
}

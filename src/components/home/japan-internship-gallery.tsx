"use client";

import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { withDeskAssetVersion } from "@/components/desk/desk-asset-version";
import { useDialogFocusTrap } from "@/hooks/use-dialog-focus-trap";
import type { Locale } from "@/i18n";

interface GalleryPhoto {
  id: string;
  src: string;
  aspect: "landscape" | "portrait";
  thumbPos?: string;
  badge: Record<Locale, string>;
  title: Record<Locale, string>;
  caption: Record<Locale, string>;
  alt: Record<Locale, string>;
  isOffDay?: boolean;
}

const JAPAN_PHOTOS: readonly GalleryPhoto[] = [
  {
    id: "team",
    src: withDeskAssetVersion("/archive/japan/ninomiya-team.webp"),
    aspect: "landscape",
    badge: {
      en: "Chichibu · Workplace",
      id: "Chichibu · Tempat Magang",
      ja: "秩父 · 職場",
    },
    title: {
      en: "Ninomiya Mfg. Team",
      id: "Tim Ninomiya Mfg.",
      ja: "二宮製作所 チーム写真",
    },
    caption: {
      en: "Group photo with mentors and colleagues outside Ninomiya Manufacturing Co., Ltd. in Chichibu, Saitama.",
      id: "Foto bersama pembimbing dan rekan kerja di depan Ninomiya Manufacturing Co., Ltd., Chichibu, Saitama.",
      ja: "埼玉県秩父市の二宮製作所前で指導担当者・社員の皆さんと撮影。",
    },
    alt: {
      en: "Abyan with mentors and team members holding the Ninomiya Mfg. Comp. sign in Chichibu, Saitama",
      id: "Abyan bersama pembimbing dan tim memegang papan Ninomiya Mfg. Comp. di Chichibu, Saitama",
      ja: "埼玉県秩父市の二宮製作所の看板を持つチーム集合写真",
    },
  },
  {
    id: "picking",
    src: withDeskAssetVersion("/archive/japan/ninomiya-picking.webp"),
    aspect: "portrait",
    thumbPos: "object-[50%_38%]",
    badge: {
      en: "Chichibu · Workplace",
      id: "Chichibu · Tempat Magang",
      ja: "秩父 · 職場",
    },
    title: {
      en: "Picking & Visual SOP",
      id: "Picking & SOP Visual",
      ja: "ピッキング・作業手順書",
    },
    caption: {
      en: "Daily metal-sheet part picking while following visual work instructions (SOP) on the production line.",
      id: "Aktivitas picking komponen lembaran logam harian mengacu pada lembar instruksi kerja (SOP) visual.",
      ja: "図解の作業手順書（SOP）を確認しながら行う板金部品のピッキング作業。",
    },
    alt: {
      en: "Abyan picking metal sheet parts while checking a visual SOP sheet at Ninomiya Manufacturing",
      id: "Abyan mengambil komponen lembaran logam sambil memeriksa lembar SOP visual di Ninomiya Manufacturing",
      ja: "作業手順書を確認しながら部品ピッキングを行う様子",
    },
  },
  {
    id: "baritori",
    src: withDeskAssetVersion("/archive/japan/ninomiya-baritori.webp"),
    aspect: "portrait",
    thumbPos: "object-[50%_35%]",
    badge: {
      en: "Chichibu · Workplace",
      id: "Chichibu · Tempat Magang",
      ja: "秩父 · 職場",
    },
    title: {
      en: "Deburring (Baritori)",
      id: "Penghalusan (Baritori)",
      ja: "バリ取り作業",
    },
    caption: {
      en: "Hands-on deburring (baritori) of freshly cut metal sheets with full safety gear during daily shifts.",
      id: "Penghalusan tepi (baritori) lembaran logam hasil potong menggunakan perlengkapan keselamatan lengkap.",
      ja: "保護具を着用して行う板金加工部品のバリ取り工程。",
    },
    alt: {
      en: "Abyan performing deburring (baritori) on a metal sheet panel at Ninomiya Manufacturing",
      id: "Abyan melakukan penghalusan tepi (baritori) pada pelat logam di Ninomiya Manufacturing",
      ja: "板金パネルのバリ取り作業を行う様子",
    },
  },
  {
    id: "certificate",
    src: withDeskAssetVersion("/archive/japan/ninomiya-certificate.webp"),
    aspect: "landscape",
    badge: {
      en: "Chichibu · Workplace",
      id: "Chichibu · Tempat Magang",
      ja: "秩父 · 職場",
    },
    title: {
      en: "Completion & Final Presentation",
      id: "Sertifikat & Presentasi Akhir",
      ja: "修了証・成果発表",
    },
    caption: {
      en: "Receiving the completion certificate after presenting our internship results and Excel-to-BOM web workflow prototype.",
      id: "Penyerahan sertifikat selesai magang setelah presentasi hasil dan prototipe web alur Excel/BOM.",
      ja: "実習成果およびExcel/BOM連携Webツールの発表後に修了証を受領。",
    },
    alt: {
      en: "Abyan receiving a certificate of completion at Ninomiya Manufacturing with a BOM Excel web tool slide behind",
      id: "Abyan menerima sertifikat penyelesaian magang di Ninomiya Manufacturing dengan slide tool Excel/BOM di belakang",
      ja: "二宮製作所での修了証授与と背後のBOMツール発表画面",
    },
  },
  {
    id: "chichibu",
    src: withDeskAssetVersion("/archive/japan/ninomiya-chichibu.webp"),
    aspect: "portrait",
    thumbPos: "object-[50%_72%]",
    badge: {
      en: "Chichibu · Saitama",
      id: "Chichibu · Saitama",
      ja: "埼玉県秩父市",
    },
    title: {
      en: "Chichibu Surroundings",
      id: "Area Kerja di Chichibu",
      ja: "秩父市での実習風景",
    },
    caption: {
      en: "In work uniform in the quiet mountain town of Chichibu, Saitama, where the 6-month internship took place.",
      id: "Mengenakan seragam kerja di kota pegunungan Chichibu, Saitama, lokasi utama magang selama 6 bulan.",
      ja: "6か月間の実習を過ごした自然豊かな埼玉県秩父市にて作業着で撮影。",
    },
    alt: {
      en: "Abyan standing outdoors in work uniform with Chichibu, Saitama mountains in the background",
      id: "Abyan berdiri di luar ruangan mengenakan seragam kerja dengan latar pegunungan Chichibu, Saitama",
      ja: "秩父の山並みを背景に作業着姿で立つ写真",
    },
  },
  {
    id: "shibuya",
    src: withDeskAssetVersion("/archive/japan/japan-shibuya-offday.webp"),
    aspect: "portrait",
    thumbPos: "object-[50%_45%]",
    badge: {
      en: "Off-day · Tokyo",
      id: "Hari Libur · Tokyo",
      ja: "休日 · 東京",
    },
    title: {
      en: "Weekend in Shibuya",
      id: "Akhir Pekan di Shibuya",
      ja: "休日の渋谷散策",
    },
    caption: {
      en: "Off-day evening visit to Shibuya, Tokyo during the 6-month stay in Japan (separate from the Chichibu workplace).",
      id: "Kunjungan santai saat hari libur di Shibuya, Tokyo selama tinggal 6 bulan di Jepang (bukan lokasi magang).",
      ja: "日本滞在中の休日に訪れた東京・渋谷でのスナップ（職場は埼玉県秩父市です）。",
    },
    alt: {
      en: "Abyan during a weekend off-day evening walk in Shibuya, Tokyo",
      id: "Abyan saat jalan malam di hari libur di Shibuya, Tokyo",
      ja: "休日の夜に東京・渋谷で撮影したスナップ写真",
    },
    isOffDay: true,
  },
];

const UI_COPY: Record<
  Locale,
  {
    heading: string;
    subtitle: string;
    openAria: string;
    prevAria: string;
    nextAria: string;
    closeAria: string;
    zoomLabel: string;
    thumbGroupAria: string;
    hint: string;
  }
> = {
  en: {
    heading: "Internship & Japan Gallery",
    subtitle: "Chichibu, Saitama workplace photos + 1 off-day Tokyo snapshot",
    openAria: "Open HD photo gallery viewer",
    prevAria: "Previous photo",
    nextAria: "Next photo",
    closeAria: "Close photo viewer",
    zoomLabel: "View HD",
    thumbGroupAria: "Select internship gallery photo",
    hint: "Use Left/Right arrows to browse · Esc to close",
  },
  id: {
    heading: "Galeri Magang & Jepang",
    subtitle: "Dokumentasi lokasi magang di Chichibu, Saitama + 1 momen libur di Tokyo",
    openAria: "Buka galeri foto ukuran penuh HD",
    prevAria: "Foto sebelumnya",
    nextAria: "Foto berikutnya",
    closeAria: "Tutup galeri foto",
    zoomLabel: "Lihat HD",
    thumbGroupAria: "Pilih foto galeri magang",
    hint: "Pakai tombol panah kiri/kanan · Esc untuk tutup",
  },
  ja: {
    heading: "実習・日本滞在ギャラリー",
    subtitle: "埼玉県秩父市の現場写真5枚＋休日の東京スナップ1枚",
    openAria: "HD写真ビューアを開く",
    prevAria: "前の写真",
    nextAria: "次の写真",
    closeAria: "写真ビューアを閉じる",
    zoomLabel: "HD表示",
    thumbGroupAria: "ギャラリー写真を選択",
    hint: "左右キーで切替 · Escで閉じる",
  },
};

export function JapanInternshipGallery({ locale }: { locale: Locale }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const copy = UI_COPY[locale];

  const active = JAPAN_PHOTOS[activeIndex] ?? JAPAN_PHOTOS[0]!;
  const total = JAPAN_PHOTOS.length;

  useDialogFocusTrap(dialogRef, open, { initialFocusRef: closeRef });

  const step = (delta: -1 | 1) => {
    setActiveIndex((cur) => (cur + delta + total) % total);
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setActiveIndex((cur) => (cur - 1 + total) % total);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setActiveIndex((cur) => (cur + 1) % total);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, total]);

  return (
    <div className="mt-6 rounded-xl border border-hairline/90 bg-rail/35 p-3.5 sm:p-4">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="font-mono text-[10.5px] font-semibold tracking-[0.12em] uppercase text-matcha">
            {copy.heading}
          </p>
          <p className="mt-0.5 text-[11px] text-muted">{copy.subtitle}</p>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label={copy.prevAria}
            className="craft-interactive inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full border border-hairline bg-canvas text-ink hover:border-matcha hover:text-matcha"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            aria-label={copy.nextAria}
            className="craft-interactive inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full border border-hairline bg-canvas text-ink hover:border-matcha hover:text-matcha"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Featured HD Preview Frame */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`${copy.openAria}: ${active.title[locale]}`}
        className="craft-interactive group relative block aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-xl border border-hairline bg-[#0c1615] text-left hover:border-matcha"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={active.src}
          alt={active.alt[locale]}
          width={active.aspect === "landscape" ? 1440 : 1080}
          height={active.aspect === "landscape" ? 1080 : 1440}
          loading={activeIndex === 0 ? "lazy" : "eager"}
          className={`h-full w-full transition-transform duration-200 group-hover:scale-[1.02] ${
            active.aspect === "landscape"
              ? "object-cover object-center"
              : "object-contain py-1"
          }`}
        />

        <span
          className={`absolute top-2.5 left-2.5 rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold backdrop-blur-xs ${
            active.isOffDay
              ? "border-amber-300/40 bg-[#1a150b]/85 text-amber-200"
              : "border-white/20 bg-[#0b1514]/82 text-[#d8eadf]"
          }`}
        >
          {active.badge[locale]}
        </span>

        <span className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#0b1514]/85 px-2.5 py-1 font-mono text-[10px] font-medium text-[#f4f6f1] backdrop-blur-xs">
          <ZoomIn className="h-3.5 w-3.5 text-matcha" aria-hidden="true" />
          <span>{copy.zoomLabel}</span>
          <span className="text-white/55 font-tabular">
            {activeIndex + 1} / {total}
          </span>
        </span>
      </button>

      <div className="mt-2.5 min-h-[2.6rem]">
        <p className="text-xs font-semibold text-ink">{active.title[locale]}</p>
        <p className="mt-0.5 text-xs leading-relaxed text-muted">{active.caption[locale]}</p>
      </div>

      {/* 6-Thumbnail Strip */}
      <div
        role="tablist"
        aria-label={copy.thumbGroupAria}
        className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6"
      >
        {JAPAN_PHOTOS.map((photo, idx) => {
          const selected = idx === activeIndex;
          return (
            <button
              key={photo.id}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-label={photo.title[locale]}
              onClick={() => setActiveIndex(idx)}
              className={`craft-interactive relative min-h-[54px] cursor-pointer overflow-hidden rounded-lg border bg-[#0c1615] p-0.5 ${
                selected
                  ? "border-matcha ring-2 ring-matcha/40"
                  : "border-hairline opacity-75 hover:border-matcha/60 hover:opacity-100"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.src}
                alt=""
                aria-hidden="true"
                width={240}
                height={180}
                loading="lazy"
                className={`h-[50px] w-full rounded-[5px] object-cover ${
                  photo.thumbPos ?? (photo.aspect === "portrait" ? "object-[50%_38%]" : "object-center")
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Full-Screen HD Lightbox */}
      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="japan-gallery-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
        >
          <div
            aria-hidden="true"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-[#070d0c]/88 backdrop-blur-md"
          />

          <div
            ref={dialogRef}
            tabIndex={-1}
            className="relative z-10 flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-hairline bg-surface p-4 text-ink shadow-2xl sm:p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <span
                  className={`inline-flex rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                    active.isOffDay
                      ? "border-amber-400/40 bg-amber-500/10 text-amber-300"
                      : "border-matcha/40 bg-matcha/10 text-matcha"
                  }`}
                >
                  {active.badge[locale]} · {activeIndex + 1} / {total}
                </span>
                <h3
                  id="japan-gallery-modal-title"
                  className="mt-1.5 font-display text-xl font-medium leading-tight"
                >
                  {active.title[locale]}
                </h3>
                <p className="mt-0.5 text-xs text-muted">{active.caption[locale]}</p>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setOpen(false)}
                aria-label={copy.closeAria}
                className="craft-interactive inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-hairline bg-canvas text-ink hover:border-matcha"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="relative mt-3 flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-xl border border-hairline bg-[#0a1211]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={active.src}
                alt={active.alt[locale]}
                className="mx-auto max-h-[62dvh] w-full object-contain"
              />

              <button
                type="button"
                onClick={() => step(-1)}
                aria-label={copy.prevAria}
                className="craft-interactive absolute top-1/2 left-2.5 inline-flex min-h-[44px] min-w-[44px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-[#0b1514]/82 text-[#f4f6f1] backdrop-blur-xs hover:border-matcha"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label={copy.nextAria}
                className="craft-interactive absolute top-1/2 right-2.5 inline-flex min-h-[44px] min-w-[44px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-[#0b1514]/82 text-[#f4f6f1] backdrop-blur-xs hover:border-matcha"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <div className="grid flex-1 grid-cols-6 gap-1.5 sm:max-w-md">
                {JAPAN_PHOTOS.map((photo, idx) => (
                  <button
                    key={photo.id}
                    type="button"
                    aria-label={photo.title[locale]}
                    aria-current={idx === activeIndex ? "true" : undefined}
                    onClick={() => setActiveIndex(idx)}
                    className={`craft-interactive min-h-[44px] cursor-pointer overflow-hidden rounded-md border bg-[#0c1615] p-0.5 ${
                      idx === activeIndex
                        ? "border-matcha ring-1 ring-matcha/50"
                        : "border-hairline opacity-65 hover:opacity-100"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.src}
                      alt=""
                      aria-hidden="true"
                      className={`h-[38px] w-full rounded-[3px] object-cover ${
                        photo.thumbPos ?? (photo.aspect === "portrait" ? "object-[50%_38%]" : "object-center")
                      }`}
                    />
                  </button>
                ))}
              </div>
              <p className="font-mono text-[10px] text-muted">{copy.hint}</p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

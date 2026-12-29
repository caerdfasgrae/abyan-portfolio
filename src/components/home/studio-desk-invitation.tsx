import { ArrowRight, Box, FileText } from "lucide-react";
import Link from "next/link";
import type { Locale } from "@/i18n";

const INVITE_COPY: Record<
  Locale,
  {
    kicker: string;
    heading: string;
    body: string;
    photoCaption: string;
    photoAlt: string;
    primaryCta: string;
    secondaryCta: string;
    tags: readonly [string, string, string];
  }
> = {
  en: {
    kicker: "06 / INTERACTIVE 3D STUDIO",
    heading: "Step inside the interactive 3D desk.",
    body: "Prefer exploring hands-on? Open the WebGL2 desk studio to browse project flowcharts on the 3D monitor, flip through real CelenganKita & Amazfit Bip Max screens, zoom my Shibuya portrait, inspect the PeDaS marble plaque, and mix ambient Lo-Fi & window rain.",
    photoCaption: "Shibuya, Tokyo · Evening Walk",
    photoAlt: "Abyan Nandana Zachary during an evening walk in Shibuya, Tokyo",
    primaryCta: "Enter 3D Studio Desk",
    secondaryCta: "Open Resume (A4)",
    tags: ["WebGL2 · 60fps", "Live Lo-Fi & Rain", "8 Exhibits · 5 Controls"],
  },
  id: {
    kicker: "06 / STUDIO 3D INTERAKTIF",
    heading: "Masuk ke meja kerja 3D interaktif.",
    body: "Lebih suka eksplorasi langsung? Buka studio meja WebGL2 untuk melihat diagram alur proyek di monitor 3D, ganti layar asli CelenganKita & Amazfit Bip Max, perbesar foto Shibuya, lihat plakat marmer PeDaS, dan atur audio Lo-Fi serta hujan.",
    photoCaption: "Shibuya, Tokyo · Jalan Malam",
    photoAlt: "Abyan Nandana Zachary saat jalan-jalan malam di Shibuya, Tokyo",
    primaryCta: "Buka Meja Studio 3D",
    secondaryCta: "Buka CV (A4)",
    tags: ["WebGL2 · 60fps", "Audio Lo-Fi & Hujan", "8 Objek · 5 Kontrol"],
  },
  ja: {
    kicker: "06 / 3D スタジオ",
    heading: "インタラクティブ3Dデスクへ。",
    body: "実際に触って見たい方はWebGL2の3Dデスクへどうぞ。3Dモニターの構成図閲覧、CelenganKitaやAmazfit Bip Maxの実機画面切替、渋谷ポートレートの拡大表示、PeDaS記念盾、Lo-Fiと雨音のミキサーまで体験できます。",
    photoCaption: "東京・渋谷の夜散歩",
    photoAlt: "夜の東京・渋谷で撮影されたAbyan Nandana Zacharyのポートレート写真",
    primaryCta: "3Dデスクを開く",
    secondaryCta: "履歴書 (A4)",
    tags: ["WebGL2 · 60fps", "Lo-Fi・雨音ミキサー", "8展示 · 5環境操作"],
  },
};

export function StudioDeskInvitation({ locale }: { locale: Locale }) {
  const copy = INVITE_COPY[locale];

  return (
    <section className="border-b border-hairline bg-canvas">
      <div className="mx-auto w-full max-w-5xl px-5 py-12 sm:px-10 sm:py-16 lg:px-14">
        <div
          data-scroll-reveal
          className="grid gap-8 rounded-2xl border border-hairline bg-surface/65 p-6 sm:p-9 md:grid-cols-12 md:items-center md:gap-10"
        >
          <div className="flex flex-col items-center md:col-span-4 md:items-start">
            <figure className="w-fit rounded-xl border border-hairline bg-rail/60 p-2">
              <div className="aspect-[4/5] w-[156px] overflow-hidden rounded-lg bg-[#0e1514] sm:w-[176px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/textures/desk/abyan-wall-portrait.webp"
                  alt={copy.photoAlt}
                  width={480}
                  height={600}
                  loading="lazy"
                  className="h-full w-full object-cover object-center"
                />
              </div>
              <figcaption className="mt-2 text-center font-mono text-[10px] text-muted">
                {copy.photoCaption}
              </figcaption>
            </figure>
          </div>

          <div className="space-y-4 md:col-span-8">
            <p className="font-mono text-[11px] font-medium tracking-[0.14em] uppercase text-matcha font-tabular">
              {copy.kicker}
            </p>
            <h2 className="font-display text-3xl leading-[1.12] tracking-tight text-ink sm:text-4xl">
              {copy.heading}
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-muted sm:text-[15px]">
              {copy.body}
            </p>

            <ul className="flex flex-wrap gap-2 pt-0.5">
              {copy.tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded-full border border-hairline bg-rail/50 px-3 py-1 font-mono text-[11px] text-muted"
                >
                  {tag}
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href={`/${locale}/desk`}
                className="craft-interactive inline-flex min-h-[44px] items-center gap-2 rounded-full bg-matcha px-6 py-2.5 text-sm font-semibold text-on-matcha hover:bg-matcha-hover"
              >
                <Box className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{copy.primaryCta}</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
              <Link
                href={`/${locale}/resume`}
                className="craft-interactive inline-flex min-h-[44px] items-center gap-2 rounded-full border border-hairline bg-canvas px-5 py-2.5 text-sm font-semibold text-ink hover:border-matcha/60 hover:bg-rail"
              >
                <FileText className="h-4 w-4 shrink-0 text-matcha" aria-hidden="true" />
                <span>{copy.secondaryCta}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

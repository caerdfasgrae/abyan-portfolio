import { ArrowRight, ArrowUpRight, Box, FileText } from "lucide-react";
import Link from "next/link";
import { withDeskAssetVersion } from "@/components/desk/desk-asset-version";
import type { Locale } from "@/i18n";

const INVITE_COPY: Record<
  Locale,
  {
    kicker: string;
    heading: string;
    body: string;
    previewCaption: string;
    previewAlt: string;
    primaryCta: string;
    secondaryCta: string;
    tags: readonly [string, string, string];
    quickJumpLabel: string;
    jumps: ReadonlyArray<{ label: string; href: (locale: Locale) => string }>;
  }
> = {
  en: {
    kicker: "06 / INTERACTIVE 3D STUDIO",
    heading: "Step inside the interactive 3D desk.",
    body: "Want to explore hands-on? Open the WebGL2 desk studio to zoom into the 3D monitor and browse 7 project flowcharts, try the CelenganKita phone and PeDaS #1 plaque, check my Amazfit Bip Max watch prototype, and mix Lo-Fi & window rain.",
    previewCaption: "WebGL2 Studio · Live Lamp & Lo-Fi",
    previewAlt: "Preview of Abyan's interactive 3D developer studio desk",
    primaryCta: "Enter 3D Studio Desk",
    secondaryCta: "Open Resume (A4)",
    tags: ["WebGL2 · 60fps", "Live Lo-Fi & Rain", "8 Exhibits · 5 Controls"],
    quickJumpLabel: "Jump straight to:",
    jumps: [
      { label: "Monitor Flowcharts", href: (l) => `/${l}/desk?focus=DESK_MONITOR_ARISU&tab=architecture` },
      { label: "CelenganKita Phone", href: (l) => `/${l}/desk?focus=DESK_PHONE_CELENGAN` },
      { label: "PeDaS #1 Plaque", href: (l) => `/${l}/desk?focus=DESK_PLAQUE_PEDAS` },
      { label: "Audio Mixer", href: (l) => `/${l}/desk?focus=DESK_WALL_PEGBOARD` },
    ],
  },
  id: {
    kicker: "06 / STUDIO 3D INTERAKTIF",
    heading: "Masuk ke meja kerja 3D interaktif.",
    body: "Lebih suka eksplorasi langsung? Buka studio meja WebGL2 untuk zoom ke monitor 3D dan lihat 7 diagram alur proyek, coba HP CelenganKita dan plakat PeDaS #1, cek eksperimen jam Amazfit Bip Max, serta atur musik Lo-Fi & hujan.",
    previewCaption: "Studio WebGL2 · Lampu & Lo-Fi Live",
    previewAlt: "Pratinjau meja kerja 3D interaktif milik Abyan",
    primaryCta: "Buka Meja Studio 3D",
    secondaryCta: "Buka CV (A4)",
    tags: ["WebGL2 · 60fps", "Audio Lo-Fi & Hujan", "8 Objek · 5 Kontrol"],
    quickJumpLabel: "Loncat langsung ke:",
    jumps: [
      { label: "Diagram Monitor", href: (l) => `/${l}/desk?focus=DESK_MONITOR_ARISU&tab=architecture` },
      { label: "HP CelenganKita", href: (l) => `/${l}/desk?focus=DESK_PHONE_CELENGAN` },
      { label: "Plakat PeDaS #1", href: (l) => `/${l}/desk?focus=DESK_PLAQUE_PEDAS` },
      { label: "Mixer Audio", href: (l) => `/${l}/desk?focus=DESK_WALL_PEGBOARD` },
    ],
  },
  ja: {
    kicker: "06 / 3D スタジオ",
    heading: "インタラクティブ3Dデスクへ。",
    body: "実際に触って見たい方はWebGL2の3Dデスクへどうぞ。3Dモニターの7つの構成図、CelenganKitaのスマホ画面、PeDaS全国1位の記念盾、Amazfit Bip Maxの試作、Lo-Fiと雨音のミキサーまで体験できます。",
    previewCaption: "WebGL2スタジオ · 照明とLo-Fi",
    previewAlt: "Abyanのインタラクティブ3Dデスクのプレビュー",
    primaryCta: "3Dデスクを開く",
    secondaryCta: "履歴書 (A4)",
    tags: ["WebGL2 · 60fps", "Lo-Fi・雨音ミキサー", "8展示 · 5環境操作"],
    quickJumpLabel: "直接ジャンプ:",
    jumps: [
      { label: "モニター構成図", href: (l) => `/${l}/desk?focus=DESK_MONITOR_ARISU&tab=architecture` },
      { label: "CelenganKita", href: (l) => `/${l}/desk?focus=DESK_PHONE_CELENGAN` },
      { label: "PeDaS 記念盾", href: (l) => `/${l}/desk?focus=DESK_PLAQUE_PEDAS` },
      { label: "音声ミキサー", href: (l) => `/${l}/desk?focus=DESK_WALL_PEGBOARD` },
    ],
  },
};

export function StudioDeskInvitation({ locale }: { locale: Locale }) {
  const copy = INVITE_COPY[locale];

  return (
    <section className="border-b border-hairline bg-canvas">
      <div className="mx-auto w-full max-w-5xl px-5 py-12 sm:px-10 sm:py-16 lg:px-14">
        <div
          data-scroll-reveal
          className="grid gap-8 rounded-2xl border border-hairline bg-surface/65 p-6 sm:p-9 lg:grid-cols-12 lg:items-center lg:gap-10"
        >
          {/* Real 3D Studio Preview Stage */}
          <div className="lg:col-span-5">
            <Link
              href={`/${locale}/desk`}
              className="craft-interactive group block overflow-hidden rounded-xl border border-hairline bg-[#0c1615] p-1.5 hover:border-matcha/70"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg bg-[#091211]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={withDeskAssetVersion("/scenes/desk-studio-preview.webp")}
                  alt={copy.previewAlt}
                  width={960}
                  height={600}
                  loading="lazy"
                  className="h-full w-full object-cover object-center transition-transform duration-200 group-hover:scale-[1.03]"
                />
              </div>
              <p className="mt-2 px-1.5 pb-1 text-center font-mono text-[10px] text-muted group-hover:text-ink">
                {copy.previewCaption}
              </p>
            </Link>
          </div>

          <div className="space-y-4 lg:col-span-7">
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

            <div className="space-y-2 border-t border-hairline/75 pt-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                {copy.quickJumpLabel}
              </p>
              <div className="flex flex-wrap gap-2">
                {copy.jumps.map((jump) => (
                  <Link
                    key={jump.label}
                    href={jump.href(locale)}
                    className="craft-interactive inline-flex min-h-[44px] items-center gap-1 rounded-full border border-hairline bg-canvas px-3.5 font-mono text-[11px] font-medium text-ink hover:border-matcha hover:text-matcha"
                  >
                    <span>{jump.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-matcha" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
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

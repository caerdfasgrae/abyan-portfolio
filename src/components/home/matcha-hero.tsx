import { ArrowDown, ArrowDownRight, Box, FileText } from "lucide-react";
import Link from "next/link";
import { MagneticCta } from "@/components/motion/magnetic-cta";
import { MatchaKomorebiLoader } from "@/components/three/matcha-komorebi-loader";
import type { Dictionary, Locale } from "@/i18n";

interface ProofItem {
  value: string;
  label: string;
}

const HERO_PROOF_ITEMS: Record<Locale, ProofItem[]> = {
  en: [
    { value: "PT Softem", label: "Java 21 / Spring Boot Intern" },
    { value: "PeDaS 2026", label: "1st Place National · APTIKOM × PANDI" },
    { value: "Open Source", label: "Arisu MCP & YAML · CelenganKita" },
  ],
  id: [
    { value: "PT Softem", label: "Magang Java 21 / Spring Boot" },
    { value: "PeDaS 2026", label: "Juara 1 Nasional · APTIKOM × PANDI" },
    { value: "Open Source", label: "Arisu MCP & YAML · CelenganKita" },
  ],
  ja: [
    { value: "PT Softem", label: "Java 21 / Spring Boot インターン" },
    { value: "PeDaS 2026", label: "全国第1位 · APTIKOM × PANDI" },
    { value: "Open Source", label: "Arisu MCP・YAML · CelenganKita" },
  ],
};

const HERO_KICKER: Record<Locale, string> = {
  en: "01 / INTRO",
  id: "01 / PROFIL",
  ja: "01 / プロフィール",
};

const HERO_DESK_CTA: Record<Locale, string> = {
  en: "Explore 3D Desk",
  id: "Buka Meja 3D",
  ja: "3Dデスクを見る",
};

const HERO_SCROLL_CUE: Record<Locale, { label: string; ariaLabel: string }> = {
  en: { label: "Scroll", ariaLabel: "Scroll to featured projects" },
  id: { label: "Gulir", ariaLabel: "Gulir ke proyek utama" },
  ja: { label: "スクロール", ariaLabel: "主要プロジェクトへスクロール" },
};

const HERO_AVAILABILITY: Record<Locale, string> = {
  en: "Open to Full-Stack, Backend & AI Systems roles · Indonesia–Japan collaboration (6 mo in Japan · JLPT N5 · EN / 日本語 / ID)",
  id: "Terbuka untuk peran Full-Stack, Backend & AI Systems · Kolaborasi Indonesia–Jepang (6 bln di Jepang · JLPT N5 · EN / 日本語 / ID)",
  ja: "Full-Stack・Backend・AI Systems 開発職に対応可能 · 日尼クロスボーダー連携（日本6か月滞在・JLPT N5・EN / 日本語 / ID）",
};

const HERO_MOBILE_RESUME: Record<Locale, string> = {
  en: "Resume (A4)",
  id: "CV (A4)",
  ja: "経歴書 (A4)",
};

export function MatchaHero({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const proofItems = HERO_PROOF_ITEMS[locale];
  const deskCta = HERO_DESK_CTA[locale];
  const scrollCue = HERO_SCROLL_CUE[locale];
  const availability = HERO_AVAILABILITY[locale];
  const mobileResume = HERO_MOBILE_RESUME[locale];

  return (
    <section
      id="intro"
      className="relative flex min-h-[calc(100dvh-65px)] scroll-mt-[74px] items-center overflow-hidden bg-canvas lg:min-h-dvh lg:scroll-mt-0"
    >
      <MatchaKomorebiLoader ariaLabel={dict.hero.sceneCaption} />

      <div className="relative z-20 mx-auto w-full max-w-5xl px-5 py-8 sm:px-10 sm:py-16 lg:px-14 lg:py-20">
        <div className="max-w-3xl">
          <div
            data-hero-enter
            className="flex flex-wrap items-center gap-x-2.5 gap-y-1"
          >
            <span
              className="h-1.5 w-1.5 shrink-0 rounded-full bg-matcha"
              aria-hidden="true"
            />
            <span className="font-mono text-[11px] font-medium tracking-[0.14em] text-ink/80">
              {HERO_KICKER[locale]}
            </span>
            <span className="text-ink/35" aria-hidden="true">
              /
            </span>
            <p className="font-mono text-xs font-medium text-matcha">
              {dict.hero.locationLine}
            </p>
          </div>

          <h1
            data-hero-enter
            className="mt-4 text-balance font-display text-[1.85rem] font-medium leading-[1.12] tracking-[-0.025em] text-ink sm:mt-6 sm:text-5xl lg:text-[3.6rem]"
          >
            {dict.hero.headline}
          </h1>

          <p
            data-hero-enter
            className="mt-4 max-w-[58ch] text-sm leading-relaxed text-ink/85 sm:mt-6 sm:text-[1.0625rem]"
          >
            {dict.hero.subheadline}
          </p>

          <p
            data-hero-enter
            className="mt-3.5 inline-flex max-w-2xl items-start gap-2 rounded-xl border border-hairline bg-canvas/82 px-3.5 py-2 font-mono text-[11px] leading-relaxed text-ink/85 backdrop-blur-xs sm:text-xs"
          >
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-matcha" aria-hidden="true" />
            <span>{availability}</span>
          </p>

          <div
            data-hero-enter
            className="mt-6 grid grid-cols-2 gap-2.5 sm:mt-8 sm:flex sm:flex-wrap sm:items-center sm:gap-3"
          >
            <MagneticCta strength={2.5} className="col-span-2 block sm:inline-block">
              <a
                href="#systems"
                className="craft-interactive inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-matcha px-6 py-2.5 text-sm font-semibold text-on-matcha shadow-sm hover:bg-matcha-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-matcha sm:w-auto"
              >
                <span>{dict.hero.primaryCta}</span>
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </MagneticCta>
            <Link
              href={`/${locale}/resume`}
              className="craft-interactive inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-hairline bg-canvas/90 px-3.5 py-2.5 text-xs font-semibold text-ink hover:bg-rail focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-matcha sm:px-5 sm:text-sm"
            >
              <FileText className="h-4 w-4 shrink-0 text-matcha" aria-hidden="true" />
              <span className="whitespace-nowrap sm:hidden">{mobileResume}</span>
              <span className="hidden whitespace-nowrap sm:inline">{dict.hero.secondaryCta}</span>
            </Link>
            <Link
              href={`/${locale}/desk`}
              className="craft-interactive inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-matcha/55 bg-canvas/88 px-3.5 py-2.5 text-xs font-semibold text-ink shadow-xs hover:border-matcha hover:bg-rail focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-matcha sm:px-5 sm:text-sm dark:bg-canvas/72 dark:hover:bg-surface"
            >
              <Box className="h-4 w-4 shrink-0 text-matcha" aria-hidden="true" />
              <span className="whitespace-nowrap">{deskCta}</span>
            </Link>
          </div>

          <div
            data-hero-enter
            className="mt-7 border-t border-ink/15 pt-5 sm:mt-10 sm:pt-6"
          >
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-6">
              {proofItems.map((item, idx) => (
                <div key={item.value} className="min-w-0">
                  <dt className="flex items-baseline gap-2">
                    <span className="font-mono text-[10px] font-medium text-ink/70">
                      0{idx + 1}
                    </span>
                    <span className="font-display text-[0.95rem] font-medium tracking-[-0.01em] text-ink">
                      {item.value}
                    </span>
                  </dt>
                  <dd className="mt-1 pl-[1.4rem] text-xs leading-relaxed text-ink/80">
                    {item.label}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      <a
        href="#systems"
        aria-label={scrollCue.ariaLabel}
        className="craft-interactive absolute bottom-6 right-10 z-20 hidden min-h-[44px] items-center gap-3 rounded-full bg-canvas/75 px-4 py-2 font-mono text-[11px] font-medium tracking-[0.12em] text-ink/85 hover:bg-canvas/90 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-matcha lg:inline-flex xl:right-14 xl:bottom-8 [@media(max-height:700px)]:hidden"
      >
        <span className="uppercase">{scrollCue.label}</span>
        <span
          className="h-px w-8 bg-ink/40 transition-colors"
          aria-hidden="true"
        />
        <ArrowDown className="h-3.5 w-3.5 text-matcha" aria-hidden="true" />
      </a>
    </section>
  );
}

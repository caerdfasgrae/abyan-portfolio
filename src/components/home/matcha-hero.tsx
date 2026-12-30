import { ArrowDown, ArrowDownRight, Box, FileText } from "lucide-react";
import Link from "next/link";
import { MagneticCta } from "@/components/motion/magnetic-cta";
import { MatchaKomorebiLoader } from "@/components/three/matcha-komorebi-loader";
import type { Dictionary, Locale } from "@/i18n";
import { HeroCraftDeck } from "./hero-craft-deck";

interface ProofItem {
  value: string;
  label: string;
  href: string;
}

const HERO_PROOF_ITEMS: Record<Locale, ProofItem[]> = {
  en: [
    { value: "PT Softem", label: "Java 21 / Spring Boot Intern", href: "#experience" },
    { value: "PeDaS 2026", label: "1st Place National · APTIKOM × PANDI", href: "#honors" },
    { value: "Daily Apps & OSS", label: "CelenganKita · Arisu", href: "#systems" },
  ],
  id: [
    { value: "PT Softem", label: "Magang Java 21 / Spring Boot", href: "#experience" },
    { value: "PeDaS 2026", label: "Juara 1 Nasional · APTIKOM × PANDI", href: "#honors" },
    { value: "Aplikasi & OSS", label: "CelenganKita · Arisu MCP & YAML", href: "#systems" },
  ],
  ja: [
    { value: "PT Softem", label: "Java 21 / Spring Boot インターン", href: "#experience" },
    { value: "PeDaS 2026", label: "全国第1位 · APTIKOM × PANDI", href: "#honors" },
    { value: "個人開発・OSS", label: "CelenganKita · Arisu MCP / YAML", href: "#systems" },
  ],
};

const HERO_KICKER: Record<Locale, string> = {
  en: "01 / INTRO",
  id: "01 / PROFIL",
  ja: "01 / プロフィール",
};

const HERO_DESK_CTA: Record<Locale, string> = {
  en: "3D Desk",
  id: "Meja 3D",
  ja: "3Dデスク",
};

const HERO_SCROLL_CUE: Record<Locale, { label: string; ariaLabel: string }> = {
  en: { label: "Scroll", ariaLabel: "Scroll to featured projects" },
  id: { label: "Gulir", ariaLabel: "Gulir ke proyek utama" },
  ja: { label: "スクロール", ariaLabel: "主要プロジェクトへスクロール" },
};

const HERO_AVAILABILITY: Record<Locale, string> = {
  en: "IT Undergraduate (UNSADA · GPA 3.83) · Open to junior dev roles, internships & project collaborations",
  id: "Mahasiswa S1 TI (UNSADA · IPK 3,83) · Terbuka untuk peluang junior developer, magang & kolaborasi proyek",
  ja: "情報工学科在学中（UNSADA · GPA 3.83）· ジュニア開発・インターン・共同制作のご相談歓迎",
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

      <div className="relative z-20 mx-auto w-full max-w-6xl px-5 py-8 sm:px-10 sm:py-14 lg:px-12 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-10">
          {/* Left Editorial Intro Column */}
          <div className="min-w-0 lg:col-span-7">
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
              className="mt-4 text-balance font-display text-[1.9rem] font-medium leading-[1.12] tracking-[-0.025em] text-ink sm:mt-5 sm:text-5xl lg:text-[3.05rem]"
            >
              {dict.hero.headline}
            </h1>

            <p
              data-hero-enter
              className="mt-4 max-w-[54ch] text-sm leading-relaxed text-ink/85 sm:mt-5 sm:text-[1.03rem]"
            >
              {dict.hero.subheadline}
            </p>

            <p
              data-hero-enter
              className="mt-3.5 inline-flex max-w-2xl items-start gap-2 rounded-xl border border-hairline bg-canvas/85 px-3.5 py-2 font-mono text-[11px] leading-relaxed text-ink/85 backdrop-blur-xs sm:text-xs"
            >
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-matcha" aria-hidden="true" />
              <span>{availability}</span>
            </p>

            <div
              data-hero-enter
              className="mt-6 grid grid-cols-2 gap-2.5 sm:mt-7 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5"
            >
              <MagneticCta strength={2.5} className="col-span-2 block sm:inline-block">
                <a
                  href="#systems"
                  className="craft-interactive inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-matcha px-4 py-2.5 text-sm font-semibold text-on-matcha shadow-sm hover:bg-matcha-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-matcha sm:w-auto"
                >
                  <span>{dict.hero.primaryCta}</span>
                  <ArrowDownRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>
              </MagneticCta>
              <Link
                href={`/${locale}/resume`}
                className="craft-interactive inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-hairline bg-canvas/90 px-3.5 py-2.5 text-xs font-semibold text-ink hover:bg-rail focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-matcha sm:px-4 sm:text-sm"
              >
                <FileText className="h-4 w-4 shrink-0 text-matcha" aria-hidden="true" />
                <span className="whitespace-nowrap sm:hidden">{mobileResume}</span>
                <span className="hidden whitespace-nowrap sm:inline">{dict.hero.secondaryCta}</span>
              </Link>
              <Link
                href={`/${locale}/desk`}
                className="craft-interactive inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-matcha/55 bg-canvas/88 px-3.5 py-2.5 text-xs font-semibold text-ink shadow-xs hover:border-matcha hover:bg-rail focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-matcha sm:px-4 sm:text-sm dark:bg-canvas/72 dark:hover:bg-surface"
              >
                <Box className="h-4 w-4 shrink-0 text-matcha" aria-hidden="true" />
                <span className="whitespace-nowrap">{deskCta}</span>
              </Link>
            </div>

            <div
              data-hero-enter
              className="mt-7 border-t border-ink/15 pt-5 sm:mt-8 sm:pt-5"
            >
              <dl className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-4">
                {proofItems.map((item, idx) => (
                  <a
                    key={item.value}
                    href={item.href}
                    className="craft-interactive group block min-w-0 rounded-xl px-2 py-2 hover:bg-canvas/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-matcha"
                  >
                    <dt className="flex items-baseline gap-2">
                      <span className="font-mono text-[10px] font-medium text-ink/65">
                        0{idx + 1}
                      </span>
                      <span className="font-display text-[0.95rem] font-medium tracking-[-0.01em] text-ink group-hover:text-matcha">
                        {item.value}
                      </span>
                    </dt>
                    <dd className="mt-0.5 pl-[1.4rem] text-xs leading-relaxed text-ink/80">
                      {item.label}
                    </dd>
                  </a>
                ))}
              </dl>
            </div>
          </div>

          {/* Right Live Proof Preview Deck */}
          <div className="min-w-0 lg:col-span-5">
            <HeroCraftDeck locale={locale} />
          </div>
        </div>
      </div>

      <a
        href="#systems"
        aria-label={scrollCue.ariaLabel}
        className="craft-interactive absolute bottom-5 right-8 z-20 hidden min-h-[44px] items-center gap-3 rounded-full bg-canvas/75 px-4 py-2 font-mono text-[11px] font-medium tracking-[0.12em] text-ink/85 hover:bg-canvas/90 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-matcha xl:inline-flex [@media(max-height:700px)]:hidden"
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

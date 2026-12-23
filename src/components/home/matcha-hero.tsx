import { ArrowDownRight, FileText } from "lucide-react";
import Link from "next/link";
import { MagneticCta } from "@/components/motion/magnetic-cta";
import { MatchaTerraceLoader } from "@/components/three/matcha-terrace-loader";
import type { Dictionary, Locale } from "@/i18n";

export function MatchaHero({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  return (
    <section
      id="intro"
      className="relative flex min-h-[calc(100dvh-65px)] scroll-mt-[65px] items-center overflow-hidden border-b border-hairline bg-canvas lg:min-h-dvh lg:scroll-mt-0"
    >
      {/* Static subtle warm Komorebi corner wash (zero motion behind typography) */}
      <div
        aria-hidden="true"
        className="washi-hero-glow pointer-events-none absolute inset-0 z-0"
      />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-6 py-12 sm:px-10 sm:py-16 lg:px-12 lg:py-20">
        <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1.16fr)_minmax(0,1fr)] lg:gap-10">
          {/* Left Column: 100% Still Editorial Reading Zone */}
          <div>
            <p className="font-mono text-xs font-medium text-matcha">
              {dict.hero.locationLine}
            </p>

            <h1 className="mt-5 font-display text-3xl font-medium leading-[1.14] tracking-[-0.02em] text-ink sm:text-5xl lg:text-[3.05rem]">
              {dict.hero.headline}
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
              {dict.hero.subheadline}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <MagneticCta strength={3.5}>
                <a
                  href="#systems"
                  className="craft-interactive inline-flex min-h-[44px] items-center gap-2 rounded-full bg-matcha px-5 py-2.5 text-sm font-semibold text-on-matcha shadow-sm hover:bg-matcha-hover"
                >
                  <span>{dict.hero.primaryCta}</span>
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </MagneticCta>
              <Link
                href={`/${locale}/resume`}
                className="craft-interactive inline-flex min-h-[44px] items-center gap-2 rounded-full border border-hairline bg-surface px-5 py-2.5 text-sm font-semibold text-ink hover:bg-rail"
              >
                <FileText className="h-4 w-4 text-matcha" aria-hidden="true" />
                <span>{dict.hero.secondaryCta}</span>
              </Link>
            </div>
          </div>

          {/* Right Column: Isolated Feathered 3D Matcha Topographic Stage */}
          <div className="relative">
            <div className="relative h-[260px] w-full sm:h-[320px] lg:h-[440px]">
              <MatchaTerraceLoader ariaLabel={dict.hero.sceneCaption} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

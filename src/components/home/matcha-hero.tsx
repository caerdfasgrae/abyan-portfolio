import { ArrowDownRight, FileText } from "lucide-react";
import Link from "next/link";
import { MatchaRainLoader } from "@/components/three/matcha-rain-loader";
import type { Dictionary, Locale } from "@/i18n";

export function MatchaHero({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  return (
    <section
      id="intro"
      className="relative flex min-h-[calc(100dvh-65px)] scroll-mt-[65px] items-center overflow-hidden bg-canvas lg:min-h-dvh lg:scroll-mt-0"
    >
      <MatchaRainLoader ariaLabel={dict.hero.sceneCaption} />

      <div className="relative z-20 mx-auto w-full max-w-5xl px-6 py-12 sm:px-10 sm:py-16 lg:px-14 lg:py-20">
        <div className="max-w-3xl">
          <p
            data-hero-reveal
            className="font-mono text-xs font-medium text-matcha"
          >
            {dict.hero.locationLine}
          </p>

          <h1
            data-hero-reveal
            className="mt-5 font-display text-3xl font-medium leading-[1.14] tracking-[-0.02em] text-ink sm:text-5xl lg:text-[3.35rem]"
          >
            {dict.hero.headline}
          </h1>

          <p
            data-hero-reveal
            className="mt-6 max-w-2xl text-base leading-relaxed text-ink/85 sm:text-lg"
          >
            {dict.hero.subheadline}
          </p>

          <div
            data-hero-reveal
            className="mt-9 flex flex-wrap items-center gap-3"
          >
            <a
              href="#systems"
              className="craft-interactive inline-flex min-h-[44px] items-center gap-2 rounded-full bg-matcha px-6 py-2.5 text-sm font-semibold text-on-matcha hover:bg-matcha-hover"
            >
              <span>{dict.hero.primaryCta}</span>
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <Link
              href={`/${locale}/resume`}
              className="craft-interactive inline-flex min-h-[44px] items-center gap-2 rounded-full border border-hairline bg-canvas/85 px-5 py-2.5 text-sm font-semibold text-ink hover:bg-rail"
            >
              <FileText className="h-4 w-4 text-matcha" aria-hidden="true" />
              <span>{dict.hero.secondaryCta}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Subtle interactive breeze/mist cue on desktop hover-capable screens */}
      <p
        aria-hidden="true"
        className="pointer-events-none absolute right-6 bottom-5 z-10 hidden rounded-full border border-hairline/70 bg-canvas/75 px-3 py-1 font-mono text-[11px] text-muted lg:block"
      >
        {dict.hero.sceneHint}
      </p>
    </section>
  );
}

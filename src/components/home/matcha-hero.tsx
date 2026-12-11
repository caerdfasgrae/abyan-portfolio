import { ArrowDownRight, FileText } from "lucide-react";
import Link from "next/link";
import { MatchaRainLoader } from "@/components/three/matcha-rain-loader";
import type { Dictionary, Locale } from "@/i18n";

export function MatchaHero({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  return (
    <section id="intro" className="scroll-mt-20">
      <div className="mx-auto max-w-5xl px-6 pt-12 pb-16 sm:px-10 sm:pt-16 sm:pb-20 lg:px-14">
        <p className="font-mono text-xs text-matcha">
          {dict.hero.locationLine}
        </p>

        <h1 className="mt-5 max-w-3xl font-display text-3xl font-medium leading-[1.14] tracking-[-0.02em] text-ink sm:text-5xl lg:text-[3.15rem]">
          {dict.hero.headline}
        </h1>

        <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
          {dict.hero.subheadline}
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <a
            href="#systems"
            className="craft-interactive inline-flex min-h-[44px] items-center gap-2 rounded-full bg-matcha px-6 py-2.5 text-sm font-semibold text-on-matcha hover:bg-matcha-hover"
          >
            <span>{dict.hero.primaryCta}</span>
            <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
          </a>
          <Link
            href={`/${locale}/resume`}
            className="craft-interactive inline-flex min-h-[44px] items-center gap-2 rounded-full border border-hairline px-5 py-2.5 text-sm font-semibold text-ink hover:bg-rail"
          >
            <FileText className="h-4 w-4 text-matcha" aria-hidden="true" />
            <span>{dict.hero.secondaryCta}</span>
          </Link>
        </div>

        <div className="mt-12">
          <MatchaRainLoader
            caption={dict.hero.sceneCaption}
            hint={dict.hero.sceneHint}
            reducedLabel={dict.hero.sceneReducedLabel}
          />
        </div>
      </div>
    </section>
  );
}

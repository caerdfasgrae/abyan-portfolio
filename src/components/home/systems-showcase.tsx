import { ArrowDownRight, ArrowRight, ArrowUpRight, Box, ChevronDown, GitBranch, Lock } from "lucide-react";
import Link from "next/link";
import { CASE_STUDIES } from "@/data/projects";
import type { Dictionary, Locale } from "@/i18n";
import { ArisuWatchShowcase } from "./arisu-watch-showcase";
import { ChanghongArShowcase } from "./changhong-ar-showcase";
import { ArisuDevicePreview, CelenganDevicePreview } from "./device-art";
import { GallerySpotlightBand } from "./gallery-spotlight-band";
import { SpringBootApiPreview } from "./springboot-api-preview";

const SECTION_META: Record<
  Locale,
  {
    indexLabel: string;
    earlierIndexLabel: string;
    highlightsLabel: string;
    architectureCta: string;
    archNoteLabel: string;
    openFlow3d: string;
  }
> = {
  en: {
    indexLabel: "02 / FEATURED SYSTEMS",
    earlierIndexLabel: "MORE BUILDS",
    highlightsLabel: "Problem & how I built it",
    architectureCta: "Interactive flow",
    archNoteLabel: "How it works",
    openFlow3d: "See flow in 3D Monitor",
  },
  id: {
    indexLabel: "02 / SISTEM UNGGULAN",
    earlierIndexLabel: "KARYA LAINNYA",
    highlightsLabel: "Masalah & cara bikinnya",
    architectureCta: "Diagram alur",
    archNoteLabel: "Cara kerja singkat",
    openFlow3d: "Lihat alur di Monitor 3D",
  },
  ja: {
    indexLabel: "02 / 主要システム",
    earlierIndexLabel: "その他の制作",
    highlightsLabel: "課題と作った工夫",
    architectureCta: "構成図を見る",
    archNoteLabel: "しくみのメモ",
    openFlow3d: "3Dモニターで構成を見る",
  },
};

export function SystemsShowcase({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const meta = SECTION_META[locale];

  return (
    <GallerySpotlightBand
      id="systems"
      className="scroll-mt-[74px] bg-stage text-stage-ink lg:scroll-mt-0"
    >
      <div className="mx-auto w-full max-w-5xl px-5 py-12 sm:px-10 sm:py-24 lg:px-14 lg:py-28">
        <div
          data-scroll-reveal
          className="grid gap-6 border-b border-stage-hairline pb-8 sm:pb-10 lg:grid-cols-12 lg:items-end lg:gap-10"
        >
          <div className="lg:col-span-7">
            <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-stage-matcha font-tabular">
              {meta.indexLabel}
            </p>
            <h2 className="mt-3 font-display text-3xl leading-[1.08] sm:text-5xl">
              {dict.work.sectionTitle}
            </h2>
          </div>

          <div className="lg:col-span-5 lg:pb-1">
            <p className="text-sm leading-relaxed text-stage-muted sm:text-[15px]">
              {dict.work.sectionSubtitle}
            </p>
          </div>
        </div>

        <div className="divide-y divide-stage-hairline">
          {CASE_STUDIES.map((project, index) => {
            const isEven = index % 2 === 1;
            const highlights = project.engineeringHighlights[locale];
            return (
              <article
                key={project.slug}
                id={`project-${project.slug}`}
                data-scroll-reveal
                className="grid scroll-mt-[84px] gap-8 py-10 sm:gap-10 sm:py-16 lg:scroll-mt-8 lg:grid-cols-12 lg:items-center lg:gap-14"
              >
                <div
                  className={
                    isEven
                      ? "space-y-4 lg:order-2 lg:col-span-6"
                      : "space-y-4 lg:col-span-6"
                  }
                >
                  <p className="font-mono text-xs tracking-[0.06em] text-stage-matcha font-tabular">
                    {project.indexNumber} · {project.year}
                  </p>

                  <h3 className="font-display text-3xl sm:text-4xl">
                    <Link
                      href={`/${locale}/work/${project.slug}`}
                      className="craft-interactive hover:text-stage-matcha"
                    >
                      {project.title[locale]}
                    </Link>
                  </h3>

                  <p className="text-sm font-medium text-stage-matcha">
                    {project.tagline[locale]}
                  </p>

                  <p className="text-sm leading-relaxed text-stage-muted sm:text-base">
                    {project.summary[locale]}
                  </p>

                  <div className="rounded-xl border border-stage-hairline/90 bg-stage-subtle/45 p-3.5">
                    <p className="font-mono text-[10px] font-semibold tracking-[0.12em] uppercase text-stage-matcha">
                      {meta.highlightsLabel}
                    </p>
                    <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-stage-muted">
                      {highlights.map((note, noteIdx) => (
                        <li key={note} className="flex items-start gap-2">
                          <span className="mt-0.5 shrink-0 font-mono text-[10px] font-semibold text-stage-matcha font-tabular">
                            0{noteIdx + 1}
                          </span>
                          <span>{note}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {project.hasWipNotice && project.wipNotice ? (
                    <p className="border-l-2 border-stage-camellia pl-3.5 text-xs leading-relaxed text-stage-muted">
                      {project.wipNotice[locale]}
                    </p>
                  ) : null}

                  <ul aria-label={`${project.title[locale]} stack`} className="flex flex-wrap gap-1.5 pt-1">
                    {project.stack.map((tech) => (
                      <li key={tech} className="rounded-md border border-stage-hairline bg-stage-subtle/60 px-2.5 py-1 font-mono text-[10.5px] leading-none text-stage-muted">
                        {tech}
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-3">
                    <Link
                      href={`/${locale}/work/${project.slug}`}
                      className="craft-interactive inline-flex min-h-[44px] items-center gap-2 rounded-full bg-stage-matcha px-5 py-2 text-sm font-semibold text-[#132322] hover:opacity-90"
                    >
                      <span>{dict.work.readStory}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>

                    {project.publicRepos.length > 0 ? (
                      project.publicRepos.map((repo) => (
                        <a
                          key={repo.url}
                          href={repo.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="craft-interactive group inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs font-medium text-stage-muted hover:text-stage-ink"
                        >
                          <span>{repo.label}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                        </a>
                      ))
                    ) : (
                      <>
                        <Link
                          href={`/${locale}/work/${project.slug}#architecture`}
                          className="craft-interactive group inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-stage-hairline bg-stage-subtle/60 px-4 py-2 font-mono text-xs font-medium text-stage-ink hover:border-stage-matcha hover:text-stage-matcha"
                        >
                          <GitBranch className="h-3.5 w-3.5 text-stage-matcha" aria-hidden="true" />
                          <span>{meta.architectureCta}</span>
                        </Link>
                        <a
                          href={`mailto:abyannz2003@gmail.com?subject=${encodeURIComponent(`Demo request: ${project.title.en}`)}`}
                          className="craft-interactive group inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs text-stage-muted hover:text-stage-matcha"
                        >
                          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{dict.work.privateDemoCta}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                        </a>
                      </>
                    )}
                  </div>
                </div>

                <div className={isEven ? "lg:order-1 lg:col-span-6" : "lg:col-span-6"}>
                  {project.deviceKind === "phone" ? (
                    <CelenganDevicePreview locale={locale} />
                  ) : (
                    <ArisuDevicePreview locale={locale} />
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {/* Earlier AR & Backend Builds — Each enriched with interactive proof */}
        <div data-scroll-reveal className="mt-8 border-t border-stage-hairline pt-14">
          <div className="max-w-2xl">
            <p className="font-mono text-[10.5px] font-semibold tracking-[0.14em] text-stage-matcha">{meta.earlierIndexLabel}</p>
            <h3 className="mt-1.5 font-display text-2xl text-stage-ink sm:text-3xl">{dict.work.archiveTitle}</h3>
            <p className="mt-2 text-sm leading-relaxed text-stage-muted">{dict.work.archiveSubtitle}</p>
          </div>

          <div data-stagger-group className="mt-8 grid gap-6 md:grid-cols-2">
            {dict.work.archiveItems.map((item) => {
              const flowchartId =
                item.id === "changhong-ar"
                  ? "changhong-ar"
                  : item.id === "arisu-watch"
                    ? "arisu-watch"
                    : "springboot-api";
              const isDeskLink = item.actionHref?.startsWith("/desk") ?? false;
              return (
              <article
                key={item.id}
                data-stagger-item
                className={`flex flex-col justify-between gap-5 rounded-2xl border border-stage-hairline/70 bg-stage-subtle/60 p-5 sm:p-6 ${
                  item.id === "arisu-watch" ? "md:col-span-2" : ""
                }`}
              >
                <div className="space-y-4">
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-stage-matcha font-tabular">
                        {item.indexNumber} · {item.year} · {item.category}
                      </span>
                      <span className="rounded-full border border-stage-hairline bg-stage/60 px-2.5 py-0.5 font-mono text-[10px] text-stage-muted">
                        {item.badge}
                      </span>
                    </div>
                    <h4 className="font-display text-xl leading-snug text-stage-ink">{item.title}</h4>
                    <p className="text-xs leading-relaxed text-stage-muted sm:text-sm">{item.summary}</p>
                  </div>

                  {item.id === "changhong-ar" && item.imageSrc ? (
                    <ChanghongArShowcase
                      locale={locale}
                      imageSrc={item.imageSrc}
                      imageAlt={item.imageAlt ?? item.title}
                    />
                  ) : item.id === "arisu-watch" ? (
                    <ArisuWatchShowcase locale={locale} />
                  ) : (
                    <SpringBootApiPreview locale={locale} />
                  )}

                  {item.architectureNote ? (
                    <details className="group rounded-xl border border-stage-hairline/80 bg-stage/50 px-3.5 py-2.5">
                      <summary className="flex min-h-[32px] cursor-pointer list-none items-center justify-between gap-2 font-mono text-[11px] font-medium text-stage-ink marker:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stage-matcha">
                        <span className="text-stage-matcha">{meta.archNoteLabel}</span>
                        <ChevronDown className="h-3.5 w-3.5 text-stage-muted transition-transform duration-150 group-open:rotate-180" aria-hidden="true" />
                      </summary>
                      <p className="mt-2 border-t border-stage-hairline/70 pt-2 text-xs leading-relaxed text-stage-muted">
                        {item.architectureNote}
                      </p>
                    </details>
                  ) : null}
                </div>

                <div className="space-y-3 border-t border-stage-hairline/80 pt-3.5">
                  <ul className="flex flex-wrap gap-1.5">
                    {item.stack.map((tech) => (
                      <li key={tech} className="rounded-md bg-stage/65 px-2 py-0.5 font-mono text-[10px] leading-snug text-stage-muted">
                        {tech}
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link
                      href={`/${locale}/desk?focus=DESK_MONITOR_ARISU&tab=architecture&project=${flowchartId}`}
                      className="craft-interactive inline-flex min-h-[44px] items-center gap-1.5 font-mono text-[11px] text-stage-muted hover:text-stage-matcha"
                    >
                      <Box className="h-3.5 w-3.5 shrink-0 text-stage-matcha" aria-hidden="true" />
                      <span>{meta.openFlow3d}</span>
                    </Link>

                    {item.actionHref && item.actionLabel ? (
                      isDeskLink ? (
                        <Link
                          href={`/${locale}${item.actionHref}`}
                          className="craft-interactive group inline-flex min-h-[44px] shrink-0 items-center gap-1 font-mono text-[11px] font-medium text-stage-matcha hover:text-stage-ink"
                        >
                          <span>{item.actionLabel}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                        </Link>
                      ) : (
                        <a
                          href={item.actionHref}
                          className="craft-interactive group inline-flex min-h-[44px] shrink-0 items-center gap-1 font-mono text-[11px] font-medium text-stage-matcha hover:text-stage-ink"
                        >
                          <span>{item.actionLabel}</span>
                          <ArrowDownRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:translate-y-0.5" aria-hidden="true" />
                        </a>
                      )
                    ) : null}
                  </div>
                </div>
              </article>
              );
            })}
          </div>
        </div>
      </div>
    </GallerySpotlightBand>
  );
}

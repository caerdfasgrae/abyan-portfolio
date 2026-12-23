import { ArrowUpRight, Lock, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { CASE_STUDIES } from "@/data/projects";
import type { Dictionary, Locale } from "@/i18n";
import { ArisuDevicePreview, CelenganDevicePreview } from "./device-art";
import { GallerySpotlightBand } from "./gallery-spotlight-band";

export function SystemsShowcase({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  return (
    <GallerySpotlightBand
      id="systems"
      className="scroll-mt-[65px] bg-stage text-stage-ink lg:scroll-mt-0"
    >
      <div className="mx-auto w-full max-w-5xl px-6 py-16 sm:px-10 sm:py-20 lg:px-14 lg:py-24">
        <div
          data-scroll-reveal
          className="max-w-2xl border-b border-stage-hairline pb-8"
        >
          <h2 className="font-display text-3xl leading-tight sm:text-5xl">
            {dict.work.sectionTitle}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-stage-muted sm:text-base">
            {dict.work.sectionSubtitle}
          </p>
        </div>

        <div className="divide-y divide-stage-hairline">
          {CASE_STUDIES.map((project, index) => {
            const isEven = index % 2 === 1;
            return (
              <article
                key={project.slug}
                data-scroll-reveal
                className="grid gap-10 py-14 lg:grid-cols-12 lg:items-center lg:gap-12"
              >
                <div
                  className={
                    isEven
                      ? "space-y-4 lg:order-2 lg:col-span-6"
                      : "space-y-4 lg:col-span-6"
                  }
                >
                  <p className="font-mono text-xs text-stage-matcha font-tabular">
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

                  {project.hasWipNotice && project.wipNotice ? (
                    <p className="border-l-2 border-stage-camellia pl-3.5 text-xs leading-relaxed text-stage-muted">
                      {project.wipNotice[locale]}
                    </p>
                  ) : null}

                  <p className="pt-1 font-mono text-xs text-stage-muted">
                    {project.stack.join(" · ")}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2">
                    <Link
                      href={`/${locale}/work/${project.slug}`}
                      className="craft-interactive inline-flex min-h-[44px] items-center gap-2 rounded-full bg-stage-matcha px-5 py-2 text-sm font-semibold text-[#132322] hover:opacity-90"
                    >
                      <span>{dict.work.readStory}</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </Link>

                    {project.publicRepos.length > 0 ? (
                      project.publicRepos.map((repo) => (
                        <a
                          key={repo.url}
                          href={repo.url}
                          target="_blank"
                          rel="noreferrer"
                          className="craft-interactive group inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs font-medium text-stage-muted hover:text-stage-ink"
                        >
                          <span>{repo.label}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                        </a>
                      ))
                    ) : (
                      <a
                        href={`mailto:abyannz2003@gmail.com?subject=${encodeURIComponent(`Demo request: ${project.title.en}`)}`}
                        className="craft-interactive group inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs text-stage-muted hover:text-stage-matcha"
                      >
                        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{dict.work.privateDemoCta}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>

                <div className={isEven ? "lg:order-1 lg:col-span-6" : "lg:col-span-6"}>
                  {project.deviceKind === "phone" ? (
                    <CelenganDevicePreview locale={locale} />
                  ) : (
                    <ArisuDevicePreview />
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {/* Self-Hosted Selected Earlier Builds Strip (Zero unstable external links) */}
        <div
          data-scroll-reveal
          className="mt-6 border-t border-stage-hairline pt-12"
        >
          <div className="max-w-2xl">
            <h3 className="font-mono text-xs font-semibold text-stage-matcha">
              {dict.work.archiveTitle}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-stage-muted">
              {dict.work.archiveSubtitle}
            </p>
          </div>

          <div
            data-stagger-group
            className="mt-7 grid gap-6 md:grid-cols-2"
          >
            {dict.work.archiveItems.map((item) => (
              <article
                key={item.id}
                data-stagger-item
                className="flex flex-col justify-between gap-5 rounded-2xl border border-stage-hairline bg-stage-subtle/60 p-5 sm:p-6"
              >
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                  {item.imageSrc ? (
                    <div className="mx-auto w-[108px] shrink-0 overflow-hidden rounded-xl border border-stage-hairline bg-[#0a1312] p-1 shadow-sm sm:mx-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.imageSrc}
                        alt={item.imageAlt ?? item.title}
                        width={374}
                        height={846}
                        loading="lazy"
                        className="h-[205px] w-full rounded-lg object-cover object-center"
                      />
                    </div>
                  ) : null}

                  <div className="min-w-0 flex-1 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-stage-matcha font-tabular">
                        {item.indexNumber} · {item.year} · {item.category}
                      </span>
                      <span className="rounded-full border border-stage-hairline px-2.5 py-0.5 font-mono text-[10px] text-stage-muted">
                        {item.badge}
                      </span>
                    </div>

                    <h4 className="font-display text-xl leading-snug text-stage-ink">
                      {item.title}
                    </h4>

                    <p className="text-xs leading-relaxed text-stage-muted sm:text-sm">
                      {item.summary}
                    </p>

                    {item.architectureFlow && item.architectureFlow.length > 0 ? (
                      <div className="rounded-xl border border-stage-hairline/90 bg-[#0d1918] p-3.5">
                        <div className="flex items-center gap-1.5 font-mono text-[11px] text-stage-matcha">
                          <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{item.category}</span>
                        </div>
                        <ol className="mt-2.5 space-y-1.5 font-mono text-[11px] text-stage-ink/90">
                          {item.architectureFlow.map((step, idx) => (
                            <li key={step} className="flex items-center gap-2">
                              <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-stage-matcha/40 text-[10px] text-stage-matcha font-tabular">
                                {idx + 1}
                              </span>
                              <span className="truncate">{step}</span>
                            </li>
                          ))}
                        </ol>
                      </div>
                    ) : null}
                  </div>
                </div>

                <p className="border-t border-stage-hairline/80 pt-3 font-mono text-[11px] text-stage-muted">
                  {item.stack.join(" · ")}
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </GallerySpotlightBand>
  );
}

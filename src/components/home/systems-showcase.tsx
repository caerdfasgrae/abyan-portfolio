import { ArrowUpRight, Lock, Mail } from "lucide-react";
import Link from "next/link";
import { CASE_STUDIES } from "@/data/projects";
import type { Dictionary, Locale } from "@/i18n";
import { ArisuDevicePreview, CelenganDevicePreview } from "./device-art";

export function SystemsShowcase({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  return (
    <section
      id="systems"
      className="flex min-h-[calc(100dvh-65px)] scroll-mt-[65px] flex-col justify-center bg-stage text-stage-ink lg:min-h-dvh lg:scroll-mt-0"
    >
      <div className="mx-auto w-full max-w-5xl px-6 py-12 sm:px-10 sm:py-16 lg:px-14 lg:py-16">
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
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-xs text-stage-matcha font-tabular">
                      {project.indexNumber} · {project.year}
                    </span>
                    {project.hasWipNotice ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-stage-camellia/50 bg-stage-camellia/10 px-2.5 py-0.5 font-mono text-[11px] text-stage-camellia">
                        <span className="h-1.5 w-1.5 rounded-full bg-stage-camellia" aria-hidden="true" />
                        <span>{dict.work.inDevelopmentBadge}</span>
                      </span>
                    ) : null}
                  </div>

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
                          className="craft-interactive inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs font-medium text-stage-muted hover:text-stage-ink"
                        >
                          <span>{repo.label}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      ))
                    ) : (
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs text-stage-muted">
                          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{dict.work.privateRepoNote}</span>
                        </span>
                        <a
                          href={`mailto:abyannz2003@gmail.com?subject=${encodeURIComponent(`Demo request: ${project.title.en}`)}`}
                          className="craft-interactive inline-flex min-h-[44px] items-center gap-1.5 text-xs font-medium text-stage-matcha hover:text-stage-ink"
                        >
                          <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{dict.work.requestDemo}</span>
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                <div
                  data-stage-parallax
                  className={
                    isEven ? "lg:order-1 lg:col-span-6" : "lg:col-span-6"
                  }
                >
                  {project.deviceKind === "phone" ? (
                    <CelenganDevicePreview locale={locale} />
                  ) : (
                    <ArisuDevicePreview wipLabel={dict.work.inDevelopmentBadge} />
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

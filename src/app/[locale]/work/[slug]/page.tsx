import { ArrowLeft, ArrowRight, ArrowUpRight, Lock } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArisuDevicePreview, CelenganDevicePreview } from "@/components/home/device-art";
import { ArchitectureExplorer } from "@/components/interactive/architecture-explorer";
import { CASE_STUDIES, getCaseStudyBySlug } from "@/data/projects";
import { getDictionary, isLocale, LOCALES } from "@/i18n";

export function generateStaticParams() {
  const params: Array<{ locale: string; slug: string }> = [];
  for (const locale of LOCALES) {
    for (const project of CASE_STUDIES) {
      params.push({ locale, slug: project.slug });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const project = getCaseStudyBySlug(slug);
  if (!project) return {};

  return {
    title: project.title[locale],
    description: project.summary[locale],
    alternates: {
      canonical: `/${locale}/work/${slug}`,
      languages: {
        en: `/en/work/${slug}`,
        ja: `/ja/work/${slug}`,
        id: `/id/work/${slug}`,
      },
    },
    openGraph: {
      title: `${project.title[locale]} | Abyan Nandana Zachary`,
      description: project.summary[locale],
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.title[locale]} | Abyan Nandana Zachary`,
      description: project.summary[locale],
    },
  };
}

export default async function CaseStudyDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();

  const project = getCaseStudyBySlug(slug);
  if (!project) notFound();

  const dict = getDictionary(locale);
  const currentIdx = CASE_STUDIES.findIndex((item) => item.slug === slug);
  const nextProject = CASE_STUDIES[(currentIdx + 1) % CASE_STUDIES.length];

  return (
    <article className="bg-canvas">
      <div className="border-b border-stage-hairline bg-stage text-stage-ink">
        <div className="mx-auto max-w-5xl px-6 pt-10 pb-16 sm:px-10 sm:pb-20 lg:px-14">
          <Link
            href={`/${locale}#systems`}
            className="craft-interactive inline-flex min-h-[44px] items-center gap-2 font-mono text-xs text-stage-muted hover:text-stage-matcha"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{dict.caseStudy.backToWork}</span>
          </Link>

          <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
            <div className="space-y-4 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-full border border-stage-matcha/40 bg-stage-subtle/80 px-3 py-1 font-mono text-[11px] font-semibold tracking-[0.06em] text-stage-matcha font-tabular">
                  {project.indexNumber} · {project.year}
                </span>
              </div>
              <h1 className="font-display text-4xl leading-[1.08] sm:text-5xl">
                {project.title[locale]}
              </h1>
              <p className="text-base font-medium text-stage-matcha">
                {project.tagline[locale]}
              </p>
              <p className="text-sm leading-relaxed text-stage-muted sm:text-base">
                {project.summary[locale]}
              </p>
              <ul
                aria-label={`${project.title[locale]} stack`}
                className="flex flex-wrap gap-1.5 pt-1"
              >
                {project.stack.map((tech) => (
                  <li
                    key={tech}
                    className="rounded-md border border-stage-hairline bg-stage-subtle/60 px-2.5 py-1 font-mono text-[10.5px] leading-none text-stage-muted"
                  >
                    {tech}
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap items-center gap-3 pt-3">
                {project.publicRepos.length > 0 ? (
                  project.publicRepos.map((repo, idx) => (
                    <a
                      key={repo.url}
                      href={repo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={
                        idx === 0
                          ? "craft-interactive inline-flex min-h-[44px] items-center gap-2 rounded-full bg-stage-matcha px-5 py-2 text-sm font-semibold text-[#132322] hover:opacity-90"
                          : "craft-interactive inline-flex min-h-[44px] items-center gap-2 rounded-full border border-stage-hairline px-5 py-2 font-mono text-xs font-medium text-stage-ink hover:border-stage-matcha hover:text-stage-matcha"
                      }
                    >
                      <span>{repo.label}</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  ))
                ) : (
                  <a
                    href={`mailto:abyannz2003@gmail.com?subject=${encodeURIComponent(`Demo request: ${project.title.en}`)}`}
                    className="craft-interactive inline-flex min-h-[44px] items-center gap-2 rounded-full bg-stage-matcha px-5 py-2 text-sm font-semibold text-[#132322] hover:opacity-90"
                  >
                    <Lock className="h-4 w-4" aria-hidden="true" />
                    <span>{dict.work.privateDemoCta}</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>

            <div className="lg:col-span-5">
              {project.deviceKind === "phone" ? (
                <CelenganDevicePreview locale={locale} />
              ) : (
                <ArisuDevicePreview locale={locale} />
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-6 py-16 sm:px-10 lg:px-14">
        {project.hasWipNotice && project.wipNotice ? (
          <div className="mb-12 rounded-r-xl border-l-2 border-camellia bg-rail/70 py-4 pr-5 pl-5">
            <p className="font-mono text-xs font-semibold text-camellia">
              {dict.caseStudy.wipCalloutTitle}
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-ink">
              {project.wipNotice[locale]}
            </p>
          </div>
        ) : null}

        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl text-ink sm:text-[26px]">
              {dict.caseStudy.storyHeading}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
              {project.story[locale]}
            </p>
          </div>

          <div className="lg:col-span-7">
            <h2 className="font-display text-2xl text-ink sm:text-[26px]">
              {dict.caseStudy.capabilitiesHeading}
            </h2>
            <ol className="mt-4 divide-y divide-hairline border-y border-hairline text-sm leading-relaxed text-ink">
              {project.capabilities[locale].map((item, idx) => (
                <li key={item} className="flex items-start gap-4 py-3.5">
                  <span className="mt-0.5 shrink-0 font-mono text-[11px] font-semibold text-matcha font-tabular">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <section id="architecture" className="mt-16 scroll-mt-20 border-t border-hairline pt-12">
          <h2 className="mb-6 font-display text-2xl text-ink sm:text-3xl">
            {dict.caseStudy.architectureHeading}
          </h2>
          <ArchitectureExplorer locale={locale} dict={dict} project={project} />
        </section>

        {nextProject ? (
          <nav
            aria-label={dict.caseStudy.nextProjectLabel}
            className="mt-16"
          >
            <Link
              href={`/${locale}/work/${nextProject.slug}`}
              className="craft-interactive group flex flex-col justify-between gap-4 rounded-2xl border border-hairline bg-surface p-6 hover:border-matcha/50 hover:bg-rail/40 sm:flex-row sm:items-center sm:p-8"
            >
              <div className="space-y-1.5">
                <p className="font-mono text-[11px] font-semibold tracking-[0.1em] text-matcha font-tabular">
                  {dict.caseStudy.nextProjectLabel} · {nextProject.indexNumber}
                </p>
                <p className="font-display text-2xl text-ink transition-colors group-hover:text-matcha sm:text-3xl">
                  {nextProject.title[locale]}
                </p>
                <p className="text-sm text-muted">
                  {nextProject.tagline[locale]}
                </p>
              </div>
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-hairline bg-canvas text-ink transition-transform duration-150 group-hover:translate-x-1 group-hover:border-matcha/60 group-hover:text-matcha">
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </span>
            </Link>
          </nav>
        ) : null}
      </div>
    </article>
  );
}

import { ArrowLeft, ArrowRight, ArrowUpRight, Lock, Mail } from "lucide-react";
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
      <div className="bg-stage text-stage-ink">
        <div className="mx-auto max-w-5xl px-6 pt-10 pb-14 sm:px-10 lg:px-14">
          <Link
            href={`/${locale}#systems`}
            className="craft-interactive inline-flex min-h-[44px] items-center gap-2 font-mono text-xs text-stage-muted hover:text-stage-matcha"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{dict.caseStudy.backToWork}</span>
          </Link>

          <div className="mt-6 grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="space-y-4 lg:col-span-7">
              <p className="font-mono text-xs text-stage-matcha font-tabular">
                {project.indexNumber} · {project.year}
              </p>
              <h1 className="font-display text-4xl leading-tight sm:text-5xl">
                {project.title[locale]}
              </h1>
              <p className="text-base text-stage-matcha">
                {project.tagline[locale]}
              </p>
              <p className="text-sm leading-relaxed text-stage-muted sm:text-base">
                {project.summary[locale]}
              </p>
              <p className="pt-1 font-mono text-xs text-stage-muted">
                {project.stack.join(" · ")}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                {project.publicRepos.length > 0 ? (
                  project.publicRepos.map((repo, idx) => (
                    <a
                      key={repo.url}
                      href={repo.url}
                      target="_blank"
                      rel="noreferrer"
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
                  <>
                    <span className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-stage-hairline px-4 py-2 font-mono text-xs text-stage-muted">
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{dict.work.privateRepoNote}</span>
                    </span>
                    <a
                      href={`mailto:abyannz2003@gmail.com?subject=${encodeURIComponent(`Demo request: ${project.title.en}`)}`}
                      className="craft-interactive inline-flex min-h-[44px] items-center gap-2 rounded-full bg-stage-matcha px-5 py-2 text-sm font-semibold text-[#132322] hover:opacity-90"
                    >
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      <span>{dict.work.requestDemo}</span>
                    </a>
                  </>
                )}
              </div>
            </div>

            <div className="lg:col-span-5">
              {project.deviceKind === "phone" ? (
                <CelenganDevicePreview locale={locale} />
              ) : (
                <ArisuDevicePreview wipLabel={dict.work.inDevelopmentBadge} />
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-6 py-14 sm:px-10 lg:px-14">
        {project.hasWipNotice && project.wipNotice ? (
          <div className="mb-12 border-l-2 border-camellia bg-rail/70 py-4 pr-5 pl-5">
            <p className="font-mono text-xs font-semibold text-camellia">
              {dict.caseStudy.wipCalloutTitle}
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-ink">
              {project.wipNotice[locale]}
            </p>
          </div>
        ) : null}

        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl text-ink">
              {dict.caseStudy.storyHeading}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              {project.story[locale]}
            </p>
          </div>

          <div className="lg:col-span-7">
            <h2 className="font-display text-2xl text-ink">
              {dict.caseStudy.capabilitiesHeading}
            </h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-ink">
              {project.capabilities[locale].map((item) => (
                <li key={item} className="flex gap-3">
                  <span
                    className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-matcha"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <section className="mt-14 border-t border-hairline pt-12">
          <h2 className="mb-5 font-display text-2xl text-ink sm:text-3xl">
            {dict.caseStudy.architectureHeading}
          </h2>
          <ArchitectureExplorer locale={locale} dict={dict} project={project} />
        </section>

        {nextProject ? (
          <nav
            aria-label={dict.caseStudy.nextProjectLabel}
            className="mt-14 border-t border-hairline pt-8"
          >
            <p className="font-mono text-xs text-muted">
              {dict.caseStudy.nextProjectLabel}
            </p>
            <Link
              href={`/${locale}/work/${nextProject.slug}`}
              className="craft-interactive mt-2 inline-flex min-h-[44px] items-center gap-2 font-display text-2xl text-ink hover:text-matcha sm:text-3xl"
            >
              <span>
                {nextProject.indexNumber} — {nextProject.title[locale]}
              </span>
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
          </nav>
        ) : null}
      </div>
    </article>
  );
}

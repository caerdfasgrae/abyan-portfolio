import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2, Shield } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArchitectureExplorer } from "@/components/interactive/architecture-explorer";
import { BenchmarkVisualizer } from "@/components/interactive/benchmark-visualizer";
import { getRepoEvidence } from "@/data/evidence";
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
  const repoEvidence = project.repoEvidenceKey
    ? getRepoEvidence(project.repoEvidenceKey)
    : null;

  const currentIdx = CASE_STUDIES.findIndex((item) => item.slug === slug);
  const nextProject = CASE_STUDIES[(currentIdx + 1) % CASE_STUDIES.length];

  return (
    <article className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <Link
        href={`/${locale}#work`}
        className="editorial-interactive inline-flex min-h-[44px] items-center gap-2 font-mono text-xs font-semibold text-muted hover:text-accent"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>{dict.caseStudy.backToWork}</span>
      </Link>

      <header className="mt-6 border-b border-hairline pb-8">
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-muted">
          <span className="font-semibold text-accent">{project.indexNumber}</span>
          <span>/</span>
          <span className="font-tabular">{project.year}</span>
          <span>/</span>
          <span className="uppercase">{project.category}</span>
        </div>

        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-ink sm:text-5xl">
          {project.title[locale]}
        </h1>
        <p className="mt-2 text-base font-medium text-accent sm:text-lg">
          {project.tagline[locale]}
        </p>
        <p className="mt-4 max-w-3xl text-base text-muted">
          {project.summary[locale]}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <ul className="flex flex-wrap gap-1.5">
            {project.stack.map((tech) => (
              <li
                key={tech}
                className="rounded border border-hairline bg-surface px-2.5 py-1 font-mono text-xs text-ink"
              >
                {tech}
              </li>
            ))}
          </ul>

          {project.repoUrl ? (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="editorial-interactive inline-flex min-h-[44px] items-center gap-2 rounded bg-accent px-4 py-2 text-sm font-semibold text-on-accent hover:bg-accent-hover"
            >
              <span>{dict.caseStudy.sourceCodeLabel}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          ) : null}
        </div>
      </header>

      <section className="mt-10 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-accent">
            {dict.caseStudy.contextHeading}
          </h2>
          <p className="mt-3 text-sm text-ink sm:text-base">
            {project.context[locale]}
          </p>
        </div>

        <div className="rounded border border-hairline bg-surface p-5 sm:p-6 lg:col-span-6">
          <h2 className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-accent">
            <Shield className="h-4 w-4" aria-hidden="true" />
            <span>{dict.caseStudy.constraintsHeading}</span>
          </h2>
          <ul className="mt-3 space-y-2.5 text-sm text-ink">
            {project.constraints[locale].map((constraint) => (
              <li key={constraint} className="flex gap-2.5">
                <span
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-[1px] bg-accent"
                  aria-hidden="true"
                />
                <span>{constraint}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="mb-4 font-mono text-xs font-semibold uppercase tracking-widest text-accent">
          {dict.caseStudy.architectureHeading}
        </h2>
        <ArchitectureExplorer
          locale={locale}
          dict={dict}
          projects={[project]}
          showProjectTabs={false}
        />
      </section>

      <section className="mt-12">
        <h2 className="mb-4 font-mono text-xs font-semibold uppercase tracking-widest text-accent">
          {dict.caseStudy.benchmarksHeading}
        </h2>
        <BenchmarkVisualizer locale={locale} rows={project.benchmarks} />
      </section>

      {repoEvidence ? (
        <section className="mt-10 rounded border border-hairline bg-surface p-5 sm:p-6">
          <h2 className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-accent">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>{dict.caseStudy.verifiedProofHeading}</span>
          </h2>
          <dl className="mt-4 grid gap-4 font-mono text-xs sm:grid-cols-3">
            <div>
              <dt className="text-muted">Verified Commits</dt>
              <dd className="mt-1 text-base font-bold text-ink font-tabular">
                {repoEvidence.verified_commit_count}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Latest Verified Commit</dt>
              <dd className="mt-1 text-base font-bold text-ink">
                {repoEvidence.latest_commit_sha ?? "n/a"}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Last Commit Date</dt>
              <dd className="mt-1 text-base font-bold text-ink font-tabular">
                {repoEvidence.latest_commit_date ?? "n/a"}
              </dd>
            </div>
          </dl>
        </section>
      ) : null}

      {nextProject ? (
        <nav
          aria-label={dict.caseStudy.nextProjectLabel}
          className="mt-12 border-t border-hairline pt-8"
        >
          <p className="font-mono text-xs uppercase tracking-widest text-muted">
            {dict.caseStudy.nextProjectLabel}
          </p>
          <Link
            href={`/${locale}/work/${nextProject.slug}`}
            className="editorial-interactive mt-2 inline-flex min-h-[44px] items-center gap-2 font-display text-xl font-bold text-ink hover:text-accent sm:text-2xl"
          >
            <span>
              {nextProject.indexNumber} — {nextProject.title[locale]}
            </span>
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
        </nav>
      ) : null}
    </article>
  );
}

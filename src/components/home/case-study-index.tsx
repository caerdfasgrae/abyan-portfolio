"use client";

import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { getRepoEvidence } from "@/data/evidence";
import { CASE_STUDIES } from "@/data/projects";
import type { ProjectCategory } from "@/data/projects.types";
import type { Dictionary, Locale } from "@/i18n";

type FilterKey = "all" | ProjectCategory;

export function CaseStudyIndex({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const [filter, setFilter] = useState<FilterKey>("all");

  const filterButtons: Array<{ key: FilterKey; label: string }> = [
    { key: "all", label: dict.work.filters.all },
    { key: "fullstack", label: dict.work.filters.fullstack },
    { key: "ai", label: dict.work.filters.ai },
    { key: "tooling", label: dict.work.filters.tooling },
  ];

  const visibleProjects =
    filter === "all"
      ? CASE_STUDIES
      : CASE_STUDIES.filter((project) => project.category === filter);

  return (
    <section id="work" className="scroll-mt-20 border-b border-hairline">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-medium uppercase tracking-widest text-accent">
              {dict.work.sectionLabel}
            </p>
            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-ink sm:text-4xl">
              {dict.work.sectionTitle}
            </h2>
            <p className="mt-3 text-sm text-muted sm:text-base">
              {dict.work.sectionSubtitle}
            </p>
          </div>

          <div role="tablist" aria-label={dict.work.sectionLabel} className="flex flex-wrap gap-2">
            {filterButtons.map((btn) => {
              const active = filter === btn.key;
              return (
                <button
                  key={btn.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(btn.key)}
                  className={`editorial-interactive min-h-[44px] cursor-pointer rounded border px-3.5 text-xs font-semibold sm:text-sm ${
                    active
                      ? "border-accent bg-accent text-on-accent"
                      : "border-hairline bg-surface text-muted hover:bg-subtle hover:text-ink"
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>
        </div>

        {visibleProjects.length === 0 ? (
          <div className="mt-10 rounded border border-hairline bg-surface p-8 text-center text-sm text-muted">
            {dict.work.emptyFilter}
          </div>
        ) : (
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {visibleProjects.map((project) => {
              const repoEvidence = project.repoEvidenceKey
                ? getRepoEvidence(project.repoEvidenceKey)
                : null;
              const isFlagshipPair =
                project.indexNumber === "01" || project.indexNumber === "02";

              return (
                <article
                  key={project.slug}
                  className={`flex flex-col justify-between rounded border bg-surface p-6 sm:p-7 ${
                    isFlagshipPair ? "border-ink/25" : "border-hairline"
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs font-semibold text-accent font-tabular">
                          {project.indexNumber}
                        </span>
                        <span className="font-mono text-xs text-muted font-tabular">
                          {project.year}
                        </span>
                        {repoEvidence ? (
                          <span className="inline-flex items-center gap-1 rounded bg-subtle px-2 py-0.5 font-mono text-[11px] text-ink font-tabular">
                            <CheckCircle2 className="h-3 w-3 text-accent" aria-hidden="true" />
                            <span>
                              {repoEvidence.verified_commit_count} {dict.work.commitsLabel}
                            </span>
                          </span>
                        ) : null}
                      </div>

                      <div className="text-right">
                        <span className="font-mono text-sm font-bold text-ink font-tabular">
                          {project.highlightMetric.value}
                        </span>
                        <span className="ml-2 text-xs text-muted">
                          {project.highlightMetric.label[locale]}
                        </span>
                      </div>
                    </div>

                    <div className="mt-5">
                      <div>
                        <h3 className="font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
                          <Link
                            href={`/${locale}/work/${project.slug}`}
                            className="hover:text-accent"
                          >
                            {project.title[locale]}
                          </Link>
                        </h3>
                        <p className="mt-1 text-sm font-medium text-accent">
                          {project.tagline[locale]}
                        </p>
                        <p className="mt-3 text-sm text-muted">
                          {project.summary[locale]}
                        </p>
                      </div>

                      <div className="mt-5">
                        <ul className="flex flex-wrap gap-1.5">
                          {project.stack.map((tech) => (
                            <li
                              key={tech}
                              className="rounded border border-hairline bg-canvas px-2.5 py-1 font-mono text-[11px] text-ink"
                            >
                              {tech}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-hairline pt-4">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
                      {dict.work.verifiedLabel}
                    </span>
                    <Link
                      href={`/${locale}/work/${project.slug}`}
                      className="editorial-interactive inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-accent hover:text-accent-hover"
                    >
                      <span>{dict.work.inspectCaseStudy}</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

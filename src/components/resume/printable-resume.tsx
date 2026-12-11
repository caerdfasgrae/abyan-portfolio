"use client";

import { ArrowLeft, Printer } from "lucide-react";
import Link from "next/link";
import { CASE_STUDIES } from "@/data/projects";
import type { Dictionary, Locale } from "@/i18n";

export function PrintableResume({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3 rounded border border-hairline bg-surface p-4">
        <Link
          href={`/${locale}`}
          className="editorial-interactive inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-ink hover:text-accent"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{dict.resume.backHome}</span>
        </Link>

        <button
          type="button"
          onClick={() => window.print()}
          className="editorial-interactive inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded bg-accent px-4 py-2 text-sm font-semibold text-on-accent hover:bg-accent-hover"
        >
          <Printer className="h-4 w-4" aria-hidden="true" />
          <span>{dict.resume.printButton}</span>
        </button>
      </div>

      <p className="no-print mb-4 font-mono text-xs text-muted">
        {dict.resume.privacyBanner}
      </p>

      <article className="rounded border border-hairline bg-surface p-6 sm:p-10 print:border-0 print:p-0">
        <header className="border-b-2 border-ink pb-5">
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            ABYAN NANDANA ZACHARY
          </h1>
          <p className="mt-2 font-mono text-xs text-muted">
            Jakarta, Indonesia · abyannz2003@gmail.com · github.com/caerdfasgrae ·
            linkedin.com/in/abyannandanaz
          </p>
        </header>

        <section className="mt-6 print-break-inside-avoid">
          <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-accent">
            {dict.resume.summaryHeading}
          </h2>
          <p className="mt-2 text-sm text-ink">{dict.resume.summaryBody}</p>
        </section>

        <section className="mt-7">
          <h2 className="border-b border-hairline pb-1.5 font-mono text-xs font-bold uppercase tracking-widest text-accent">
            {dict.resume.experienceHeading}
          </h2>
          <div className="mt-4 space-y-5">
            {dict.experience.items.map((item) => (
              <div key={item.id} className="print-break-inside-avoid">
                <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
                  <h3 className="font-display text-base font-bold text-ink">
                    {item.role} — {item.organization}
                  </h3>
                  <span className="font-mono text-xs text-muted font-tabular">
                    {item.period}
                  </span>
                </div>
                <p className="text-xs text-muted">{item.location}</p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink">
                  {item.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-7">
          <h2 className="border-b border-hairline pb-1.5 font-mono text-xs font-bold uppercase tracking-widest text-accent">
            {dict.resume.projectsHeading}
          </h2>
          <div className="mt-4 space-y-4">
            {CASE_STUDIES.map((project) => (
              <div key={project.slug} className="print-break-inside-avoid">
                <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
                  <h3 className="font-display text-sm font-bold text-ink">
                    {project.title[locale]} ({project.highlightMetric.value})
                  </h3>
                  <span className="font-mono text-[11px] text-muted">
                    {project.stack.slice(0, 4).join(" · ")}
                  </span>
                </div>
                <p className="mt-1 text-sm text-muted">{project.summary[locale]}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-7 grid gap-6 sm:grid-cols-2 print-break-inside-avoid">
          <div>
            <h2 className="border-b border-hairline pb-1.5 font-mono text-xs font-bold uppercase tracking-widest text-accent">
              {dict.resume.educationHeading}
            </h2>
            <p className="mt-3 font-display text-sm font-bold text-ink">
              {dict.experience.educationSchool}
            </p>
            <p className="text-xs text-muted">{dict.experience.educationDegree}</p>
            <p className="mt-1 font-mono text-xs font-semibold text-ink">
              {dict.experience.educationMeta}
            </p>
          </div>

          <div>
            <h2 className="border-b border-hairline pb-1.5 font-mono text-xs font-bold uppercase tracking-widest text-accent">
              {dict.resume.credentialsHeading}
            </h2>
            <ul className="mt-3 space-y-1.5 text-xs text-ink">
              {dict.credentials.items.map((c) => (
                <li key={c.id}>
                  <span className="font-semibold">{c.title}</span>{" "}
                  <span className="text-muted">({c.year})</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mt-7 print-break-inside-avoid">
          <h2 className="border-b border-hairline pb-1.5 font-mono text-xs font-bold uppercase tracking-widest text-accent">
            {dict.resume.skillsHeading}
          </h2>
          <div className="mt-3 grid gap-2 text-xs text-ink sm:grid-cols-2">
            {dict.credentials.skillGroups.map((group) => (
              <p key={group.category}>
                <span className="font-semibold">{group.category}:</span>{" "}
                <span className="text-muted">{group.items.join(", ")}</span>
              </p>
            ))}
          </div>
        </section>
      </article>
    </div>
  );
}

"use client";

import { ArrowLeft, Printer } from "lucide-react";
import Link from "next/link";
import { withDeskAssetVersion } from "@/components/desk/desk-asset-version";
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
    <div className="mx-auto max-w-4xl px-6 py-10 sm:px-10">
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-5">
        <Link
          href={`/${locale}`}
          className="craft-interactive inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-ink hover:text-matcha"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{dict.resume.backHome}</span>
        </Link>

        <button
          type="button"
          onClick={() => window.print()}
          className="craft-interactive inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-matcha px-5 py-2 text-sm font-semibold text-on-matcha hover:bg-matcha-hover"
        >
          <Printer className="h-4 w-4" aria-hidden="true" />
          <span>{dict.resume.printButton}</span>
        </button>
      </div>

      <p className="no-print mb-5 font-mono text-xs text-muted">
        {dict.resume.privacyBanner}
      </p>

      <article className="rounded-2xl border border-hairline bg-surface p-5 shadow-sm sm:p-10 print:rounded-none print:border-0 print:p-0 print:shadow-none">
        <header className="flex flex-col-reverse gap-4 border-b-2 border-ink pb-5 sm:flex-row sm:items-start sm:justify-between sm:gap-5">
          <div className="min-w-0">
            <h1 className="font-display text-3xl text-ink sm:text-4xl">
              Abyan Nandana Zachary
            </h1>
            <p className="mt-1 font-mono text-xs font-medium text-matcha">
              IT Student &amp; Junior Developer · Web, Java Backend &amp; Python Automation
            </p>
            <p className="mt-1.5 break-words font-mono text-xs text-muted">
              Jakarta, Indonesia · abyannz2003@gmail.com · github.com/caerdfasgrae ·
              linkedin.com/in/abyannandanaz
            </p>
          </div>

          <div className="shrink-0 overflow-hidden rounded-[4px] border border-hairline bg-canvas p-0.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={withDeskAssetVersion("/brand/profile-resume.webp")}
              alt={dict.resume.photoAlt}
              width={800}
              height={1000}
              className="h-[92px] w-[74px] rounded-[2px] object-cover object-top print:h-[28mm] print:w-[22.4mm]"
            />
          </div>
        </header>

        <section className="mt-6 print:mt-4 print-break-inside-avoid">
          <h2 className="font-mono text-xs font-semibold text-matcha">
            {dict.resume.summaryHeading}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink">
            {dict.resume.summaryBody}
          </p>
        </section>

        <section className="mt-7 print:mt-4">
          <h2 className="border-b border-hairline pb-1.5 font-mono text-xs font-semibold text-matcha">
            {dict.resume.experienceHeading}
          </h2>
          <div className="mt-4 space-y-5 print:mt-2.5 print:space-y-3">
            {dict.experience.items.map((item) => (
              <div key={item.id} className="print-break-inside-avoid">
                <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
                  <h3 className="text-base font-semibold text-ink">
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

        <section className="mt-7 print:mt-4">
          <h2 className="border-b border-hairline pb-1.5 font-mono text-xs font-semibold text-matcha">
            {dict.resume.projectsHeading}
          </h2>
          <div className="mt-4 space-y-4 print:mt-2.5 print:space-y-2.5">
            {CASE_STUDIES.map((project) => (
              <div key={project.slug} className="print-break-inside-avoid">
                <h3 className="text-sm font-semibold text-ink">
                  {project.title[locale]} — {project.tagline[locale]}
                </h3>
                <p className="mt-0.5 font-mono text-[11px] text-matcha/90 print:text-muted">
                  {project.stack.slice(0, 5).join(" · ")}
                </p>
                <p className="mt-1 text-sm text-muted">{project.summary[locale]}</p>
              </div>
            ))}
            {dict.work.archiveItems.map((item) => (
              <div key={item.id} className="print-break-inside-avoid">
                <h3 className="text-sm font-semibold text-ink">
                  {item.title} — {item.category}
                </h3>
                <p className="mt-0.5 font-mono text-[11px] text-matcha/90 print:text-muted">
                  {item.stack.slice(0, 5).join(" · ")}
                </p>
                <p className="mt-1 text-sm text-muted">{item.summary}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-7 grid gap-6 sm:grid-cols-2 print-break-inside-avoid">
          <div>
            <h2 className="border-b border-hairline pb-1.5 font-mono text-xs font-semibold text-matcha">
              {dict.resume.educationHeading}
            </h2>
            <p className="mt-3 text-sm font-semibold text-ink">
              {dict.experience.educationSchool}
            </p>
            <p className="text-xs text-muted">{dict.experience.educationDegree}</p>
            <p className="mt-1 font-mono text-xs font-semibold text-ink">
              {dict.experience.educationMeta}
            </p>
            <div className="mt-3 border-t border-hairline/60 pt-2">
              <p className="text-xs font-semibold text-ink">
                SMK Negeri 26 Pembangunan Jakarta
              </p>
              <p className="text-[11px] text-muted">
                Information Technology · 2019 – 2023
              </p>
            </div>
          </div>

          <div>
            <h2 className="border-b border-hairline pb-1.5 font-mono text-xs font-semibold text-matcha">
              {dict.resume.credentialsHeading}
            </h2>
            <ul className="mt-3 space-y-1.5 text-xs text-ink">
              {dict.honors.items.map((c) => (
                <li key={c.id}>
                  <span className="font-semibold">{c.title}</span>{" "}
                  <span className="text-muted">({c.year})</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mt-7 print-break-inside-avoid">
          <h2 className="border-b border-hairline pb-1.5 font-mono text-xs font-semibold text-matcha">
            {dict.resume.skillsHeading}
          </h2>
          <div className="mt-3 grid gap-2 text-xs text-ink sm:grid-cols-2">
            {dict.honors.skillGroups.map((group) => (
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

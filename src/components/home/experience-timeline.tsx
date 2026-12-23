import type { Dictionary } from "@/i18n";

export function ExperienceTimeline({ dict }: { dict: Dictionary }) {
  return (
    <section
      id="experience"
      className="scroll-mt-[65px] border-b border-hairline bg-canvas lg:scroll-mt-0"
    >
      <div className="mx-auto w-full max-w-5xl px-6 py-16 sm:px-10 sm:py-20 lg:px-14 lg:py-24">
        <h2
          data-scroll-reveal
          className="font-display text-3xl tracking-tight text-ink sm:text-4xl"
        >
          {dict.experience.sectionTitle}
        </h2>

        {/* Scroll-Driven Vertical Timeline Spine with Clean Separation & Positive Hover Craft */}
        <div data-timeline-container className="relative mt-10 md:pl-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-3 bottom-3 left-[11px] hidden w-[2px] bg-hairline md:block"
          >
            <div
              data-timeline-spine
              className="h-full w-full origin-top bg-matcha"
            />
          </div>

          <ol data-stagger-group className="space-y-4">
            {dict.experience.items.map((item) => (
              <li
                key={item.id}
                data-stagger-item
                className="experience-row-card group relative rounded-2xl border border-hairline/80 bg-canvas px-5 py-7 sm:px-7 sm:py-8"
              >
                {/* Timeline dot centered precisely on the x=12px spine axis (48px gutter + 1px border - 42px = 7px..17px) */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-9 -left-[42px] hidden h-2.5 w-2.5 rounded-full border-2 border-matcha bg-canvas transition-transform duration-150 group-hover:scale-125 group-hover:bg-matcha group-hover:ring-4 group-hover:ring-matcha/20 md:block"
                />

                <div className="grid gap-4 lg:grid-cols-12 lg:gap-8">
                  <div className="lg:col-span-4">
                    <p className="font-mono text-xs font-medium text-matcha font-tabular">
                      {item.period}
                    </p>
                    <h3 className="mt-2 font-display text-2xl leading-snug text-ink transition-colors duration-150 group-hover:text-matcha">
                      {item.role}
                    </h3>
                    <p className="mt-1 text-sm font-semibold text-ink">
                      {item.organization}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">{item.location}</p>
                  </div>

                  <div className="lg:col-span-8">
                    <ul className="space-y-2.5 text-sm leading-relaxed text-muted">
                      {item.highlights.map((point) => (
                        <li key={point} className="flex gap-3">
                          <span
                            className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-matcha"
                            aria-hidden="true"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-4 font-mono text-xs text-muted transition-colors duration-150 group-hover:text-ink">
                      {item.tags.join(" · ")}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ol>

          <div
            data-scroll-reveal
            className="experience-row-card group relative mt-5 rounded-2xl border border-hairline/80 bg-canvas px-5 py-7 sm:px-7 sm:py-8"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-9 -left-[42px] hidden h-2.5 w-2.5 rounded-full border-2 border-camellia bg-canvas transition-transform duration-150 group-hover:scale-125 group-hover:bg-camellia group-hover:ring-4 group-hover:ring-camellia/20 md:block"
            />
            <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
              <div>
                <p className="font-mono text-xs font-semibold text-matcha">
                  {dict.experience.educationTitle}
                </p>
                <h3 className="mt-1.5 font-display text-2xl text-ink">
                  {dict.experience.educationSchool}
                </h3>
                <p className="mt-1 text-sm text-muted">
                  {dict.experience.educationDegree}
                </p>
              </div>
              <p className="font-mono text-base font-semibold text-ink font-tabular">
                {dict.experience.educationMeta}
              </p>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted">
              {dict.experience.educationCoursework}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

import type { Dictionary } from "@/i18n";

export function ExperienceTimeline({ dict }: { dict: Dictionary }) {
  return (
    <section
      id="experience"
      className="flex min-h-[calc(100dvh-65px)] scroll-mt-[65px] flex-col justify-center border-b border-hairline bg-canvas lg:min-h-dvh lg:scroll-mt-0"
    >
      <div className="mx-auto w-full max-w-5xl px-6 py-12 sm:px-10 sm:py-16 lg:px-14 lg:py-16">
        <h2
          data-scroll-reveal
          className="font-display text-3xl tracking-tight text-ink sm:text-4xl"
        >
          {dict.experience.sectionTitle}
        </h2>

        <ol className="mt-10 divide-y divide-hairline border-t border-hairline">
          {dict.experience.items.map((item) => (
            <li
              key={item.id}
              data-scroll-reveal
              className="grid gap-4 py-8 lg:grid-cols-12 lg:gap-8"
            >
              <div className="lg:col-span-4">
                <p className="font-mono text-xs font-medium text-matcha font-tabular">
                  {item.period}
                </p>
                <h3 className="mt-2 font-display text-2xl leading-snug text-ink">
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
                <p className="mt-4 font-mono text-xs text-muted">
                  {item.tags.join(" · ")}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <div
          data-scroll-reveal
          className="mt-6 border-t border-hairline pt-8"
        >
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
    </section>
  );
}

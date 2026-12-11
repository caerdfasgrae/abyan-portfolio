import type { Dictionary } from "@/i18n";

export function ExperienceTimeline({ dict }: { dict: Dictionary }) {
  return (
    <section id="experience" className="scroll-mt-20 border-b border-hairline">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-medium uppercase tracking-widest text-accent">
            {dict.experience.sectionLabel}
          </p>
          <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-ink sm:text-4xl">
            {dict.experience.sectionTitle}
          </h2>
        </div>

        <ol className="mt-10 divide-y divide-hairline border-y border-hairline">
          {dict.experience.items.map((item) => (
            <li key={item.id} className="grid gap-4 py-8 lg:grid-cols-12 lg:gap-8">
              <div className="lg:col-span-4">
                <p className="font-mono text-xs font-semibold text-accent font-tabular">
                  {item.period}
                </p>
                <h3 className="mt-2 font-display text-lg font-bold text-ink">
                  {item.role}
                </h3>
                <p className="mt-1 text-sm font-medium text-ink">
                  {item.organization}
                </p>
                <p className="mt-1 text-xs text-muted">{item.location}</p>
              </div>

              <div className="lg:col-span-8">
                <ul className="space-y-2.5 text-sm text-muted">
                  {item.highlights.map((point) => (
                    <li key={point} className="flex gap-3">
                      <span
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-[1px] bg-accent"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {item.tags.map((tag) => (
                    <li
                      key={tag}
                      className="rounded border border-hairline bg-surface px-2.5 py-0.5 font-mono text-[11px] text-ink"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-8 rounded border border-hairline bg-surface p-6 sm:p-7">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-mono text-xs font-medium uppercase tracking-widest text-accent">
                {dict.experience.educationLabel}
              </p>
              <h3 className="mt-1.5 font-display text-lg font-bold text-ink">
                {dict.experience.educationSchool}
              </h3>
              <p className="mt-1 text-sm text-muted">
                {dict.experience.educationDegree}
              </p>
            </div>
            <p className="font-mono text-lg font-bold text-ink font-tabular">
              {dict.experience.educationMeta}
            </p>
          </div>
          <p className="mt-4 border-t border-hairline pt-4 text-xs text-muted">
            {dict.experience.educationCoursework}
          </p>
        </div>
      </div>
    </section>
  );
}

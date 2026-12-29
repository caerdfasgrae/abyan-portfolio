import type { Dictionary, Locale } from "@/i18n";

const EXPERIENCE_META: Record<Locale, { kicker: string; gpaLabel: string }> = {
  en: { kicker: "03 / EXPERIENCE & EDUCATION", gpaLabel: "Academic" },
  id: { kicker: "03 / PENGALAMAN & PENDIDIKAN", gpaLabel: "Akademik" },
  ja: { kicker: "03 / 経歴・学歴", gpaLabel: "成績" },
};

function detectLocale(dict: Dictionary): Locale {
  if (dict.nav.intro === "Profil") return "id";
  if (dict.nav.intro === "プロフィール") return "ja";
  return "en";
}

export function ExperienceTimeline({ dict }: { dict: Dictionary }) {
  const meta = EXPERIENCE_META[detectLocale(dict)];
  return (
    <section
      id="experience"
      className="scroll-mt-[65px] border-b border-hairline bg-canvas lg:scroll-mt-0"
    >
      <div className="mx-auto w-full max-w-5xl px-5 py-12 sm:px-10 sm:py-20 lg:px-14 lg:py-24">
        <div data-scroll-reveal>
          <p className="font-mono text-[11px] font-medium tracking-[0.14em] uppercase text-matcha font-tabular">
            {meta.kicker}
          </p>
          <h2 className="mt-2 font-display text-3xl tracking-tight text-ink sm:text-4xl">
            {dict.experience.sectionTitle}
          </h2>
        </div>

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

                <div className="grid gap-5 lg:grid-cols-12 lg:gap-8">
                  <div className="min-w-0 lg:col-span-4">
                    <span className="inline-flex items-center rounded-full border border-hairline bg-rail/60 px-2.5 py-0.5 font-mono text-[11px] font-medium text-matcha font-tabular">
                      {item.period}
                    </span>
                    <h3 className="mt-3 font-display text-2xl leading-snug tracking-tight text-ink transition-colors duration-150 group-hover:text-matcha">
                      {item.role}
                    </h3>
                    <p className="mt-1.5 text-sm font-semibold text-ink">
                      {item.organization}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted">
                      {item.location}
                    </p>
                  </div>

                  <div className="min-w-0 lg:col-span-8 lg:border-l lg:border-hairline/70 lg:pl-8">
                    <ul className="space-y-2.5 text-sm leading-relaxed text-muted">
                      {item.highlights.map((point) => (
                        <li key={point} className="flex gap-3">
                          <span
                            className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-matcha/85"
                            aria-hidden="true"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>

                    <ul className="mt-5 flex flex-wrap gap-1.5">
                      {item.tags.map((tag) => (
                        <li
                          key={tag}
                          className="inline-flex items-center rounded-full border border-hairline/90 bg-rail/45 px-2.5 py-0.5 font-mono text-[11px] text-muted transition-colors duration-150 group-hover:border-matcha/35 group-hover:text-ink"
                        >
                          {tag}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </li>
            ))}
          </ol>

          {/* Education — UNSADA */}
          <div
            data-scroll-reveal
            className="experience-row-card group relative mt-5 rounded-2xl border border-hairline/80 bg-surface/65 px-5 py-7 sm:px-7 sm:py-8"
          >
            {/* Camellia dot centered precisely on the x=12px spine axis */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-9 -left-[42px] hidden h-2.5 w-2.5 rounded-full border-2 border-camellia bg-canvas transition-transform duration-150 group-hover:scale-125 group-hover:bg-camellia group-hover:ring-4 group-hover:ring-camellia/20 md:block"
            />

            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <span className="inline-flex items-center rounded-full border border-camellia/30 bg-camellia/10 px-2.5 py-0.5 font-mono text-[11px] font-medium tracking-[0.06em] uppercase text-camellia">
                  {dict.experience.educationTitle}
                </span>
                <h3 className="mt-3 font-display text-2xl leading-snug tracking-tight text-ink">
                  {dict.experience.educationSchool}
                </h3>
                <p className="mt-1 text-sm text-muted">
                  {dict.experience.educationDegree}
                </p>
              </div>

              <div className="w-fit shrink-0 rounded-xl border border-hairline bg-canvas px-4 py-2.5 sm:text-right">
                <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-muted">
                  {meta.gpaLabel}
                </p>
                <p className="mt-0.5 font-mono text-base font-semibold text-ink font-tabular">
                  {dict.experience.educationMeta}
                </p>
              </div>
            </div>

            <div className="mt-5 border-t border-hairline/75 pt-4">
              <p className="text-xs leading-relaxed text-muted">
                {dict.experience.educationCoursework}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

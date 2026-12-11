import { Award, ShieldCheck } from "lucide-react";
import type { Dictionary } from "@/i18n";

export function CredentialsSection({ dict }: { dict: Dictionary }) {
  const awards = dict.credentials.items.filter((i) => i.kind === "award");
  const certifications = dict.credentials.items.filter((i) => i.kind === "certification");

  return (
    <section id="credentials" className="scroll-mt-20">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-medium uppercase tracking-widest text-accent">
            {dict.credentials.sectionLabel}
          </p>
          <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-ink sm:text-4xl">
            {dict.credentials.sectionTitle}
          </h2>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-7">
            <div>
              <h3 className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-ink">
                <Award className="h-4 w-4 text-accent" aria-hidden="true" />
                <span>{dict.credentials.awardsHeading}</span>
              </h3>
              <ul className="mt-4 space-y-3">
                {awards.map((item) => (
                  <li
                    key={item.id}
                    className="rounded border border-accent/30 bg-accent-surface p-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-display text-base font-bold text-ink">
                          {item.title}
                        </p>
                        <p className="mt-1 text-xs text-muted">{item.issuer}</p>
                      </div>
                      <span className="shrink-0 font-mono text-xs font-semibold text-accent font-tabular">
                        {item.year}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-ink">
                <ShieldCheck className="h-4 w-4 text-accent" aria-hidden="true" />
                <span>{dict.credentials.certificationsHeading}</span>
              </h3>
              <ul className="mt-4 divide-y divide-hairline rounded border border-hairline bg-surface">
                {certifications.map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-col gap-1 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="text-sm font-semibold text-ink">{item.title}</p>
                      <p className="text-xs text-muted">{item.issuer}</p>
                    </div>
                    <span className="font-mono text-xs text-muted font-tabular">
                      {item.year}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-5">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-ink">
              {dict.credentials.skillsHeading}
            </h3>
            <div className="mt-4 space-y-4">
              {dict.credentials.skillGroups.map((group) => (
                <div
                  key={group.category}
                  className="rounded border border-hairline bg-surface p-4"
                >
                  <p className="font-mono text-xs font-semibold text-accent">
                    {group.category}
                  </p>
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {group.items.map((skill) => (
                      <li
                        key={skill}
                        className="rounded border border-hairline bg-canvas px-2.5 py-1 font-mono text-[11px] text-ink"
                      >
                        {skill}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

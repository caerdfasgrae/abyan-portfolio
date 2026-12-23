import { ArrowUpRight } from "lucide-react";
import type { Dictionary } from "@/i18n";

export function HonorsSection({ dict }: { dict: Dictionary }) {
  const certifications = dict.honors.items.filter((i) => i.kind === "certification");

  return (
    <section
      id="honors"
      className="scroll-mt-[65px] border-b border-hairline bg-canvas lg:scroll-mt-0"
    >
      <div className="mx-auto w-full max-w-5xl px-6 py-16 sm:px-10 sm:py-20 lg:px-14 lg:py-24">
        <h2
          data-scroll-reveal
          className="font-display text-3xl tracking-tight text-ink sm:text-4xl"
        >
          {dict.honors.sectionTitle}
        </h2>

        {/* Featured National Honor — Unboxed Editorial Tribute */}
        <div
          data-scroll-reveal
          className="mt-10 grid gap-6 border-l-2 border-camellia pl-6 sm:grid-cols-12 sm:items-baseline"
        >
          <div className="sm:col-span-9">
            <h3 className="font-display text-2xl leading-snug text-ink sm:text-3xl">
              {dict.honors.pedasHeadline}
            </h3>
            <p className="mt-1.5 text-sm font-medium text-camellia">
              {dict.honors.pedasSubtitle}
            </p>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
              {dict.honors.pedasDetail}
            </p>
            <a
              href="https://github.com/caerdfasgrae/PEDAS-2026"
              target="_blank"
              rel="noreferrer"
              className="craft-interactive group mt-3 inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs font-semibold text-matcha hover:text-ink"
            >
              <span>{dict.honors.pedasRepoLabel}</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
            </a>
          </div>
          <div data-honor-rank className="sm:col-span-3 sm:text-right">
            <span className="font-display text-6xl leading-none text-matcha font-tabular">
              #1
            </span>
          </div>
        </div>

        {/* Public Open-Source Tools Strip (3 dedicated public repos; zero duplication with PeDaS) */}
        <div
          data-stagger-group
          className="mt-12 border-t border-hairline pt-10"
        >
          <h3 className="font-mono text-xs font-semibold text-matcha">
            {dict.honors.openSourceTitle}
          </h3>
          <ul className="mt-4 divide-y divide-hairline">
            {dict.honors.openSourceItems.map((repo) => (
              <li key={repo.name} data-stagger-item className="py-3.5">
                <a
                  href={repo.url}
                  target="_blank"
                  rel="noreferrer"
                  className="editorial-row-link group flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                >
                  <div className="min-w-0">
                    <p className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold text-ink group-hover:text-matcha">
                      <span>{repo.name}</span>
                      <ArrowUpRight className="editorial-row-arrow h-3.5 w-3.5 text-muted group-hover:text-matcha" aria-hidden="true" />
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted sm:text-sm">
                      {repo.summary}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-xs text-muted">
                    {repo.tag}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Unboxed Certifications & Tools */}
        <div
          data-scroll-reveal
          className="mt-12 grid gap-12 border-t border-hairline pt-10 lg:grid-cols-12"
        >
          <div className="lg:col-span-7">
            <h3 className="font-mono text-xs font-semibold text-matcha">
              {dict.honors.certificationsTitle}
            </h3>
            <ul className="mt-4 divide-y divide-hairline">
              {certifications.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-baseline sm:justify-between"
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

          <div className="lg:col-span-5">
            <h3 className="font-mono text-xs font-semibold text-matcha">
              {dict.honors.skillsTitle}
            </h3>
            <div className="mt-4 space-y-6">
              {dict.honors.skillGroups.map((group) => (
                <div key={group.category}>
                  <p className="text-sm font-semibold text-ink">{group.category}</p>
                  <p className="mt-1.5 font-mono text-xs leading-relaxed text-muted">
                    {group.items.join(" · ")}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

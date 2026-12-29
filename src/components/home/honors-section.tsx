import { ArrowUpRight, Terminal } from "lucide-react";
import { CopyInlineButton } from "@/components/ui/copy-inline-button";
import type { Dictionary, Locale } from "@/i18n";
import { HonorTrophyCard } from "./honor-trophy-card";

const PEDAS_QUICKSTART_CMD = "python run_pedas_pipeline.py --train official/training.csv --predict official/predict.csv";

const HONORS_META: Record<
  Locale,
  {
    kicker: string;
    nationalBadge: string;
    rankLabel: string;
    publicLabel: string;
    copiedSuffix: string;
    copyPrefix: string;
    cmdCopied: string;
    copyCmdPrefix: string;
  }
> = {
  en: {
    kicker: "03 / HONORS & OPEN SOURCE",
    nationalBadge: "National #1 · 2026",
    rankLabel: "Rank",
    publicLabel: "PUBLIC",
    copiedSuffix: "URL copied",
    copyPrefix: "Copy GitHub URL for",
    cmdCopied: "command copied",
    copyCmdPrefix: "Copy quick-start command for",
  },
  id: {
    kicker: "03 / PRESTASI & OPEN SOURCE",
    nationalBadge: "Juara 1 Nasional · 2026",
    rankLabel: "Peringkat",
    publicLabel: "PUBLIK",
    copiedSuffix: "link disalin",
    copyPrefix: "Salin link GitHub",
    cmdCopied: "perintah disalin",
    copyCmdPrefix: "Salin perintah quick-start",
  },
  ja: {
    kicker: "03 / 受賞・OSS",
    nationalBadge: "全国第1位 · 2026",
    rankLabel: "順位",
    publicLabel: "公開",
    copiedSuffix: "URLをコピーしました",
    copyPrefix: "GitHub URLをコピー:",
    cmdCopied: "コマンドをコピーしました",
    copyCmdPrefix: "起動コマンドをコピー:",
  },
};

export function HonorsSection({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const meta = HONORS_META[locale];
  const certifications = dict.honors.items.filter((i) => i.kind === "certification");
  const repoCount = String(dict.honors.openSourceItems.length).padStart(2, "0");

  return (
    <section
      id="honors"
      className="scroll-mt-[74px] border-b border-hairline bg-canvas lg:scroll-mt-0"
    >
      <div className="mx-auto w-full max-w-5xl px-5 py-12 sm:px-10 sm:py-20 lg:px-14 lg:py-24">
        <div data-scroll-reveal>
          <p className="font-mono text-[11px] font-medium tracking-[0.14em] uppercase text-matcha font-tabular">
            {meta.kicker}
          </p>
          <h2 className="mt-2 font-display text-3xl tracking-tight text-ink sm:text-4xl">
            {dict.honors.sectionTitle}
          </h2>
        </div>

        {/* Featured National Honor — Museum-Plaque Editorial Centerpiece */}
        <article
          data-scroll-reveal
          className="relative mt-10 overflow-hidden rounded-2xl border border-hairline bg-surface/65 p-6 pl-7 sm:p-9 sm:pl-10"
        >
          <span
            data-camellia-rule
            aria-hidden="true"
            className="absolute top-0 bottom-0 left-0 w-[3px] origin-top bg-camellia"
          />

          <div className="grid gap-6 sm:grid-cols-12 sm:items-center sm:gap-8">
            <div className="min-w-0 sm:col-span-8">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <span className="inline-flex items-center rounded-full border border-camellia/35 bg-camellia/10 px-2.5 py-0.5 font-mono text-[11px] font-medium tracking-[0.06em] uppercase text-camellia">
                  {meta.nationalBadge}
                </span>
                <span className="font-mono text-xs text-muted">
                  {dict.honors.pedasSubtitle}
                </span>
              </div>

              <h3 className="mt-3.5 font-display text-2xl leading-snug tracking-tight text-ink sm:text-3xl">
                {dict.honors.pedasHeadline}
              </h3>

              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
                {dict.honors.pedasDetail}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <a
                  href="https://github.com/caerdfasgrae/PEDAS-2026"
                  target="_blank"
                  rel="noreferrer"
                  className="craft-interactive group inline-flex min-h-[44px] items-center gap-2 rounded-full border border-hairline bg-canvas px-4 py-2 font-mono text-xs font-semibold text-matcha hover:border-matcha hover:text-ink"
                >
                  <span>{dict.honors.pedasRepoLabel}</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>
              </div>

              <div className="mt-3 flex max-w-full items-center gap-2 rounded-xl border border-hairline/90 bg-canvas/80 px-3 py-1.5">
                <Terminal className="h-3.5 w-3.5 shrink-0 text-matcha" aria-hidden="true" />
                <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[11px] text-ink/90 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {PEDAS_QUICKSTART_CMD}
                </code>
                <CopyInlineButton
                  value={PEDAS_QUICKSTART_CMD}
                  toastText={`PEDAS-2026 ${meta.cmdCopied}`}
                  ariaLabel={`${meta.copyCmdPrefix} PEDAS-2026`}
                  className="shrink-0"
                />
              </div>
            </div>

            <div
              data-honor-rank
              className="flex flex-wrap items-center justify-between gap-4 border-t border-hairline/80 pt-4 sm:col-span-4 sm:flex-nowrap sm:justify-end sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6"
            >
              <div className="flex flex-col sm:items-end">
                <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-muted sm:mb-1">
                  {meta.rankLabel}
                </span>
                <span className="honor-rank-sheen inline-block font-display text-6xl leading-none font-tabular sm:text-7xl">
                  #1
                </span>
              </div>
              <HonorTrophyCard locale={locale} />
            </div>
          </div>
        </article>

        {/* Public Open-Source Tools Strip */}
        <div
          data-stagger-group
          className="mt-14 border-t border-hairline pt-10"
        >
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="font-mono text-xs font-semibold tracking-[0.06em] uppercase text-matcha">
              {dict.honors.openSourceTitle}
            </h3>
            <span className="font-mono text-[11px] text-muted font-tabular">
              {repoCount} / {meta.publicLabel}
            </span>
          </div>

          <ul className="mt-5 divide-y divide-hairline border-y border-hairline">
            {dict.honors.openSourceItems.map((repo, idx) => {
              const indexLabel = String(idx + 1).padStart(2, "0");
              return (
                <li
                  key={repo.name}
                  data-stagger-item
                  className="group/row flex flex-col gap-3 py-4 transition-colors duration-150 hover:bg-rail/30 sm:px-2"
                >
                  <div className="flex items-center justify-between gap-3">
                    <a
                      href={repo.url}
                      target="_blank"
                      rel="noreferrer"
                      className="editorial-row-link group flex min-w-0 flex-1 items-start gap-3 sm:items-center sm:gap-5"
                    >
                      <span className="mt-0.5 shrink-0 font-mono text-xs text-muted/80 font-tabular sm:mt-0">
                        {indexLabel}
                      </span>

                      <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
                        <div className="min-w-0">
                          <p className="inline-flex max-w-full flex-wrap items-center gap-x-1 gap-y-0.5 font-mono text-sm font-semibold text-ink transition-colors duration-150 group-hover:text-matcha">
                            <span className="font-normal text-muted/75">
                              caerdfasgrae/
                            </span>
                            <span className="break-all sm:break-normal">
                              {repo.name}
                            </span>
                            <ArrowUpRight
                              className="editorial-row-arrow h-3.5 w-3.5 shrink-0 text-muted group-hover:text-matcha"
                              aria-hidden="true"
                            />
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-muted sm:text-sm">
                            {repo.summary}
                          </p>
                        </div>

                        <span className="w-fit shrink-0 rounded-full border border-hairline bg-rail/60 px-2.5 py-0.5 font-mono text-[11px] text-muted transition-colors duration-150 group-hover:border-matcha/40 group-hover:text-ink">
                          {repo.tag}
                        </span>
                      </div>
                    </a>

                    <CopyInlineButton
                      value={repo.url}
                      toastText={`${repo.name} ${meta.copiedSuffix}`}
                      ariaLabel={`${meta.copyPrefix} ${repo.name}`}
                      className="shrink-0"
                    />
                  </div>

                  {repo.quickStartCmd ? (
                    <div className="flex items-center gap-2 rounded-xl border border-hairline/80 bg-rail/45 px-3 py-1 sm:ml-8">
                      <Terminal className="h-3.5 w-3.5 shrink-0 text-matcha" aria-hidden="true" />
                      <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[11px] text-ink/90 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                        {repo.quickStartCmd}
                      </code>
                      <CopyInlineButton
                        value={repo.quickStartCmd}
                        toastText={`${repo.name} ${meta.cmdCopied}`}
                        ariaLabel={`${meta.copyCmdPrefix} ${repo.name}`}
                        className="shrink-0"
                      />
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </div>

        {/* Certifications & Monochromatic Hairline Skill Matrix */}
        <div
          data-scroll-reveal
          className="mt-14 grid gap-12 border-t border-hairline pt-10 lg:grid-cols-12"
        >
          <div className="lg:col-span-6">
            <h3 className="font-mono text-xs font-semibold tracking-[0.06em] uppercase text-matcha">
              {dict.honors.certificationsTitle}
            </h3>
            <ul className="mt-5 divide-y divide-hairline">
              {certifications.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-col gap-1.5 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold leading-snug text-ink">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">{item.issuer}</p>
                  </div>
                  <span className="shrink-0 font-mono text-xs text-muted font-tabular sm:text-right">
                    {item.year}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6 lg:border-l lg:border-hairline/75 lg:pl-10">
            <h3 className="font-mono text-xs font-semibold tracking-[0.06em] uppercase text-matcha">
              {dict.honors.skillsTitle}
            </h3>
            <div className="mt-5 space-y-6">
              {dict.honors.skillGroups.map((group) => (
                <div key={group.category}>
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-sm font-semibold text-ink">
                      {group.category}
                    </p>
                    <span className="font-mono text-[11px] text-muted/75 font-tabular">
                      {String(group.items.length).padStart(2, "0")}
                    </span>
                  </div>
                  <ul className="mt-2.5 flex flex-wrap gap-2">
                    {group.items.map((skill) => (
                      <li
                        key={skill}
                        className="inline-flex items-center rounded-full border border-hairline bg-rail/45 px-3 py-1 font-mono text-xs text-ink/90 transition-colors duration-150 hover:border-matcha/50 hover:text-matcha"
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

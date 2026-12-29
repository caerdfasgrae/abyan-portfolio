import { ArrowUpRight, ChevronDown, GitBranch, Lock, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { CASE_STUDIES } from "@/data/projects";
import type { Dictionary, Locale } from "@/i18n";
import { ArisuDevicePreview, CelenganDevicePreview } from "./device-art";
import { GallerySpotlightBand } from "./gallery-spotlight-band";

const SECTION_META: Record<
  Locale,
  {
    indexLabel: string;
    pipelineLabel: string;
    earlierIndexLabel: string;
    highlightsLabel: string;
    architectureCta: string;
    archNoteLabel: string;
  }
> = {
  en: {
    indexLabel: "02 / FEATURED SYSTEMS",
    pipelineLabel: "Request pipeline",
    earlierIndexLabel: "ARCHIVE",
    highlightsLabel: "Engineering decisions",
    architectureCta: "Interactive architecture",
    archNoteLabel: "Architecture note",
  },
  id: {
    indexLabel: "02 / SISTEM UNGGULAN",
    pipelineLabel: "Alur permintaan",
    earlierIndexLabel: "ARSIP",
    highlightsLabel: "Keputusan teknis",
    architectureCta: "Diagram arsitektur",
    archNoteLabel: "Catatan arsitektur",
  },
  ja: {
    indexLabel: "02 / 主要システム",
    pipelineLabel: "処理パイプライン",
    earlierIndexLabel: "アーカイブ",
    highlightsLabel: "設計上の判断",
    architectureCta: "インタラクティブ構成図",
    archNoteLabel: "設計メモ",
  },
};

function splitNodeLines(raw: string): [string, string?] {
  const parts = raw.split(" · ").map((s) => s.trim()).filter(Boolean);
  if (parts.length <= 1 || raw.length <= 22) return [raw.trim()];
  if (parts.length === 2) return [parts[0] ?? raw, parts[1]];
  return [`${parts[0]} · ${parts[1]}`, parts.slice(2).join(" · ")];
}

function ArchitecturePipelineSvg({ steps, label }: { steps: readonly string[]; label: string }) {
  const nodes = steps.slice(0, 3);
  const rowY = [6, 62, 118];
  const nodeH = 42;
  const railX = 18;

  return (
    <div className="rounded-xl border border-stage-hairline/90 bg-[#0d1918] p-3.5">
      <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-stage-matcha">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </span>
        <span className="font-tabular text-stage-muted">01 → 0{nodes.length}</span>
      </div>

      <svg viewBox="0 0 330 166" role="img" aria-label={`${label}: ${steps.join(" to ")}`} className="mt-2.5 h-auto w-full">
        {nodes.slice(0, -1).map((_, idx) => {
          const y1 = (rowY[idx] ?? 0) + nodeH;
          const y2 = rowY[idx + 1] ?? 0;
          return (
            <g key={`edge-${idx}`}>
              <line x1={railX} y1={y1} x2={railX} y2={y2} stroke="var(--border-stage)" strokeWidth="1.6" />
              <line x1={railX} y1={y1} x2={railX} y2={y2} stroke="var(--accent-stage-matcha)" strokeWidth="1.8" className="arch-signal-flow" />
              <circle cx={railX} cy={y2 - 1} r="2.3" fill="var(--accent-stage-matcha)" />
            </g>
          );
        })}

        {nodes.map((step, idx) => {
          const y = rowY[idx];
          if (y === undefined) return null;
          const [line1, line2] = splitNodeLines(step);
          const midY = y + nodeH / 2;
          return (
            <g key={`${step}-${idx}`}>
              <circle cx={railX} cy={midY} r="10.5" fill="var(--bg-stage-subtle)" stroke={idx === 1 ? "rgba(138, 209, 162, 0.7)" : "var(--border-stage)"} strokeWidth="1.2" />
              <text x={railX} y={midY + 3.2} textAnchor="middle" fill="var(--accent-stage-matcha)" className="font-mono text-[8.5px] font-semibold">
                0{idx + 1}
              </text>
              <rect
                x={38}
                y={y}
                width={286}
                height={nodeH}
                rx="8"
                fill="var(--bg-stage-subtle)"
                stroke={idx === 1 ? "rgba(138, 209, 162, 0.5)" : "var(--border-stage)"}
                strokeWidth="1"
              />
              {line2 ? (
                <>
                  <text x={50} y={y + 17} fill="var(--text-stage-primary)" className="font-mono text-[9.5px] font-medium">
                    {line1}
                  </text>
                  <text x={50} y={y + 31} fill="var(--text-stage-secondary)" className="font-mono text-[9px]">
                    {line2}
                  </text>
                </>
              ) : (
                <text x={50} y={midY + 3.5} fill="var(--text-stage-primary)" className="font-mono text-[9.5px] font-medium">
                  {line1}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      <ol className="sr-only">
        {steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
    </div>
  );
}

export function SystemsShowcase({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const meta = SECTION_META[locale];

  return (
    <GallerySpotlightBand
      id="systems"
      className="scroll-mt-[74px] bg-stage text-stage-ink lg:scroll-mt-0"
    >
      <div className="mx-auto w-full max-w-5xl px-5 py-12 sm:px-10 sm:py-24 lg:px-14 lg:py-28">
        <div
          data-scroll-reveal
          className="grid gap-6 border-b border-stage-hairline pb-8 sm:pb-10 lg:grid-cols-12 lg:items-end lg:gap-10"
        >
          <div className="lg:col-span-7">
            <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-stage-matcha font-tabular">
              {meta.indexLabel}
            </p>
            <h2 className="mt-3 font-display text-3xl leading-[1.08] sm:text-5xl">
              {dict.work.sectionTitle}
            </h2>
          </div>

          <div className="lg:col-span-5 lg:pb-1">
            <p className="text-sm leading-relaxed text-stage-muted sm:text-[15px]">
              {dict.work.sectionSubtitle}
            </p>
          </div>
        </div>

        <div className="divide-y divide-stage-hairline">
          {CASE_STUDIES.map((project, index) => {
            const isEven = index % 2 === 1;
            const highlights = project.engineeringHighlights[locale];
            return (
              <article
                key={project.slug}
                data-scroll-reveal
                className="grid gap-8 py-10 sm:gap-10 sm:py-16 lg:grid-cols-12 lg:items-center lg:gap-14"
              >
                <div
                  className={
                    isEven
                      ? "space-y-4 lg:order-2 lg:col-span-6"
                      : "space-y-4 lg:col-span-6"
                  }
                >
                  <p className="font-mono text-xs tracking-[0.06em] text-stage-matcha font-tabular">
                    {project.indexNumber} · {project.year}
                  </p>

                  <h3 className="font-display text-3xl sm:text-4xl">
                    <Link
                      href={`/${locale}/work/${project.slug}`}
                      className="craft-interactive hover:text-stage-matcha"
                    >
                      {project.title[locale]}
                    </Link>
                  </h3>

                  <p className="text-sm font-medium text-stage-matcha">
                    {project.tagline[locale]}
                  </p>

                  <p className="text-sm leading-relaxed text-stage-muted sm:text-base">
                    {project.summary[locale]}
                  </p>

                  <div className="rounded-xl border border-stage-hairline/90 bg-stage-subtle/45 p-3.5">
                    <p className="font-mono text-[10px] font-semibold tracking-[0.12em] uppercase text-stage-matcha">
                      {meta.highlightsLabel}
                    </p>
                    <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-stage-muted">
                      {highlights.map((note, noteIdx) => (
                        <li key={note} className="flex items-start gap-2">
                          <span className="mt-0.5 shrink-0 font-mono text-[10px] font-semibold text-stage-matcha font-tabular">
                            0{noteIdx + 1}
                          </span>
                          <span>{note}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {project.hasWipNotice && project.wipNotice ? (
                    <p className="border-l-2 border-stage-camellia pl-3.5 text-xs leading-relaxed text-stage-muted">
                      {project.wipNotice[locale]}
                    </p>
                  ) : null}

                  <ul aria-label={`${project.title[locale]} stack`} className="flex flex-wrap gap-1.5 pt-1">
                    {project.stack.map((tech) => (
                      <li key={tech} className="rounded-md border border-stage-hairline bg-stage-subtle/60 px-2.5 py-1 font-mono text-[10.5px] leading-none text-stage-muted">
                        {tech}
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-3">
                    <Link
                      href={`/${locale}/work/${project.slug}`}
                      className="craft-interactive inline-flex min-h-[44px] items-center gap-2 rounded-full bg-stage-matcha px-5 py-2 text-sm font-semibold text-[#132322] hover:opacity-90"
                    >
                      <span>{dict.work.readStory}</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </Link>

                    {project.publicRepos.length > 0 ? (
                      project.publicRepos.map((repo) => (
                        <a
                          key={repo.url}
                          href={repo.url}
                          target="_blank"
                          rel="noreferrer"
                          className="craft-interactive group inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs font-medium text-stage-muted hover:text-stage-ink"
                        >
                          <span>{repo.label}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                        </a>
                      ))
                    ) : (
                      <>
                        <Link
                          href={`/${locale}/work/${project.slug}#architecture`}
                          className="craft-interactive group inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-stage-hairline bg-stage-subtle/60 px-4 py-2 font-mono text-xs font-medium text-stage-ink hover:border-stage-matcha hover:text-stage-matcha"
                        >
                          <GitBranch className="h-3.5 w-3.5 text-stage-matcha" aria-hidden="true" />
                          <span>{meta.architectureCta}</span>
                        </Link>
                        <a
                          href={`mailto:abyannz2003@gmail.com?subject=${encodeURIComponent(`Demo request: ${project.title.en}`)}`}
                          className="craft-interactive group inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs text-stage-muted hover:text-stage-matcha"
                        >
                          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{dict.work.privateDemoCta}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                        </a>
                      </>
                    )}
                  </div>
                </div>

                <div className={isEven ? "lg:order-1 lg:col-span-6" : "lg:col-span-6"}>
                  {project.deviceKind === "phone" ? (
                    <CelenganDevicePreview locale={locale} />
                  ) : (
                    <ArisuDevicePreview locale={locale} />
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {/* Self-Hosted Selected Earlier Builds Strip (Zero unstable external links) */}
        <div data-scroll-reveal className="mt-8 border-t border-stage-hairline pt-14">
          <div className="max-w-2xl">
            <p className="font-mono text-[10.5px] font-semibold tracking-[0.14em] text-stage-matcha">{meta.earlierIndexLabel}</p>
            <h3 className="mt-1.5 font-display text-2xl text-stage-ink sm:text-3xl">{dict.work.archiveTitle}</h3>
            <p className="mt-2 text-sm leading-relaxed text-stage-muted">{dict.work.archiveSubtitle}</p>
          </div>

          <div data-stagger-group className="mt-8 grid gap-6 md:grid-cols-2">
            {dict.work.archiveItems.map((item) => (
              <article
                key={item.id}
                data-stagger-item
                className="flex flex-col justify-between gap-5 rounded-2xl border border-stage-hairline/70 bg-stage-subtle/60 p-5 sm:p-6"
              >
                <div className="space-y-4">
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                    {item.imageSrc ? (
                      <div className="mx-auto shrink-0 rounded-2xl bg-[#0a1312] p-2.5 shadow-inner sm:mx-0">
                        <div className="relative w-[98px] overflow-hidden rounded-[20px] border-[3px] border-[#263c3a] bg-[#070e0d] p-0.5 shadow-lg">
                          <div aria-hidden="true" className="absolute top-1.5 left-1/2 z-10 h-1.5 w-7 -translate-x-1/2 rounded-full bg-[#070e0d]/95 ring-1 ring-white/10" />
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.imageSrc}
                            alt={item.imageAlt ?? item.title}
                            width={374}
                            height={846}
                            loading="lazy"
                            className="h-[184px] w-full rounded-[15px] object-cover object-center"
                          />
                        </div>
                      </div>
                    ) : null}

                    <div className="min-w-0 flex-1 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-[11px] text-stage-matcha font-tabular">
                          {item.indexNumber} · {item.year} · {item.category}
                        </span>
                        <span className="rounded-full border border-stage-hairline bg-stage/60 px-2.5 py-0.5 font-mono text-[10px] text-stage-muted">
                          {item.badge}
                        </span>
                      </div>
                      <h4 className="font-display text-xl leading-snug text-stage-ink">{item.title}</h4>
                      <p className="text-xs leading-relaxed text-stage-muted sm:text-sm">{item.summary}</p>
                    </div>
                  </div>

                  {item.architectureFlow && item.architectureFlow.length > 0 ? (
                    <ArchitecturePipelineSvg
                      steps={item.architectureFlow}
                      label={item.pipelineLabel ?? meta.pipelineLabel}
                    />
                  ) : null}

                  {item.architectureNote ? (
                    <details className="group rounded-xl border border-stage-hairline/80 bg-stage/50 px-3.5 py-2.5">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-mono text-[11px] font-medium text-stage-ink marker:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stage-matcha">
                        <span className="text-stage-matcha">{meta.archNoteLabel}</span>
                        <ChevronDown className="h-3.5 w-3.5 text-stage-muted transition-transform duration-150 group-open:rotate-180" aria-hidden="true" />
                      </summary>
                      <p className="mt-2 border-t border-stage-hairline/70 pt-2 text-xs leading-relaxed text-stage-muted">
                        {item.architectureNote}
                      </p>
                    </details>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stage-hairline/80 pt-3.5">
                  <ul className="flex flex-wrap gap-1.5">
                    {item.stack.map((tech) => (
                      <li key={tech} className="rounded-md bg-stage/65 px-2 py-0.5 font-mono text-[10px] leading-snug text-stage-muted">
                        {tech}
                      </li>
                    ))}
                  </ul>

                  {item.actionHref && item.actionLabel ? (
                    <a
                      href={item.actionHref}
                      className="craft-interactive group inline-flex min-h-[36px] shrink-0 items-center gap-1 font-mono text-[11px] font-medium text-stage-matcha hover:text-stage-ink"
                    >
                      <span>{item.actionLabel}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                    </a>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </GallerySpotlightBand>
  );
}

import { ArrowUpRight, ChevronDown, FileCode2 } from "lucide-react";
import Link from "next/link";
import { ENGINEERING_NOTES } from "@/data/engineering-notes";
import type { Locale } from "@/i18n";

const NOTES_COPY: Record<
  Locale,
  {
    kicker: string;
    heading: string;
    subtitle: string;
    contextLabel: string;
    decisionLabel: string;
    tradeoffLabel: string;
    inspectLabel: string;
  }
> = {
  en: {
    kicker: "ENGINEERING NOTES · ADR",
    heading: "Selected architecture decisions.",
    subtitle: "Short, factual trade-off notes behind the systems above — no synthetic benchmarks.",
    contextLabel: "Context",
    decisionLabel: "Decision",
    tradeoffLabel: "Trade-off",
    inspectLabel: "Inspect system",
  },
  id: {
    kicker: "CATATAN TEKNIS · ADR",
    heading: "Keputusan arsitektur pilihan.",
    subtitle: "Catatan singkat dan faktual tentang trade-off di balik sistem di atas — tanpa angka karangan.",
    contextLabel: "Konteks",
    decisionLabel: "Keputusan",
    tradeoffLabel: "Trade-off",
    inspectLabel: "Lihat sistem",
  },
  ja: {
    kicker: "設計メモ · ADR",
    heading: "主なアーキテクチャ判断。",
    subtitle: "上記の各システムで選んだ技術的トレードオフを簡潔にまとめています。",
    contextLabel: "背景",
    decisionLabel: "判断",
    tradeoffLabel: "トレードオフ",
    inspectLabel: "詳細を見る",
  },
};

export function EngineeringNotes({ locale }: { locale: Locale }) {
  const copy = NOTES_COPY[locale];

  return (
    <section
      aria-labelledby="engineering-notes-heading"
      className="border-b border-hairline bg-canvas"
    >
      <div className="mx-auto w-full max-w-5xl px-5 py-12 sm:px-10 sm:py-16 lg:px-14">
        <div
          data-scroll-reveal
          className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium tracking-[0.14em] uppercase text-matcha font-tabular">
              <FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.kicker}</span>
            </p>
            <h2
              id="engineering-notes-heading"
              className="mt-2 font-display text-2xl tracking-tight text-ink sm:text-3xl"
            >
              {copy.heading}
            </h2>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-muted sm:text-right sm:text-sm">
            {copy.subtitle}
          </p>
        </div>

        <div data-stagger-group className="mt-7 divide-y divide-hairline rounded-2xl border border-hairline bg-surface/65">
          {ENGINEERING_NOTES.map((note, idx) => (
            <details
              key={note.id}
              data-stagger-item
              open={idx === 0}
              className="group px-5 py-4 sm:px-6"
            >
              <summary className="flex cursor-pointer list-none items-start justify-between gap-4 marker:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-matcha sm:items-center">
                <div className="flex min-w-0 flex-col gap-1 sm:flex-row sm:items-center sm:gap-3.5">
                  <span className="w-fit shrink-0 rounded-md border border-matcha/35 bg-matcha/10 px-2 py-0.5 font-mono text-[10.5px] font-semibold text-matcha font-tabular">
                    {note.code}
                  </span>
                  <span className="font-display text-lg leading-snug text-ink transition-colors duration-150 group-hover:text-matcha sm:text-xl">
                    {note.title[locale]}
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-2.5 pt-0.5 sm:pt-0">
                  <span className="hidden rounded-full border border-hairline bg-rail/60 px-2.5 py-0.5 font-mono text-[10.5px] text-muted sm:inline-flex">
                    {note.project}
                  </span>
                  <ChevronDown
                    className="h-4 w-4 text-muted transition-transform duration-150 group-open:rotate-180"
                    aria-hidden="true"
                  />
                </div>
              </summary>

              <div className="mt-4 grid gap-4 border-t border-hairline/80 pt-4 text-xs leading-relaxed sm:grid-cols-3 sm:text-[13px]">
                <div>
                  <p className="font-mono text-[10px] font-semibold tracking-[0.12em] uppercase text-muted">
                    {copy.contextLabel}
                  </p>
                  <p className="mt-1.5 text-muted">{note.context[locale]}</p>
                </div>
                <div>
                  <p className="font-mono text-[10px] font-semibold tracking-[0.12em] uppercase text-matcha">
                    {copy.decisionLabel}
                  </p>
                  <p className="mt-1.5 text-ink">{note.decision[locale]}</p>
                </div>
                <div>
                  <p className="font-mono text-[10px] font-semibold tracking-[0.12em] uppercase text-muted">
                    {copy.tradeoffLabel}
                  </p>
                  <p className="mt-1.5 text-muted">{note.tradeoff[locale]}</p>
                </div>
              </div>

              {note.href ? (
                <div className="mt-3.5 flex justify-end">
                  {note.external ? (
                    <a
                      href={note.href}
                      target="_blank"
                      rel="noreferrer"
                      className="craft-interactive group/link inline-flex min-h-[36px] items-center gap-1 font-mono text-[11px] font-medium text-matcha hover:text-ink"
                    >
                      <span>{copy.inspectLabel} · {note.project}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" aria-hidden="true" />
                    </a>
                  ) : (
                    <Link
                      href={`/${locale}${note.href}`}
                      className="craft-interactive group/link inline-flex min-h-[36px] items-center gap-1 font-mono text-[11px] font-medium text-matcha hover:text-ink"
                    >
                      <span>{copy.inspectLabel} · {note.project}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              ) : null}
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

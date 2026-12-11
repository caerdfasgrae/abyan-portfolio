import { ArrowDownRight, FileText } from "lucide-react";
import Link from "next/link";
import type { Dictionary, Locale } from "@/i18n";

export function EditorialHero({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  return (
    <section className="border-b border-hairline">
      <div className="mx-auto max-w-6xl px-4 pt-12 pb-14 sm:px-6 sm:pt-16 sm:pb-20 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="inline-flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-widest text-accent">
              <span className="inline-block h-2 w-2 rounded-[1px] bg-accent" aria-hidden="true" />
              <span>{dict.hero.eyebrow}</span>
            </p>

            <h1 className="mt-5 font-display text-3xl font-bold tracking-tight text-ink sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]">
              {dict.hero.headline}
            </h1>

            <p className="mt-6 max-w-2xl text-base text-muted sm:text-lg">
              {dict.hero.subheadline}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#work"
                className="editorial-interactive inline-flex min-h-[44px] items-center gap-2 rounded bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent hover:bg-accent-hover"
              >
                <span>{dict.hero.primaryCta}</span>
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link
                href={`/${locale}/resume`}
                className="editorial-interactive inline-flex min-h-[44px] items-center gap-2 rounded border border-hairline bg-surface px-5 py-2.5 text-sm font-semibold text-ink hover:bg-subtle"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                <span>{dict.hero.secondaryCta}</span>
              </Link>
            </div>
          </div>

          <div className="border-l-2 border-accent pl-5 lg:col-span-4">
            <p className="font-mono text-xs font-medium uppercase tracking-widest text-muted">
              {dict.hero.availabilityLabel}
            </p>
            <p className="mt-2 text-sm font-medium text-ink">
              {dict.hero.availabilityValue}
            </p>
            <dl className="mt-5 space-y-2 border-t border-hairline pt-4 font-mono text-xs text-muted">
              <div className="flex justify-between gap-4">
                <dt>Base</dt>
                <dd className="text-ink">Jakarta, ID / Japan</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt>Languages</dt>
                <dd className="text-ink">ID · EN · JP (N5-&gt;N4/N3)</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt>Verification</dt>
                <dd className="text-accent">Git + Official PDFs</dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 divide-y divide-hairline rounded border border-hairline bg-surface sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
          {dict.hero.proofItems.map((item) => (
            <div key={item.label} className="p-5">
              <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-muted">
                {item.label}
              </p>
              <p className="mt-2 font-mono text-2xl font-bold tracking-tight text-ink font-tabular">
                {item.value}
              </p>
              <p className="mt-1.5 text-xs text-muted">{item.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

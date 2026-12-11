import { ArrowUpRight, FileText, Github, Linkedin, Mail } from "lucide-react";
import Link from "next/link";
import { EVIDENCE_SNAPSHOT } from "@/data/evidence";
import type { Dictionary, Locale } from "@/i18n";

export function EditorialFooter({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  return (
    <footer className="no-print border-t border-hairline bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs font-medium uppercase tracking-widest text-accent">
              {dict.footer.eyebrow}
            </p>
            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              {dict.footer.headline}
            </h2>
            <p className="mt-3 max-w-2xl text-sm text-muted sm:text-base">
              {dict.footer.subtext}
            </p>
          </div>

          <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
            <a
              href="mailto:abyannz2003@gmail.com"
              className="editorial-interactive inline-flex min-h-[44px] items-center gap-2 rounded bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent hover:bg-accent-hover"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>{dict.footer.emailCta}</span>
            </a>
            <Link
              href={`/${locale}/resume`}
              className="editorial-interactive inline-flex min-h-[44px] items-center gap-2 rounded border border-hairline bg-canvas px-4 py-2.5 text-sm font-semibold text-ink hover:bg-subtle"
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              <span>{dict.footer.resumeCta}</span>
            </Link>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-hairline pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="https://github.com/caerdfasgrae"
              target="_blank"
              rel="noreferrer"
              className="editorial-interactive inline-flex min-h-[44px] items-center gap-1.5 font-medium text-ink hover:text-accent"
            >
              <Github className="h-4 w-4" aria-hidden="true" />
              <span>GitHub</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href="https://linkedin.com/in/abyannandanaz"
              target="_blank"
              rel="noreferrer"
              className="editorial-interactive inline-flex min-h-[44px] items-center gap-1.5 font-medium text-ink hover:text-accent"
            >
              <Linkedin className="h-4 w-4" aria-hidden="true" />
              <span>LinkedIn</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href="/llms.txt"
              className="editorial-interactive inline-flex min-h-[44px] items-center gap-1 font-mono text-muted hover:text-accent"
            >
              <span>/llms.txt</span>
            </a>
          </div>

          <div className="flex flex-col gap-1 sm:text-right">
            <p className="font-mono font-tabular">
              {dict.footer.syncedPrefix}: {EVIDENCE_SNAPSHOT.synced_at} ·{" "}
              {EVIDENCE_SNAPSHOT.summary.total_verified_commits} commits
            </p>
            <p>{dict.footer.privacyNote}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}

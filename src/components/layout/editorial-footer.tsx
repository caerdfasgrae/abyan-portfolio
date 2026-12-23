import { ArrowUpRight, FileText, Mail } from "lucide-react";
import Link from "next/link";
import { MagneticCta } from "@/components/motion/magnetic-cta";
import { CopyInlineButton } from "@/components/ui/copy-inline-button";
import type { Dictionary, Locale } from "@/i18n";

export function EditorialFooter({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  return (
    <footer className="no-print bg-rail">
      <div className="mx-auto max-w-5xl px-6 py-14 sm:px-10 lg:px-14">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <h2 className="font-display text-3xl leading-tight text-ink sm:text-4xl">
              {dict.footer.headline}
            </h2>
            <p className="mt-3 max-w-xl text-sm text-muted sm:text-base">
              {dict.footer.subtext}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 lg:col-span-5 lg:justify-end">
            <MagneticCta>
              <a
                href="mailto:abyannz2003@gmail.com"
                className="craft-interactive inline-flex min-h-[44px] items-center gap-2 rounded-full bg-matcha px-5 py-2.5 text-sm font-semibold text-on-matcha hover:bg-matcha-hover"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>{dict.footer.emailCta}</span>
              </a>
            </MagneticCta>
            <CopyInlineButton
              value="abyannz2003@gmail.com"
              toastText="abyannz2003@gmail.com copied"
              ariaLabel="Copy email address"
            />
            <Link
              href={`/${locale}/resume`}
              className="craft-interactive inline-flex min-h-[44px] items-center gap-2 rounded-full border border-hairline bg-canvas px-5 py-2.5 text-sm font-semibold text-ink hover:bg-surface"
            >
              <FileText className="h-4 w-4 text-matcha" aria-hidden="true" />
              <span>{dict.footer.resumeCta}</span>
            </Link>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-hairline pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-5">
            <a
              href="https://github.com/caerdfasgrae"
              target="_blank"
              rel="noreferrer"
              className="craft-interactive inline-flex min-h-[44px] items-center gap-1 font-medium text-ink hover:text-matcha"
            >
              <span>GitHub</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href="https://linkedin.com/in/abyannandanaz"
              target="_blank"
              rel="noreferrer"
              className="craft-interactive inline-flex min-h-[44px] items-center gap-1 font-medium text-ink hover:text-matcha"
            >
              <span>LinkedIn</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href="/llms.txt"
              className="craft-interactive inline-flex min-h-[44px] items-center font-mono text-muted hover:text-matcha"
            >
              /llms.txt
            </a>
          </div>

          <p>{dict.footer.privacyNote}</p>
        </div>
      </div>
    </footer>
  );
}

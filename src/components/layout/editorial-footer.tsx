"use client";

import { ArrowUp, ArrowUpRight, FileText, Mail } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MagneticCta } from "@/components/motion/magnetic-cta";
import { CopyInlineButton } from "@/components/ui/copy-inline-button";
import type { Dictionary, Locale } from "@/i18n";

const FOOTER_COPY: Record<
  Locale,
  {
    colophonKicker: string;
    copyToast: string;
    copyAria: string;
    backToTop: string;
    edition: string;
  }
> = {
  en: {
    colophonKicker: "Colophon · Contact",
    copyToast: "abyannz2003@gmail.com copied",
    copyAria: "Copy email address",
    backToTop: "Back to top",
    edition: "Matcha & Rain Monograph · v3.0",
  },
  id: {
    colophonKicker: "Kolofon · Kontak",
    copyToast: "abyannz2003@gmail.com disalin",
    copyAria: "Salin alamat email",
    backToTop: "Kembali ke atas",
    edition: "Monograf Matcha & Rain · v3.0",
  },
  ja: {
    colophonKicker: "奥付・連絡先",
    copyToast: "abyannz2003@gmail.com をコピーしました",
    copyAria: "メールアドレスをコピー",
    backToTop: "トップへ戻る",
    edition: "Matcha & Rain Monograph · v3.0",
  },
};

export function EditorialFooter({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const pathname = usePathname() || "";
  const copy = FOOTER_COPY[locale];

  if (pathname.endsWith("/desk")) return null;

  const handleBackToTop = () => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
  };

  return (
    <footer className="no-print border-t border-hairline bg-rail">
      <div className="mx-auto max-w-5xl px-5 py-12 sm:px-10 sm:py-14 lg:px-14">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="editorial-kicker mb-4">{copy.colophonKicker}</p>
            <h2 className="font-display text-3xl leading-tight text-ink sm:text-4xl">
              {dict.footer.headline}
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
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
              toastText={copy.copyToast}
              ariaLabel={copy.copyAria}
            />
            <Link
              href={`/${locale}/resume`}
              className="craft-interactive inline-flex min-h-[44px] items-center gap-2 rounded-full border border-hairline bg-canvas px-5 py-2.5 text-sm font-semibold text-ink hover:border-matcha/60 hover:bg-surface"
            >
              <FileText className="h-4 w-4 text-matcha" aria-hidden="true" />
              <span>{dict.footer.resumeCta}</span>
            </Link>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-hairline pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-5">
            <a
              href="https://github.com/caerdfasgrae"
              target="_blank"
              rel="noreferrer"
              className="craft-interactive editorial-link-underline inline-flex min-h-[44px] items-center gap-1 font-medium text-ink hover:text-matcha"
            >
              <span>GitHub</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href="https://linkedin.com/in/abyannandanaz"
              target="_blank"
              rel="noreferrer"
              className="craft-interactive editorial-link-underline inline-flex min-h-[44px] items-center gap-1 font-medium text-ink hover:text-matcha"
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

          <button
            type="button"
            onClick={handleBackToTop}
            className="craft-interactive inline-flex min-h-[44px] w-fit cursor-pointer items-center gap-2 rounded-full border border-hairline bg-canvas px-4 font-mono text-[11px] text-ink hover:border-matcha/60 hover:text-matcha"
          >
            <ArrowUp className="h-3.5 w-3.5 text-matcha" aria-hidden="true" />
            <span>{copy.backToTop}</span>
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-1.5 border-t border-hairline/60 pt-4 text-[11px] text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>{dict.footer.privacyNote}</p>
          <p className="font-mono font-tabular text-[10px]">{copy.edition}</p>
        </div>
      </div>
    </footer>
  );
}

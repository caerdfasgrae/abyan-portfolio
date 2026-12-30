import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CommandPalette } from "@/components/layout/command-palette";
import { EditorialFooter } from "@/components/layout/editorial-footer";
import { LocaleHtmlSync } from "@/components/layout/locale-html-sync";
import { MonographRail } from "@/components/layout/monograph-rail";
import { SpatialToastViewport } from "@/components/ui/spatial-toast";
import { getDictionary, isLocale, LOCALES, type Locale } from "@/i18n";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);

  return {
    title: {
      absolute: dict.meta.siteTitle,
    },
    description: dict.meta.siteDescription,
    alternates: {
      canonical: `/${locale}`,
      languages: {
        en: "/en",
        ja: "/ja",
        id: "/id",
      },
    },
    openGraph: {
      title: dict.meta.siteTitle,
      description: dict.meta.siteDescription,
      locale: locale === "ja" ? "ja_JP" : locale === "id" ? "id_ID" : "en_US",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: dict.meta.siteTitle,
      description: dict.meta.siteDescription,
    },
  };
}

const PERSON_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Abyan Nandana Zachary",
  jobTitle: "IT Student & Junior Developer",
  email: "mailto:abyannz2003@gmail.com",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Jakarta",
    addressCountry: "ID",
  },
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "Universitas Darma Persada",
  },
  sameAs: [
    "https://github.com/caerdfasgrae",
    "https://linkedin.com/in/abyannandanaz",
  ],
  knowsLanguage: ["Indonesian", "English", "Japanese"],
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) {
    notFound();
  }
  const locale: Locale = rawLocale;
  const dict = getDictionary(locale);

  const jpFontsStylesheet =
    locale === "ja"
      ? "https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;700&family=Shippori+Mincho:wght@500;700&display=swap"
      : null;

  return (
    <>
      {jpFontsStylesheet ? <link rel="stylesheet" href={jpFontsStylesheet} /> : null}
      <LocaleHtmlSync locale={locale} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON_JSON_LD) }}
      />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-matcha focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-on-matcha"
      >
        {dict.nav.skipToContent}
      </a>
      <div className="lg:flex lg:min-h-dvh">
        <MonographRail locale={locale} dict={dict} />
        <div className="min-w-0 flex-1">
          <main id="main-content">{children}</main>
          <EditorialFooter locale={locale} dict={dict} />
        </div>
      </div>
      <CommandPalette locale={locale} dict={dict} />
      <SpatialToastViewport />
    </>
  );
}

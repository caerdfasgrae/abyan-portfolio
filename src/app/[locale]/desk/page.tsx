import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DeskExperience } from "@/components/desk/desk-experience";
import { isLocale, LOCALES, type Locale } from "@/i18n";

const DESK_META: Record<Locale, { title: string; description: string; noscriptTitle: string; lite: string; resume: string }> = {
  en: {
    title: "3D Interactive Desk — Abyan Nandana Zachary",
    description:
      "Explore Abyan Nandana Zachary's Matcha & Rain 3D developer studio desk bridging Jakarta and Saitama. Inspect Arisu AI, CelenganKita, Amazfit Bip Max (WIP), PeDaS #1, matcha chawan, and ambient rain audio.",
    noscriptTitle: "Abyan Nandana Zachary — Interactive 3D Desk (JavaScript disabled)",
    lite: "Open Lite Mode Portfolio",
    resume: "Open Printable A4 Resume",
  },
  id: {
    title: "Meja 3D Interaktif — Abyan Nandana Zachary",
    description:
      "Jelajahi meja studio 3D Matcha & Rain milik Abyan Nandana Zachary yang menghubungkan Jakarta dan Saitama. Inspeksi Arisu AI, CelenganKita, Amazfit Bip Max (WIP), PeDaS #1, chawan matcha, dan audio hujan.",
    noscriptTitle: "Abyan Nandana Zachary — Meja 3D Interaktif (JavaScript nonaktif)",
    lite: "Buka Portofolio Mode Ringan",
    resume: "Buka Resume A4 Siap Cetak",
  },
  ja: {
    title: "3D インタラクティブデスク — Abyan Nandana Zachary",
    description:
      "ジャカルタと埼玉を結ぶ Abyan Nandana Zachary の Matcha & Rain 3D エンジニアデスク。Arisu AI、CelenganKita、Amazfit Bip Max (WIP)、PeDaS 全国1位、抹茶茶碗、雨の環境音を体験できます。",
    noscriptTitle: "Abyan Nandana Zachary — 3D インタラクティブデスク（JavaScript 無効）",
    lite: "ライトモードのポートフォリオを開く",
    resume: "印刷用 A4 レジュメを開く",
  },
};

const DESK_PERSON_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Abyan Nandana Zachary",
  jobTitle: "Software Engineer",
  url: "https://abyan-portofolio.cloud.run",
  email: "mailto:abyannz2003@gmail.com",
  sameAs: [
    "https://github.com/caerdfasgrae",
    "https://linkedin.com/in/abyannandanaz",
  ],
  subjectOf: "https://abyan-portofolio.cloud.run/llms.txt",
};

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
  const meta = DESK_META[locale];

  return {
    title: {
      absolute: meta.title,
    },
    description: meta.description,
    alternates: {
      canonical: `/${locale}/desk`,
      languages: {
        en: "/en/desk",
        ja: "/ja/desk",
        id: "/id/desk",
      },
    },
    openGraph: {
      title: meta.title,
      description: meta.description,
      locale: locale === "ja" ? "ja_JP" : locale === "id" ? "id_ID" : "en_US",
      images: [
        {
          url: "/brand/og-cover.png",
          width: 1200,
          height: 630,
          alt: meta.title,
        },
      ],
    },
  };
}

export default async function DeskLocalePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }
  const meta = DESK_META[locale];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(DESK_PERSON_JSON_LD) }}
      />
      <DeskExperience locale={locale} />
      <noscript>
        <section className="mx-auto max-w-xl px-6 py-10 text-sm">
          <h1 className="font-display text-xl font-medium">{meta.noscriptTitle}</h1>
          <p className="mt-2">{meta.description}</p>
          <ul className="mt-4 flex flex-wrap gap-4 underline">
            <li><a href={`/${locale}`}>{meta.lite}</a></li>
            <li><a href={`/${locale}/resume`}>{meta.resume}</a></li>
            <li><a href="mailto:abyannz2003@gmail.com">abyannz2003@gmail.com</a></li>
            <li><a href="https://github.com/caerdfasgrae" rel="noopener noreferrer">GitHub</a></li>
            <li><a href="https://linkedin.com/in/abyannandanaz" rel="noopener noreferrer">LinkedIn</a></li>
            <li><a href="/llms.txt">/llms.txt</a></li>
          </ul>
        </section>
      </noscript>
    </>
  );
}

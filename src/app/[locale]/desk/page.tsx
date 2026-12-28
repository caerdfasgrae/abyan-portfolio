import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DeskExperience } from "@/components/desk/desk-experience";
import { isLocale, LOCALES, type Locale } from "@/i18n";

const DESK_META: Record<Locale, { title: string; description: string }> = {
  en: {
    title: "3D Interactive Desk — Abyan Nandana Zachary",
    description:
      "Explore Abyan Nandana Zachary's Matcha & Rain 3D developer studio desk bridging Jakarta and Saitama. Inspect Arisu AI, CelenganKita, Amazfit Bip Max (WIP), PeDaS #1, matcha chawan, and ambient rain audio.",
  },
  id: {
    title: "Meja 3D Interaktif — Abyan Nandana Zachary",
    description:
      "Jelajahi meja studio 3D Matcha & Rain milik Abyan Nandana Zachary yang menghubungkan Jakarta dan Saitama. Inspeksi Arisu AI, CelenganKita, Amazfit Bip Max (WIP), PeDaS #1, chawan matcha, dan audio hujan.",
  },
  ja: {
    title: "3D インタラクティブデスク — Abyan Nandana Zachary",
    description:
      "ジャカルタと埼玉を結ぶ Abyan Nandana Zachary の Matcha & Rain 3D エンジニアデスク。Arisu AI、CelenganKita、Amazfit Bip Max (WIP)、PeDaS 全国1位、抹茶茶碗、雨の環境音を体験できます。",
  },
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

  return <DeskExperience locale={locale} />;
}

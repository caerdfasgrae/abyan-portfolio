import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DeskExperience } from "@/components/desk/desk-experience";
import { isLocale, LOCALES, type Locale } from "@/i18n";

const DESK_META: Record<Locale, { title: string; description: string }> = {
  en: {
    title: "3D Interactive Desk — Muhammad Abyan Nasywa",
    description:
      "Explore Abyan's cozy stylized Japanese Lo-Fi engineer desk in 3D. Inspect Arisu, PeDaS #1, Amazfit Bip Max (WIP), CelenganKita, matcha chawan, and ambient rain audio.",
  },
  id: {
    title: "Meja 3D Interaktif — Muhammad Abyan Nasywa",
    description:
      "Jelajahi meja kerja Lo-Fi Jepang bergaya 3D milik Abyan. Inspeksi Arisu, PeDaS #1, Amazfit Bip Max (WIP), CelenganKita, chawan matcha, dan audio hujan ambien.",
  },
  ja: {
    title: "3D インタラクティブデスク — Muhammad Abyan Nasywa",
    description:
      "アビヤンの日本の Lo-Fi エンジニアデスクを 3D で探索。Arisu、PeDaS #1、Amazfit Bip Max (WIP)、CelenganKita、抹茶茶碗、雨の環境音に触れられます。",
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

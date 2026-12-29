import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PrintableResume } from "@/components/resume/printable-resume";
import { getDictionary, isLocale, LOCALES } from "@/i18n";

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
      absolute: dict.meta.resumeTitle,
    },
    description: dict.meta.resumeDescription,
    alternates: {
      canonical: `/${locale}/resume`,
      languages: {
        en: "/en/resume",
        ja: "/ja/resume",
        id: "/id/resume",
      },
    },
    openGraph: {
      title: dict.meta.resumeTitle,
      description: dict.meta.resumeDescription,
      type: "profile",
    },
    twitter: {
      card: "summary_large_image",
      title: dict.meta.resumeTitle,
      description: dict.meta.resumeDescription,
    },
  };
}

export default async function ResumeLocalePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }
  const dict = getDictionary(locale);

  return <PrintableResume locale={locale} dict={dict} />;
}

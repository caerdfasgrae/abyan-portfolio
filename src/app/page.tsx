import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Abyan Nandana Zachary — Software Engineer",
  description:
    "Personal engineering portfolio of Abyan Nandana Zachary — CelenganKita, Arisu AI, 1st Place National PeDaS 2026, and cross-cultural engineering experience across Indonesia and Japan.",
  alternates: {
    canonical: "/en",
    languages: {
      en: "/en",
      id: "/id",
      ja: "/ja",
    },
  },
};

export default async function RootIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string | string[] }>;
}) {
  const modeParam = (await searchParams)?.mode;
  const mode = Array.isArray(modeParam) ? modeParam[0] : modeParam;

  if (mode === "3d" || mode === "desk") {
    redirect("/en/desk");
  }

  redirect("/en");
}

import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Abyan Nandana Zachary — Software Engineer",
  description:
    "Software Engineer building full-stack web apps, Java Spring Boot systems, and open-source MCP & AI agent tooling. CelenganKita, Arisu AI, 1st Place National PeDaS 2026, interactive 3D portfolio desk, and lightweight portfolio view.",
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

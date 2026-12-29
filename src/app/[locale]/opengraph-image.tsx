import { isLocale, LOCALES, type Locale } from "@/i18n";
import { OG_IMAGE_SIZE, renderPortfolioOgCard } from "@/lib/og-card";

export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";
export const alt = "Abyan Nandana Zachary — Software Engineer Portfolio";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

const HOME_OG_COPY: Record<Locale, { badge: string; title: string; subtitle: string }> = {
  en: {
    badge: "EN · PORTFOLIO",
    title: "Practical everyday apps & open-source MCP automation.",
    subtitle:
      "Software Engineer Intern at PT Softem Mitra Indonesia (Java 21 / Spring Boot) · 1st Place National PeDaS 2026 · CelenganKita & Arisu AI.",
  },
  id: {
    badge: "ID · PORTOFOLIO",
    title: "Aplikasi harian & tools otomasi MCP open-source.",
    subtitle:
      "Software Engineer Intern di PT Softem Mitra Indonesia (Java 21 / Spring Boot) · Juara 1 Nasional PeDaS 2026 · CelenganKita & Arisu AI.",
  },
  ja: {
    badge: "JA · JAPANESE EDITION",
    title: "Practical apps & open-source MCP tooling (JP Edition).",
    subtitle:
      "PT Softem Mitra Indonesia (Java 21 / Spring Boot) · PeDaS 2026 #1 National · 6 Months Work Experience in Japan · JLPT N5.",
  },
};

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "en";
  const copy = HOME_OG_COPY[locale];

  return renderPortfolioOgCard({
    kicker: "SOFTWARE ENGINEER · JAKARTA · INDONESIA–JAPAN",
    title: copy.title,
    subtitle: copy.subtitle,
    localeBadge: copy.badge,
    tags: ["Java 21 / Spring Boot", "Next.js · Supabase", "FastMCP · Chrome CDP", "PeDaS 2026 #1"],
    routePath: `/${locale}`,
  });
}

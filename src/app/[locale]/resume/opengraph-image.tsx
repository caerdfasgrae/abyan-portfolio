import { isLocale, LOCALES, type Locale } from "@/i18n";
import { OG_IMAGE_SIZE, renderPortfolioOgCard } from "@/lib/og-card";

export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";
export const alt = "Printable A4 Resume — Abyan Nandana Zachary";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "en";

  return renderPortfolioOgCard({
    kicker: "PRINTABLE A4 RESUME · CURRICULUM VITAE",
    title: "Abyan Nandana Zachary — IT Student & Junior Developer",
    subtitle:
      "PT Softem Mitra Indonesia (Java 21 / Spring Boot) · PeDaS 2026 National #1 · CelenganKita · Arisu AI · GPA 3.83 / 4.00.",
    localeBadge: `${locale.toUpperCase()} · A4 RESUME`,
    tags: ["Java 21 / Spring Boot", "Next.js · TypeScript", "Python · FastMCP", "JLPT N5 · EN/ID/JA"],
    routePath: `/${locale}/resume`,
  });
}

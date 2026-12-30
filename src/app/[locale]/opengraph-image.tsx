import { isLocale, LOCALES, type Locale } from "@/i18n";
import { OG_IMAGE_SIZE, renderPortfolioOgCard } from "@/lib/og-card";

export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";
export const alt = "Abyan Nandana Zachary — IT Student & Junior Developer Portfolio";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

const HOME_OG_COPY: Record<Locale, { badge: string; title: string; subtitle: string }> = {
  en: {
    badge: "EN · PORTFOLIO",
    title: "Practical everyday apps & open-source MCP tools.",
    subtitle:
      "IT student & Java 21 / Spring Boot intern at PT Softem Mitra Indonesia · 1st Place National PeDaS 2026 · CelenganKita & Arisu AI.",
  },
  id: {
    badge: "ID · PORTOFOLIO",
    title: "Aplikasi harian & tools otomasi MCP open-source.",
    subtitle:
      "Mahasiswa IT & magang Java 21 / Spring Boot di PT Softem Mitra Indonesia · Juara 1 Nasional PeDaS 2026 · CelenganKita & Arisu AI.",
  },
  ja: {
    badge: "JA · JAPANESE EDITION",
    title: "Practical apps & open-source MCP tools (JP Edition).",
    subtitle:
      "IT student & Java 21 / Spring Boot intern at PT Softem Mitra Indonesia · PeDaS 2026 #1 National · JLPT N5.",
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
    kicker: "IT STUDENT & JUNIOR DEVELOPER · JAKARTA",
    title: copy.title,
    subtitle: copy.subtitle,
    localeBadge: copy.badge,
    tags: ["Java 21 / Spring Boot", "Next.js · Supabase", "FastMCP · Chrome CDP", "PeDaS 2026 #1"],
    routePath: `/${locale}`,
  });
}

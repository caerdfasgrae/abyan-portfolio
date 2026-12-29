import { CASE_STUDIES, getCaseStudyBySlug } from "@/data/projects";
import { isLocale, LOCALES, type Locale } from "@/i18n";
import { OG_IMAGE_SIZE, renderPortfolioOgCard } from "@/lib/og-card";

export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";
export const alt = "Engineering Case Study — Abyan Nandana Zachary";

export function generateStaticParams() {
  const params: Array<{ locale: string; slug: string }> = [];
  for (const locale of LOCALES) {
    for (const project of CASE_STUDIES) {
      params.push({ locale, slug: project.slug });
    }
  }
  return params;
}

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: raw, slug } = await params;
  const locale: Locale = isLocale(raw) ? raw : "en";
  const project = getCaseStudyBySlug(slug) ?? CASE_STUDIES[0]!;
  const safeLocale: Locale = locale === "ja" ? "en" : locale;

  return renderPortfolioOgCard({
    kicker: `CASE STUDY ${project.indexNumber} · ${project.year} · ${project.repoVisibility.toUpperCase()}`,
    title: project.title[safeLocale],
    subtitle: project.tagline[safeLocale],
    localeBadge: `${locale.toUpperCase()} · ARCHITECTURE`,
    tags: project.stack.slice(0, 4),
    routePath: `/${locale}/work/${project.slug}`,
  });
}

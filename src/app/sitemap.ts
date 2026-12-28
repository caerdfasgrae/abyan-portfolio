import type { MetadataRoute } from "next";
import { CASE_STUDIES } from "@/data/projects";
import { LOCALES } from "@/i18n";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://abyan-portofolio.cloud.run";

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];
  const lastModified = new Date();

  for (const locale of LOCALES) {
    entries.push({
      url: `${SITE_URL}/${locale}`,
      lastModified,
      changeFrequency: "monthly",
      priority: 1,
    });
    entries.push({
      url: `${SITE_URL}/${locale}/resume`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    });
    entries.push({
      url: `${SITE_URL}/${locale}/desk`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.85,
    });
    for (const project of CASE_STUDIES) {
      entries.push({
        url: `${SITE_URL}/${locale}/work/${project.slug}`,
        lastModified,
        changeFrequency: "monthly",
        priority: 0.9,
      });
    }
  }

  return entries;
}

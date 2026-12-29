import { isLocale, LOCALES, type Locale } from "@/i18n";
import { OG_IMAGE_SIZE, renderPortfolioOgCard } from "@/lib/og-card";

export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";
export const alt = "3D Interactive Portfolio Desk — Abyan Nandana Zachary";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

const DESK_OG_COPY: Record<Locale, { badge: string; title: string; subtitle: string }> = {
  en: {
    badge: "EN · 3D STUDIO DESK",
    title: "Matcha & Rain Interactive 3D Developer Desk.",
    subtitle:
      "Explore 8 interactive exhibits and 5 studio controls in WebGL2: 3D monitor flowcharts, CelenganKita phone, PeDaS #1 plaque, Lo-Fi & rain.",
  },
  id: {
    badge: "ID · MEJA STUDIO 3D",
    title: "Meja Kerja 3D Interaktif — Matcha & Rain Studio.",
    subtitle:
      "Jelajahi 8 objek pameran dan 5 kontrol suasana di WebGL2: monitor 3D, layar CelenganKita, plakat PeDaS #1, audio Lo-Fi & hujan.",
  },
  ja: {
    badge: "JA · 3D STUDIO DESK",
    title: "Interactive 3D Developer Studio Desk (JP Edition).",
    subtitle:
      "WebGL2 3D desk with Blender Cycles AO/GI lightmaps, 8 interactive exhibits, 5 ambience controls, WIB/JST dual clock, and guided tour.",
  },
};

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "en";
  const copy = DESK_OG_COPY[locale];

  return renderPortfolioOgCard({
    kicker: "WEBGL2 · BLENDER CYCLES AO/GI · THREE.JS",
    title: copy.title,
    subtitle: copy.subtitle,
    localeBadge: copy.badge,
    tags: ["8 Interactive Exhibits", "5 Ambience Controls", "30s Guided Tour", "WIB · JST Clock"],
    routePath: `/${locale}/desk`,
  });
}

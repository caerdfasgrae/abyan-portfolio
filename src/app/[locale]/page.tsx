import { notFound } from "next/navigation";
import { CaseStudyIndex } from "@/components/home/case-study-index";
import { CredentialsSection } from "@/components/home/credentials-section";
import { EditorialHero } from "@/components/home/editorial-hero";
import { ExperienceTimeline } from "@/components/home/experience-timeline";
import { ArchitectureExplorer } from "@/components/interactive/architecture-explorer";
import { CASE_STUDIES } from "@/data/projects";
import { getDictionary, isLocale } from "@/i18n";

export default async function HomeLocalePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }
  const dict = getDictionary(locale);

  return (
    <>
      <EditorialHero locale={locale} dict={dict} />
      <CaseStudyIndex locale={locale} dict={dict} />

      <section id="architecture" className="scroll-mt-20 border-b border-hairline">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-8 max-w-2xl">
            <p className="font-mono text-xs font-medium uppercase tracking-widest text-accent">
              {dict.explorer.sectionLabel}
            </p>
            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-ink sm:text-4xl">
              {dict.explorer.sectionTitle}
            </h2>
            <p className="mt-3 text-sm text-muted sm:text-base">
              {dict.explorer.sectionSubtitle}
            </p>
          </div>

          <ArchitectureExplorer
            locale={locale}
            dict={dict}
            projects={CASE_STUDIES}
            showProjectTabs
          />
        </div>
      </section>

      <ExperienceTimeline dict={dict} />
      <CredentialsSection dict={dict} />
    </>
  );
}

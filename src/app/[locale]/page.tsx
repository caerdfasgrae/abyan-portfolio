import { notFound } from "next/navigation";
import { EngineeringNotes } from "@/components/home/engineering-notes";
import { ExperienceTimeline } from "@/components/home/experience-timeline";
import { HonorsSection } from "@/components/home/honors-section";
import { MatchaHero } from "@/components/home/matcha-hero";
import { StudioDeskInvitation } from "@/components/home/studio-desk-invitation";
import { SystemsShowcase } from "@/components/home/systems-showcase";
import { EditorialScrollChoreography } from "@/components/motion/editorial-scroll-choreography";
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
    <EditorialScrollChoreography>
      <MatchaHero locale={locale} dict={dict} />
      <SystemsShowcase locale={locale} dict={dict} />
      <EngineeringNotes locale={locale} />
      <HonorsSection locale={locale} dict={dict} />
      <ExperienceTimeline locale={locale} dict={dict} />
      <StudioDeskInvitation locale={locale} />
    </EditorialScrollChoreography>
  );
}

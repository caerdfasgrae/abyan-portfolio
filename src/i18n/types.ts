export type Locale = "en" | "ja" | "id";

export const LOCALES: readonly Locale[] = ["en", "ja", "id"] as const;

export function isLocale(value: string): value is Locale {
  return value === "en" || value === "ja" || value === "id";
}

export interface ExperienceItem {
  id: string;
  period: string;
  role: string;
  organization: string;
  location: string;
  highlights: string[];
  tags: string[];
}

export interface CredentialItem {
  id: string;
  title: string;
  issuer: string;
  year: string;
  kind: "award" | "certification";
}

export interface OpenSourceItem {
  name: string;
  url: string;
  summary: string;
  tag: string;
  quickStartCmd?: string;
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export interface ArchiveItem {
  id: "changhong-ar" | "springboot-rbac" | "arisu-watch";
  indexNumber: string;
  year: string;
  category: string;
  title: string;
  summary: string;
  stack: string[];
  badge: string;
  pipelineLabel?: string;
  architectureFlow?: string[];
  architectureNote?: string;
  actionHref?: string;
  actionLabel?: string;
  imageSrc?: string;
  imageAlt?: string;
}

export interface Dictionary {
  meta: {
    siteTitle: string;
    siteDescription: string;
    resumeTitle: string;
    resumeDescription: string;
  };
  nav: {
    skipToContent: string;
    intro: string;
    systems: string;
    honors: string;
    experience: string;
    resume: string;
    switchThemeToDark: string;
    switchThemeToLight: string;
    openMenu: string;
    closeMenu: string;
    railTagline: string;
  };
  hero: {
    locationLine: string;
    headline: string;
    subheadline: string;
    primaryCta: string;
    secondaryCta: string;
    sceneCaption: string;
  };
  work: {
    sectionTitle: string;
    sectionSubtitle: string;
    readStory: string;
    viewRepo: string;
    privateDemoCta: string;
    archiveTitle: string;
    archiveSubtitle: string;
    archiveItems: ArchiveItem[];
  };
  honors: {
    sectionTitle: string;
    pedasHeadline: string;
    pedasSubtitle: string;
    pedasDetail: string;
    pedasRepoLabel: string;
    openSourceTitle: string;
    openSourceItems: OpenSourceItem[];
    certificationsTitle: string;
    skillsTitle: string;
    items: CredentialItem[];
    skillGroups: SkillGroup[];
  };
  caseStudy: {
    backToWork: string;
    storyHeading: string;
    capabilitiesHeading: string;
    architectureHeading: string;
    activeNodeLabel: string;
    mechanismLabel: string;
    tradeoffLabel: string;
    selectNodeHint: string;
    sourceCodeLabel: string;
    wipCalloutTitle: string;
    nextProjectLabel: string;
  };
  experience: {
    sectionTitle: string;
    educationTitle: string;
    educationSchool: string;
    educationDegree: string;
    educationMeta: string;
    educationCoursework: string;
    items: ExperienceItem[];
  };
  footer: {
    headline: string;
    subtext: string;
    emailCta: string;
    resumeCta: string;
    privacyNote: string;
  };
  resume: {
    backHome: string;
    printButton: string;
    privacyBanner: string;
    photoAlt: string;
    summaryHeading: string;
    summaryBody: string;
    experienceHeading: string;
    projectsHeading: string;
    educationHeading: string;
    credentialsHeading: string;
    skillsHeading: string;
  };
}

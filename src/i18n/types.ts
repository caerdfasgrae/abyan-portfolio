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

export interface SkillGroup {
  category: string;
  items: string[];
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
    work: string;
    architecture: string;
    experience: string;
    credentials: string;
    resume: string;
    switchThemeToDark: string;
    switchThemeToLight: string;
    openMenu: string;
    closeMenu: string;
  };
  hero: {
    eyebrow: string;
    headline: string;
    subheadline: string;
    primaryCta: string;
    secondaryCta: string;
    availabilityLabel: string;
    availabilityValue: string;
    proofItems: Array<{ label: string; value: string; detail: string }>;
  };
  work: {
    sectionLabel: string;
    sectionTitle: string;
    sectionSubtitle: string;
    filters: {
      all: string;
      fullstack: string;
      ai: string;
      tooling: string;
    };
    inspectCaseStudy: string;
    commitsLabel: string;
    verifiedLabel: string;
    emptyFilter: string;
  };
  explorer: {
    sectionLabel: string;
    sectionTitle: string;
    sectionSubtitle: string;
    selectNodeHint: string;
    activeNodeLabel: string;
    mechanismLabel: string;
    tradeoffLabel: string;
    openFullCaseStudy: string;
  };
  caseStudy: {
    backToWork: string;
    contextHeading: string;
    constraintsHeading: string;
    architectureHeading: string;
    benchmarksHeading: string;
    verifiedProofHeading: string;
    sourceCodeLabel: string;
    internalNoteLabel: string;
    nextProjectLabel: string;
  };
  experience: {
    sectionLabel: string;
    sectionTitle: string;
    educationLabel: string;
    educationSchool: string;
    educationDegree: string;
    educationMeta: string;
    educationCoursework: string;
    items: ExperienceItem[];
  };
  credentials: {
    sectionLabel: string;
    sectionTitle: string;
    awardsHeading: string;
    certificationsHeading: string;
    skillsHeading: string;
    verifiedBadge: string;
    items: CredentialItem[];
    skillGroups: SkillGroup[];
  };
  footer: {
    eyebrow: string;
    headline: string;
    subtext: string;
    emailCta: string;
    resumeCta: string;
    syncedPrefix: string;
    privacyNote: string;
  };
  resume: {
    backHome: string;
    printButton: string;
    privacyBanner: string;
    summaryHeading: string;
    summaryBody: string;
    experienceHeading: string;
    projectsHeading: string;
    educationHeading: string;
    credentialsHeading: string;
    skillsHeading: string;
  };
}

import type { Dictionary } from "./types";

export const en: Dictionary = {
  meta: {
    siteTitle: "Abyan Nandana Zachary — Software Engineer",
    siteDescription:
      "Software Engineer building CelenganKita and Arisu AI, 1st Place National Winner at PeDaS 2026, with cross-cultural work experience in Saitama, Japan and PT Softem Mitra Indonesia.",
    resumeTitle: "Resume — Abyan Nandana Zachary",
    resumeDescription:
      "Print-ready A4 software engineering resume covering PT Softem Mitra Indonesia, Ninomiya Manufacturing Saitama Japan, PeDaS 2026 National 1st Place, CelenganKita, and Arisu AI.",
  },
  nav: {
    skipToContent: "Skip to main content",
    intro: "Introduction",
    systems: "Selected Systems",
    honors: "Honors & Stack",
    experience: "Experience",
    resume: "Resume (A4)",
    switchThemeToDark: "Switch to night pine theme",
    switchThemeToLight: "Switch to morning mist theme",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    railTagline: "Software Engineer · Jakarta & Saitama experience",
    railMeta: "UNSADA · Softem · Japan",
  },
  hero: {
    locationLine: "Jakarta, Indonesia · Six months on-site in Chichibu, Saitama",
    headline:
      "Crafting calm everyday software and personal AI tools across web, mobile, and wearables.",
    subheadline:
      "Information Technology undergraduate at Universitas Darma Persada and Software Engineer Intern at PT Softem Mitra Indonesia. Winner of 1st Place National at Pesta Data Nasional (PeDaS) 2026, pairing Japanese enterprise discipline with warm, human-focused products.",
    primaryCta: "Explore CelenganKita & Arisu AI",
    secondaryCta: "Open A4 Resume",
    sceneCaption: "Matcha Leaves — Interactive Three.js",
    sceneHint: "Move cursor to stir the breeze",
    sceneReducedLabel: "Matcha Leaves — Static Botanical View",
  },
  work: {
    sectionTitle: "Two Systems Built for Real Daily Use",
    sectionSubtitle:
      "Rather than listing throwaway demos, this space focuses on the two personal ecosystems I actively build and live with.",
    readStory: "Explore system & architecture",
    inDevelopmentBadge: "Smartwatch: In Active Development",
    viewRepo: "GitHub Repository",
  },
  honors: {
    sectionTitle: "Recognition & Craft",
    pedasHeadline: "1st Place National — Pesta Data Nasional (PeDaS) 2026",
    pedasSubtitle: "Also awarded 1st Place DKI Jakarta · APTIKOM Fest 2026 x PANDI",
    pedasDetail:
      "Built the winning machine learning classification workflow for Indonesia's .id domain threat dataset alongside PANDI, balancing strict zero-leakage validation with clear, explainable threat signals.",
    certificationsTitle: "Certifications & Language",
    skillsTitle: "Tools & Technologies",
    items: [
      {
        id: "pedas-nat",
        title: "1st Place National — Pesta Data Nasional (PeDaS) 2026",
        issuer: "APTIKOM Fest 2026 x PANDI",
        year: "2026",
        kind: "award",
      },
      {
        id: "pedas-dki",
        title: "1st Place DKI Jakarta — Pesta Data Nasional (PeDaS) 2026",
        issuer: "APTIKOM Fest 2026 x PANDI",
        year: "2026",
        kind: "award",
      },
      {
        id: "komdigi-ads",
        title: "Associate Data Scientist + Python (National)",
        issuer: "Ministry of Communication & Digital Affairs (Komdigi DTS)",
        year: "2026",
        kind: "certification",
      },
      {
        id: "komdigi-dss",
        title: "Data Scientist Supervisor & Fundamental of Deep Learning",
        issuer: "Ministry of Communication & Digital Affairs (Komdigi DTS)",
        year: "2026",
        kind: "certification",
      },
      {
        id: "cisco-cyberops",
        title: "CyberOps Associate & IT Essentials",
        issuer: "Cisco Networking Academy",
        year: "2026 / 2024",
        kind: "certification",
      },
      {
        id: "jlpt",
        title: "JLPT N5 (Actively pursuing N4 / N3 · 6-Month Japan Experience)",
        issuer: "The Japan Foundation",
        year: "2024",
        kind: "certification",
      },
    ],
    skillGroups: [
      {
        category: "Backend & Enterprise",
        items: ["Java 21", "Spring Boot", "Apache POI", "PostgreSQL / Supabase", "MySQL", "Apache SVN"],
      },
      {
        category: "Web, Mobile & 3D",
        items: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Capacitor Android", "Three.js / VRM", "Zepp OS"],
      },
      {
        category: "Data & AI Automation",
        items: ["Python", "LightGBM & CatBoost", "Scikit-Learn", "Multimodal OCR", "MCP Tooling", "Figma"],
      },
    ],
  },
  caseStudy: {
    backToWork: "Back to home",
    storyHeading: "Why I Built It",
    capabilitiesHeading: "What It Does Today",
    architectureHeading: "How the Pieces Connect",
    activeNodeLabel: "Selected Part",
    mechanismLabel: "How It Works",
    tradeoffLabel: "Design Note",
    selectNodeHint: "Click any component to inspect how it fits together",
    sourceCodeLabel: "View Source on GitHub",
    wipCalloutTitle: "Honest Status Note — Smartwatch Edition",
    nextProjectLabel: "Next system",
  },
  experience: {
    sectionTitle: "Experience & Education",
    educationTitle: "Education",
    educationSchool: "Universitas Darma Persada (UNSADA) — Jakarta, Indonesia",
    educationDegree: "Bachelor of Information Technology · Expected Graduation 2027",
    educationMeta: "GPA 3.83 / 4.00",
    educationCoursework:
      "Algorithms & Data Structures, Object-Oriented Programming, Database Systems, Computer Vision, Web Programming",
    items: [
      {
        id: "softem",
        period: "Aug 2026 – Present",
        role: "Software Engineer Intern",
        organization: "PT Softem Mitra Indonesia",
        location: "Jakarta, Indonesia (Japanese Enterprise Standards)",
        highlights: [
          "Developed enterprise backend services and dynamic Excel reporting modules (Chohyou) using Java 21, Spring Boot, and Apache POI for municipal welfare systems.",
          "Performed unit testing and layout specification audits for core report generation following Japanese corporate checklists.",
          "Managed multi-developer Subversion (SVN) workflows, resolving merge conflicts and authoring structured Pre-Commit Verification Reports under Hou-Ren-So standards.",
          "Built internal QA review automation scripts to streamline code-rule checks and team synchronization.",
        ],
        tags: ["Java 21", "Spring Boot", "Apache POI", "SVN", "Hou-Ren-So"],
      },
      {
        id: "ninomiya",
        period: "Sep 2025 – Mar 2026",
        role: "Manufacturing & Operations Intern",
        organization: "Ninomiya Manufacturing Co., Ltd.",
        location: "Chichibu, Saitama, Japan",
        highlights: [
          "Completed a six-month on-site operational internship in Saitama inside a full Japanese-speaking production environment.",
          "Analyzed historical operational logs collected from workplace iPad records to pinpoint and resolve production bottlenecks.",
          "Standardized work instruction formats (SOP) and visual communication materials for the picking division.",
        ],
        tags: ["On-Site Japan", "Operations Analysis", "SOP Design", "Japanese"],
      },
      {
        id: "shollu",
        period: "May 2022 – Mar 2023",
        role: "UI/UX Design Intern",
        organization: "Shollu Phillein Technology",
        location: "Indonesia",
        highlights: [
          "Designed web application interfaces and reusable Figma component systems to improve visual consistency.",
          "Collaborated with engineering teams on product deliverables and explored VR prototyping using Unity and Oculus Quest 2.",
        ],
        tags: ["Figma", "Design Systems", "UI/UX", "Unity VR"],
      },
    ],
  },
  footer: {
    headline: "Let's build something thoughtful together.",
    subtext:
      "Open to software engineering roles, Japan-bridge opportunities, and meaningful technical collaborations.",
    emailCta: "abyannz2003@gmail.com",
    resumeCta: "Open A4 Resume",
    privacyNote: "Personal phone number and NDA client specifics are intentionally omitted from this public site.",
  },
  resume: {
    backHome: "Back to portfolio",
    printButton: "Print / Save as PDF (A4)",
    privacyBanner:
      "Public A4 edition: personal phone number is redacted. Direct contact via email or LinkedIn.",
    summaryHeading: "Profile",
    summaryBody:
      "Information Technology undergraduate at Universitas Darma Persada (GPA 3.83/4.00) and 1st Place National Winner at Pesta Data Nasional (PeDaS) 2026. Combines Java 21 / Spring Boot enterprise reporting experience at PT Softem Mitra Indonesia with full-stack mobile/web development (CelenganKita) and personal AI systems (Arisu AI), grounded in a 6-month on-site internship in Saitama, Japan.",
    experienceHeading: "Experience",
    projectsHeading: "Selected Systems",
    educationHeading: "Education",
    credentialsHeading: "Honors & Certifications",
    skillsHeading: "Technical & Language Skills",
  },
};

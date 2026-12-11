import type { Dictionary } from "./types";

export const en: Dictionary = {
  meta: {
    siteTitle: "Abyan Nandana Zachary — Software Engineer & Applied ML",
    siteDescription:
      "Evidence-backed engineering portfolio of Abyan Nandana Zachary: Java/Spring Boot enterprise systems, Next.js/TypeScript full-stack mobile apps, and applied machine learning.",
    resumeTitle: "Executive Resume — Abyan Nandana Zachary",
    resumeDescription:
      "Print-ready A4 engineering resume covering software engineering, Japan internship experience, and applied machine learning.",
  },
  nav: {
    skipToContent: "Skip to main content",
    work: "Work",
    architecture: "Architecture",
    experience: "Experience",
    credentials: "Credentials",
    resume: "Resume",
    switchThemeToDark: "Switch to dark mode",
    switchThemeToLight: "Switch to light mode",
    openMenu: "Open navigation menu",
    closeMenu: "Close navigation menu",
  },
  hero: {
    eyebrow: "Jakarta, Indonesia · Japan Cross-Cultural Engineering",
    headline:
      "Building reliable backend systems, mobile-first products, and explainable ML pipelines.",
    subheadline:
      "Information Technology undergraduate (GPA 3.83/4.00) and Software Engineer Intern at PT Softem Mitra Indonesia. Experienced across Java 21 / Spring Boot enterprise reporting, Next.js / Supabase dual-platform PWAs, and national-winning threat detection models—grounded in six months of on-site work in Saitama, Japan.",
    primaryCta: "Inspect Selected Work",
    secondaryCta: "View Print-Ready Resume",
    availabilityLabel: "Focus Areas",
    availabilityValue:
      "Full-Stack Engineering · Enterprise Backend (Java/Spring) · Applied ML",
    proofItems: [
      {
        label: "PeDaS 2026 National",
        value: "1st Place",
        detail: "APTIKOM Fest x PANDI (.id threat ML)",
      },
      {
        label: "Academic Standing",
        value: "3.83 / 4.00",
        detail: "B.Sc. Information Technology, UNSADA",
      },
      {
        label: "Japan On-Site",
        value: "6 Months",
        detail: "Saitama internship · Hou-Ren-So workflow",
      },
      {
        label: "Verified Shipped Code",
        value: "85 / 85",
        detail: "Passing automated tests on CelenganKita",
      },
    ],
  },
  work: {
    sectionLabel: "01 / Selected Engineering Work",
    sectionTitle: "Systems built for real constraints, audited with real metrics.",
    sectionSubtitle:
      "Every metric below is traced directly to repository history, official competition records, or automated verification suites.",
    filters: {
      all: "All Systems",
      fullstack: "Full-Stack & Mobile",
      ai: "Applied ML",
      tooling: "Engineering Tooling",
    },
    inspectCaseStudy: "Inspect architecture & proof",
    commitsLabel: "verified commits",
    verifiedLabel: "Evidence Verified",
    emptyFilter: "No case studies match this filter yet.",
  },
  explorer: {
    sectionLabel: "02 / Interactive Architecture Lab",
    sectionTitle: "Inspect how each system handles failure, privacy, and latency.",
    sectionSubtitle:
      "Select a project tab and click any node in the diagram to examine the concrete engineering mechanism and trade-off behind it.",
    selectNodeHint: "Select any architecture node to inspect details",
    activeNodeLabel: "Selected Component",
    mechanismLabel: "Engineering Mechanism",
    tradeoffLabel: "Trade-Off & Guardrail",
    openFullCaseStudy: "Open full case study",
  },
  caseStudy: {
    backToWork: "Back to all systems",
    contextHeading: "Problem & Operational Context",
    constraintsHeading: "Hard Constraints & Invariants",
    architectureHeading: "Interactive System Architecture",
    benchmarksHeading: "Empirical Evaluation & Proof",
    verifiedProofHeading: "Repository & Verification Provenance",
    sourceCodeLabel: "View Repository on GitHub",
    internalNoteLabel: "Generalized public case study (NDA-compliant)",
    nextProjectLabel: "Next case study",
  },
  experience: {
    sectionLabel: "03 / Experience & Education",
    sectionTitle: "Enterprise discipline across Japanese and Indonesian teams.",
    educationLabel: "Education",
    educationSchool: "Universitas Darma Persada (UNSADA) — Jakarta, Indonesia",
    educationDegree: "Bachelor of Information Technology · Expected 2027",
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
          "Engineered enterprise backend services and dynamic Excel reporting modules (Chohyou) using Java 21, Spring Boot, and Apache POI for municipal welfare systems.",
          "Executed unit testing and layout specification audits for core report generation to maintain zero-defect compliance with Japanese enterprise checklists.",
          "Managed multi-developer Subversion (SVN) synchronization and authored structured Pre-Commit Verification Reports adhering to Hou-Ren-So reporting standards.",
          "Built internal QA review automation scripts to speed up issue-tracking verification and code-rule audits.",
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
          "Completed a six-month on-site operational internship in Saitama, operating daily inside a full Japanese-speaking production environment.",
          "Analyzed historical operational logs collected from workplace iPad records to pinpoint and resolve recurring production bottlenecks.",
          "Standardized work instruction formats (SOP) and visual communication guides for the picking division.",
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
          "Designed structured web application interfaces and reusable Figma component systems to tighten visual consistency across deliverables.",
          "Collaborated with engineering teams on product releases and explored interactive VR prototyping with Unity and Oculus Quest 2.",
        ],
        tags: ["Figma", "Design Systems", "UI/UX", "Unity VR"],
      },
    ],
  },
  credentials: {
    sectionLabel: "04 / Verified Credentials & Stack",
    sectionTitle: "Awards, national certifications, and tools proven in shipped code.",
    awardsHeading: "Competition Honors",
    certificationsHeading: "Certifications & Language",
    skillsHeading: "Shipped Engineering Stack",
    verifiedBadge: "Verified Record",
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
        items: ["Java 21", "Spring Boot", "Apache POI", "PostgreSQL / Supabase RLS", "MySQL", "REST & Webhooks"],
      },
      {
        category: "Frontend & Mobile",
        items: ["Next.js 15 App Router", "React 19", "TypeScript", "Tailwind CSS v4", "Capacitor Android", "Flutter / Dart"],
      },
      {
        category: "Applied ML & Evaluation",
        items: ["Python", "LightGBM", "CatBoost", "Scikit-Learn", "Multimodal OCR / Vision", "Explainable AI (XAI)"],
      },
      {
        category: "Workflow & Quality Gates",
        items: ["Git & GitHub Actions", "Apache Subversion (SVN)", "WCAG 2.2 Accessibility", "Automated Contract Tests", "Figma", "Hou-Ren-So"],
      },
    ],
  },
  footer: {
    eyebrow: "Contact & Collaboration",
    headline: "Open to Software Engineering, Applied ML, and Japan-bridge roles.",
    subtext:
      "Reach out directly by email or LinkedIn for full-time graduate roles, internships, or technical collaborations.",
    emailCta: "Email abyannz2003@gmail.com",
    resumeCta: "Open Print-Ready Resume",
    syncedPrefix: "Evidence snapshot synced",
    privacyNote: "Public-safe portfolio · Personal phone & NDA client details intentionally omitted.",
  },
  resume: {
    backHome: "Back to portfolio",
    printButton: "Print / Save as PDF (A4)",
    privacyBanner:
      "Public-safe A4 edition: personal phone number is redacted. Direct contact via email or LinkedIn.",
    summaryHeading: "Profile Summary",
    summaryBody:
      "Information Technology undergraduate at Universitas Darma Persada (GPA 3.83/4.00) and National 1st Place Winner at PeDaS 2026. Combines Java 21 / Spring Boot enterprise reporting discipline with Next.js / Supabase dual-platform mobile engineering and applied machine learning. Proven cross-cultural adaptability through a 6-month on-site internship in Saitama, Japan.",
    experienceHeading: "Work Experience",
    projectsHeading: "Selected Verified Projects",
    educationHeading: "Education",
    credentialsHeading: "Awards & Certifications",
    skillsHeading: "Technical & Language Skills",
  },
};

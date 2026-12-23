import type { Dictionary } from "./types";

export const en: Dictionary = {
  meta: {
    siteTitle: "Abyan Nandana Zachary | Software Engineer",
    siteDescription:
      "Portfolio of Abyan Nandana Zachary: CelenganKita, Arisu AI (open-source MCP & YAML workflow tools), 1st Place National at PeDaS 2026, on-site internship in Saitama, Japan and PT Softem Mitra Indonesia.",
    resumeTitle: "Resume (A4) | Abyan Nandana Zachary",
    resumeDescription:
      "Printable A4 software engineering resume covering PT Softem Mitra Indonesia, Ninomiya Manufacturing in Saitama, PeDaS 2026 National 1st Place, CelenganKita, and Arisu AI.",
  },
  nav: {
    skipToContent: "Skip to main content",
    intro: "About",
    systems: "Projects",
    honors: "Honors & Open Source",
    experience: "Experience",
    resume: "Resume (A4)",
    switchThemeToDark: "Switch to dark mode",
    switchThemeToLight: "Switch to light mode",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    railTagline: "Software Engineer · Jakarta & Saitama",
  },
  hero: {
    locationLine: "Jakarta, Indonesia · Software Engineer",
    headline:
      "I build practical everyday apps and open-source local AI tools across web, mobile, and desktop.",
    subheadline:
      "I am an IT undergraduate at Universitas Darma Persada and a Software Engineer Intern at PT Softem Mitra Indonesia. Winner of 1st Place National at PeDaS 2026, with six months of on-site internship experience in Saitama, Japan.",
    primaryCta: "See CelenganKita & Arisu AI",
    secondaryCta: "Open Resume (A4)",
    sceneCaption:
      "Interactive 3D matcha tea-terrace topographic surface with contour elevation lines and calm water-tea ripples",
  },
  work: {
    sectionTitle: "Projects I Use Every Day",
    sectionSubtitle:
      "Two ecosystems I actively build, maintain, and rely on in my own daily workflow.",
    readStory: "Read details & architecture",
    viewRepo: "View on GitHub",
    privateDemoCta: "Private app · Request demo",
    archiveTitle: "Selected Earlier Builds",
    archiveSubtitle:
      "Self-hosted highlights from prior AR product training and Spring Boot backend engineering.",
    archiveItems: [
      {
        id: "changhong-ar",
        indexNumber: "03",
        year: "2026",
        category: "AR · Product Training",
        title: "Changhong AR Virtual Showcase",
        summary:
          "Mobile Augmented Reality product showcase built for retail promoter training, allowing teams to place and inspect 3D TV, AC, and refrigerator units on real tables.",
        stack: ["Unity", "AR Foundation", "Blender", "Vuforia"],
        badge: "Self-Hosted Capture",
        imageSrc: "/archive/changhong-ar-showcase.webp",
        imageAlt:
          "Changhong AR Virtual Showcase app placing a 3D television model onto a table with TV, AC, and refrigerator selectors",
      },
      {
        id: "springboot-rbac",
        indexNumber: "04",
        year: "2026",
        category: "Java · Backend Architecture",
        title: "Spring Boot Student Management API",
        summary:
          "Full-stack Java backend built around Spring Security, role-based access control, JWT + Google OAuth2 auth, JPA auditing, soft delete, CSV/Excel import-export, and 20+ unit & WebMvc tests.",
        stack: ["Java", "Spring Boot", "Spring Security", "JWT & OAuth2", "JPA / MySQL"],
        badge: "Architecture Summary",
        architectureFlow: [
          "REST & MVC API",
          "Spring Security · RBAC · JWT",
          "JPA Auditing · Soft Delete · 20+ Tests",
        ],
      },
    ],
  },
  honors: {
    sectionTitle: "Awards, Open Source & Stack",
    pedasHeadline: "1st Place National, Pesta Data Nasional (PeDaS) 2026",
    pedasSubtitle: "Also 1st Place DKI Jakarta · APTIKOM Fest 2026 x PANDI",
    pedasDetail:
      "Finished first nationally in the data science competition held with Indonesia's .id domain registry (PANDI). I built a domain threat classification pipeline with leak-free cross-validation and clear feature explanations.",
    pedasRepoLabel: "Inspect PEDAS-2026 on GitHub",
    openSourceTitle: "Public Open-Source Tools",
    openSourceItems: [
      {
        name: "arisu-computer-use",
        url: "https://github.com/caerdfasgrae/arisu-computer-use",
        summary: "Windows Computer Use MCP plugin with UIA, Native Chrome CDP, and zero-credit Arisu Lens v3.",
        tag: "Python · MCP",
      },
      {
        name: "arisu-flow",
        url: "https://github.com/caerdfasgrae/arisu-flow",
        summary: "Local-first YAML + MCP workflow engine with universal mcp.call bridging and Web Studio UI.",
        tag: "Python · YAML",
      },
      {
        name: "gdrive-onedrive-switch",
        url: "https://github.com/caerdfasgrae/gdrive-onedrive-switch",
        summary: "Zero-dependency Windows OneDrive to Google Drive Mirror switcher with Office AutoSave Tray Guard.",
        tag: "PowerShell · Win32",
      },
    ],
    certificationsTitle: "Certifications & Language",
    skillsTitle: "Tools & Technologies",
    items: [
      {
        id: "pedas-nat",
        title: "1st Place National, Pesta Data Nasional (PeDaS) 2026",
        issuer: "APTIKOM Fest 2026 x PANDI",
        year: "2026",
        kind: "award",
      },
      {
        id: "pedas-dki",
        title: "1st Place DKI Jakarta, Pesta Data Nasional (PeDaS) 2026",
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
        title: "JLPT N5 (studying toward N4 / N3 · 6 months in Japan)",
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
        items: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Capacitor Android", "Three.js / WebGL / GSAP", "Zepp OS"],
      },
      {
        category: "Data & AI Automation",
        items: ["Python", "LightGBM & CatBoost", "Scikit-Learn", "Multimodal OCR", "FastMCP & CDP", "Figma"],
      },
    ],
  },
  caseStudy: {
    backToWork: "Back to home",
    storyHeading: "Why I Built It",
    capabilitiesHeading: "What Works Today",
    architectureHeading: "How It Fits Together",
    activeNodeLabel: "Selected Part",
    mechanismLabel: "How It Works",
    tradeoffLabel: "Engineering Note",
    selectNodeHint: "Click any component to see its role",
    sourceCodeLabel: "View on GitHub",
    wipCalloutTitle: "Current Status (Smartwatch Edition)",
    nextProjectLabel: "See the other project",
  },
  experience: {
    sectionTitle: "Experience & Education",
    educationTitle: "Education",
    educationSchool: "Universitas Darma Persada (UNSADA), Jakarta",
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
        location: "Jakarta, Indonesia (Japanese Enterprise Team)",
        highlights: [
          "Worked on backend services and dynamic Excel reporting modules (Chohyou) with Java 21, Spring Boot, and Apache POI for municipal welfare systems in Japan.",
          "Ran unit tests and checked report layout specifications against Japanese corporate QA checklists.",
          "Handled multi-developer Apache Subversion (SVN) syncing, merge conflicts, and pre-commit verification notes following Hou-Ren-So reporting habits.",
          "Wrote internal helper scripts to speed up routine code-rule checks during QA reviews.",
        ],
        tags: ["Java 21", "Spring Boot", "Apache POI", "SVN", "Hou-Ren-So"],
      },
      {
        id: "changhong",
        period: "May 2026 – Jul 2026",
        role: "Assistant Training Supervisor",
        organization: "PT Changhong Meiling Electric Indonesia",
        location: "Jakarta, Indonesia",
        highlights: [
          "Built an Augmented Reality (AR) Virtual Showcase prototype using Unity, AR Foundation, Blender, and Vuforia for interactive 3D product training.",
          "Translated technical product specifications and competitor benchmarks into clear training materials for retail promoters and marketing teams.",
        ],
        tags: ["Unity", "AR Foundation", "Blender", "Vuforia", "Product Research"],
      },
      {
        id: "ninomiya",
        period: "Sep 2025 – Mar 2026",
        role: "Manufacturing & Operations Intern",
        organization: "Ninomiya Manufacturing Co., Ltd.",
        location: "Chichibu, Saitama, Japan",
        highlights: [
          "Completed a six-month on-site operational internship in Saitama inside a Japanese-speaking factory floor.",
          "Reviewed historical iPad operational logs to spot recurring production bottlenecks and contributed to internal workflow tools, including an internal Obentou ordering system.",
          "Rewrote standard work instructions (SOP) and visual guides for the picking division.",
        ],
        tags: ["On-Site Japan", "Operations Logs", "Internal Tools", "SOP", "Japanese"],
      },
      {
        id: "shollu",
        period: "May 2022 – Mar 2023",
        role: "UI/UX Design Intern",
        organization: "Shollu Phillein Technology",
        location: "Indonesia",
        highlights: [
          "Designed web interfaces and reusable Figma components to keep screens consistent across the product.",
          "Worked with developers during handoff and tested VR prototypes using Unity and Oculus Quest 2.",
        ],
        tags: ["Figma", "Design Systems", "UI/UX", "Unity VR"],
      },
    ],
  },
  footer: {
    headline: "Want to talk or work together?",
    subtext:
      "I am open to software engineering roles, Indonesia-Japan bridge positions, or technical collaborations.",
    emailCta: "abyannz2003@gmail.com",
    resumeCta: "Open A4 Resume",
    privacyNote: "Personal phone number and NDA client details are omitted from this public site.",
  },
  resume: {
    backHome: "Back to portfolio",
    printButton: "Print / Save as PDF (A4)",
    privacyBanner:
      "Public A4 edition: personal phone number is hidden. Reach me by email or LinkedIn.",
    photoAlt: "Portrait photo of Abyan Nandana Zachary",
    summaryHeading: "Profile",
    summaryBody:
      "IT undergraduate at Universitas Darma Persada (GPA 3.83/4.00) and 1st Place National Winner at Pesta Data Nasional (PeDaS) 2026. Currently a Java 21 / Spring Boot backend intern at PT Softem Mitra Indonesia, while building CelenganKita and open-source local AI tools (arisu-computer-use & arisu-flow). Previously completed a 6-month on-site internship in Saitama, Japan.",
    experienceHeading: "Experience",
    projectsHeading: "Selected Projects",
    educationHeading: "Education",
    credentialsHeading: "Awards & Certifications",
    skillsHeading: "Technical & Language Skills",
  },
};

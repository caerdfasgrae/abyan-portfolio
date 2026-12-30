import type { Dictionary } from "./types";

export const en: Dictionary = {
  meta: {
    siteTitle: "Abyan Nandana Zachary | IT Student & Junior Developer",
    siteDescription:
      "Portfolio of Abyan Nandana Zachary — IT student and junior developer building practical web/mobile apps (CelenganKita), open-source MCP automation tools (Arisu Automation), Java 21 / Spring Boot systems at PT Softem, and 1st Place National PeDaS 2026.",
    resumeTitle: "Resume (A4) | Abyan Nandana Zachary",
    resumeDescription:
      "Printable A4 resume covering PT Softem Mitra Indonesia (Java 21 / Spring Boot), PeDaS 2026 National 1st Place, CelenganKita, Arisu Automation, Changhong AR, and UNSADA.",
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
    railTagline: "IT Student & Junior Dev · Web, Java & Python",
  },
  hero: {
    locationLine: "Jakarta, Indonesia · IT Student & Junior Developer",
    headline:
      "I learn by building practical everyday apps and small tools I actually use.",
    subheadline:
      "IT undergraduate at Universitas Darma Persada (GPA 3.83) and interning with Java 21 / Spring Boot at PT Softem Mitra Indonesia. 1st Place National winner at PeDaS 2026.",
    primaryCta: "Explore Projects",
    secondaryCta: "Resume (A4)",
    sceneCaption:
      "Morning green tea hills with soft sunlight and light valley mist",
  },
  work: {
    sectionTitle: "Projects I Build & Use",
    sectionSubtitle:
      "Two apps I actively maintain and use myself, plus AR, Java backend, and wearable R&D builds.",
    readStory: "Read details & flow",
    viewRepo: "View on GitHub",
    privateDemoCta: "Private app · Request demo",
    archiveTitle: "AR, Backend & Wearable Builds",
    archiveSubtitle:
      "Hands-on work from retail product training (Unity + ARCore), a Spring Boot backend project, and a separate smartwatch companion prototype.",
    archiveItems: [
      {
        id: "changhong-ar",
        indexNumber: "03",
        year: "2026",
        category: "AR · Product Training",
        title: "Changhong AR Virtual Showcase",
        summary:
          "Markerless Android AR app built for product demos and retail promoter training, placing 3D TV, AC, and fridge models directly on real floors, tables, and walls.",
        stack: ["Unity", "AR Foundation", "ARCore", "Blender"],
        badge: "App Screenshot",
        pipelineLabel: "How it works",
        architectureFlow: [
          "Unity · AR Foundation",
          "ARCore Plane Detection (No Markers)",
          "Blender 3D Models · Placement Rules",
        ],
        architectureNote:
          "No printed markers needed: ARCore detects real surfaces so TV and AC models can sit on tables or walls, while refrigerators stay locked to flat floors or tables with rotate, scale, and spec info.",
        actionHref: "#exp-changhong",
        actionLabel: "See Changhong role",
        imageSrc: "/archive/changhong-ar-showcase.webp",
        imageAlt:
          "Changhong AR Virtual Showcase app placing a 3D television model onto a table with TV, AC, and refrigerator selectors",
      },
      {
        id: "springboot-rbac",
        indexNumber: "04",
        year: "2026",
        category: "Java · Backend Practice",
        title: "Spring Boot Student Management API",
        summary:
          "Java backend project with Spring Security login (JWT + Google OAuth2), Admin/Student role checks, soft delete so records are kept safely, CSV/Excel import-export, and 20+ unit & WebMvc tests.",
        stack: ["Java", "Spring Boot", "Spring Security", "JWT & OAuth2", "JPA / MySQL"],
        badge: "Interactive Demo",
        pipelineLabel: "Request flow",
        architectureFlow: [
          "REST & MVC API",
          "Spring Security · Role Check · JWT",
          "Soft Delete · Audit Log · 20+ Tests",
        ],
        architectureNote:
          "Separates what admins and students can access using JWT roles, marks deleted students inactive instead of erasing rows from MySQL, and automatically records created/updated times.",
        actionHref: "#exp-softem",
        actionLabel: "See Java backend experience",
      },
      {
        id: "arisu-watch",
        indexNumber: "05",
        year: "2026",
        category: "Wearable · Companion R&D",
        title: "Arisu Watch (Amazfit Bip Max)",
        summary:
          "A separate wearable experiment from the Arisu family, independent from the desktop automation repos above. Runs a custom Arisu watchface on physical Amazfit Bip Max hardware alongside concept UI screens for BLE voice replies and quick alerts.",
        stack: ["Zepp OS", "Amazfit Bip Max", "BLE Side Service", "Gemini TTS (WIP)"],
        badge: "Prototype UI · WIP",
        pipelineLabel: "How it connects",
        architectureFlow: [
          "Amazfit Bip Max Watchface",
          "BLE Side Service (Phone Bridge)",
          "Gemini TTS · Concept Voice UI (WIP)",
        ],
        architectureNote:
          "The watchface runs on real Amazfit Bip Max hardware (see Real Photo). The Voice UI and Alerts UI shown here are clean concept mockups illustrating the target companion flow while BLE audio transfer stability is still being debugged.",
        actionHref: "/desk?focus=DESK_WATCH_AMAZFIT",
        actionLabel: "Inspect 3D Watch",
      },
    ],
  },
  honors: {
    sectionTitle: "Awards, Open Source & Stack",
    pedasHeadline: "1st Place National, Pesta Data Nasional (PeDaS) 2026",
    pedasSubtitle: "Also 1st Place DKI Jakarta · APTIKOM Fest 2026 × PANDI",
    pedasDetail:
      "Won 1st place nationally in the data science competition with Indonesia's .id domain registry (PANDI). My team built a domain threat classifier in Python using TF-IDF, LinearSVC, and LightGBM, checking every fold separately so training data never leaked into validation scores.",
    pedasRepoLabel: "Inspect PEDAS-2026 on GitHub",
    openSourceTitle: "Public Open-Source Tools",
    openSourceItems: [
      {
        name: "arisu-computer-use",
        url: "https://github.com/caerdfasgrae/arisu-computer-use",
        summary: "Windows MCP plugin that reads accessibility trees, controls Chrome via CDP, and extracts web/YouTube text locally without API credits.",
        tag: "Python · MCP",
      },
      {
        name: "arisu-flow",
        url: "https://github.com/caerdfasgrae/arisu-flow",
        summary: "Local YAML workflow runner that chains MCP tools, sends Telegram/email alerts, and includes a browser Web Studio UI.",
        tag: "Python · YAML",
      },
      {
        name: "gdrive-onedrive-switch",
        url: "https://github.com/caerdfasgrae/gdrive-onedrive-switch",
        summary: "Windows PowerShell helper to move folders from OneDrive to Google Drive safely while guarding open Office AutoSave files.",
        tag: "PowerShell · Windows",
      },
    ],
    certificationsTitle: "Certifications & Language",
    skillsTitle: "Tools I Use & Explore",
    items: [
      {
        id: "pedas-nat",
        title: "1st Place National, Pesta Data Nasional (PeDaS) 2026",
        issuer: "APTIKOM Fest 2026 × PANDI",
        year: "2026",
        kind: "award",
      },
      {
        id: "pedas-dki",
        title: "1st Place DKI Jakarta, Pesta Data Nasional (PeDaS) 2026",
        issuer: "APTIKOM Fest 2026 × PANDI",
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
        title: "JLPT N5 (currently studying toward N4 · 6-month internship in Japan)",
        issuer: "The Japan Foundation",
        year: "2024",
        kind: "certification",
      },
    ],
    skillGroups: [
      {
        category: "Backend & Java (Daily)",
        items: ["Java 21", "Spring Boot", "Apache POI", "PostgreSQL / Supabase", "MySQL", "Apache SVN"],
      },
      {
        category: "Web & Mobile (Daily)",
        items: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Capacitor Android", "Figma"],
      },
      {
        category: "Data & Automation",
        items: ["Python", "LightGBM & LinearSVC", "Scikit-Learn", "FastMCP & CDP", "OCR (Gemini + Tesseract)"],
      },
      {
        category: "Exploring & WIP",
        items: ["Zepp OS (Amazfit WIP)", "Three.js / WebGL", "Unity + ARCore", "Blender 3D", "JLPT N5 → N4"],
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
    tradeoffLabel: "What I Learned",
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
        location: "Jakarta, Indonesia (Japanese Enterprise Project)",
        highlights: [
          "Helped maintain backend services and dynamic Excel reports (Chohyou) using Java 21, Spring Boot, and Apache POI for municipal welfare software.",
          "Ran unit tests and checked Excel report layouts against team QA checklists before submitting updates.",
          "Practiced Apache Subversion (SVN) syncing, resolving merge conflicts, and writing clear pre-commit reports following Hou-Ren-So habits.",
          "Wrote small helper scripts to speed up routine code-rule checks during reviews.",
        ],
        tags: ["Java 21", "Spring Boot", "Apache POI", "SVN", "QA"],
      },
      {
        id: "changhong",
        period: "May 2026 – Jul 2026",
        role: "Assistant Training Supervisor",
        organization: "PT Changhong Meiling Electric Indonesia",
        location: "Jakarta, Indonesia",
        highlights: [
          "Researched TV, AC, refrigerator, and washing machine specs and competitor advantages, turning them into clear selling points and training guides for marketing and store promoters.",
          "Initiated and built a markerless Augmented Reality (AR) Virtual Showcase prototype using Unity, AR Foundation, ARCore, and Blender for 3D product demos and promoter training.",
        ],
        tags: ["Unity", "AR Foundation", "ARCore", "Blender", "Product Research"],
      },
      {
        id: "ninomiya",
        period: "Sep 2025 – Mar 2026",
        role: "Manufacturing Intern",
        organization: "Ninomiya Manufacturing Co., Ltd.",
        location: "Chichibu, Saitama, Japan",
        highlights: [
          "Supported daily metal-sheet manufacturing operations in Chichibu, Saitama: picking, deburring (baritori), shipment preparation, and shipping documentation (shukka).",
          "Reviewed iPad production records to identify bottlenecks, organized workflow findings into a Gantt chart for process improvement (kaizen), and contributed to the internal Obentou lunch-ordering system.",
          "Updated standard work instructions (SOP) and visual picking guides while practicing workplace discipline and daily reporting in Japan (JLPT N5).",
        ],
        tags: ["Chichibu, Japan", "Kaizen & Gantt", "Obentou Tool", "SOP"],
      },
      {
        id: "solu",
        period: "Jun 2022 – Mar 2023",
        role: "User Interface Designer",
        organization: "Solu Filantropi Teknologi",
        location: "Jakarta, Indonesia",
        highlights: [
          "Designed web interfaces and reusable Figma components to keep screens consistent across the product.",
          "Collaborated with developers during handoff and tested VR prototypes using Unity and Oculus Quest 2.",
        ],
        tags: ["Figma", "UI Components", "UI/UX", "Unity VR"],
      },
    ],
  },
  footer: {
    headline: "Want to chat or collaborate?",
    subtext:
      "I am open to junior developer roles, internships, project collaborations, or simply talking tech.",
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
      "IT undergraduate at Universitas Darma Persada (GPA 3.83/4.00) and 1st Place National Winner at Pesta Data Nasional (PeDaS) 2026. Currently interning with Java 21 / Spring Boot at PT Softem Mitra Indonesia while building CelenganKita (Next.js / Supabase / Android) and Arisu Automation (open-source MCP & YAML tools: arisu-computer-use & arisu-flow), supported by hands-on internship experience in Japan (JLPT N5).",
    experienceHeading: "Experience",
    projectsHeading: "Selected Projects",
    educationHeading: "Education",
    credentialsHeading: "Awards & Certifications",
    skillsHeading: "Technical & Language Skills",
  },
};

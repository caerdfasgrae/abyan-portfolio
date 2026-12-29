import type { Dictionary } from "./types";

export const id: Dictionary = {
  meta: {
    siteTitle: "Abyan Nandana Zachary | Software Engineer",
    siteDescription:
      "Portofolio Abyan Nandana Zachary: Software Engineer di PT Softem Mitra Indonesia (Java 21 / Spring Boot), CelenganKita, Arisu AI (tools open-source MCP & otomasi YAML), dan Juara 1 Nasional PeDaS 2026.",
    resumeTitle: "CV A4 | Abyan Nandana Zachary",
    resumeDescription:
      "Ringkasan CV cetak A4 mencakup PT Softem Mitra Indonesia (Java 21 / Spring Boot), Juara 1 Nasional PeDaS 2026, CelenganKita, dan Arisu AI.",
  },
  nav: {
    skipToContent: "Lompat ke konten utama",
    intro: "Profil",
    systems: "Proyek",
    honors: "Prestasi & Open Source",
    experience: "Pengalaman",
    resume: "CV (A4)",
    switchThemeToDark: "Ganti ke mode gelap",
    switchThemeToLight: "Ganti ke mode terang",
    openMenu: "Buka menu",
    closeMenu: "Tutup menu",
    railTagline: "Software Engineer · Full-Stack & MCP",
  },
  hero: {
    locationLine: "Jakarta, Indonesia · Software Engineer",
    headline:
      "Membangun aplikasi harian yang simpel dan tools otomasi MCP open-source lintas perangkat.",
    subheadline:
      "Mahasiswa S1 Teknologi Informasi di Universitas Darma Persada dan Software Engineer Intern di PT Softem Mitra Indonesia (Java 21 / Spring Boot). Juara 1 Nasional PeDaS 2026.",
    primaryCta: "Lihat CelenganKita & Arisu AI",
    secondaryCta: "Buka CV (A4)",
    sceneCaption:
      "Ilustrasi bukit kebun teh pagi dengan cahaya matahari dan kabut tipis",
  },
  work: {
    sectionTitle: "Proyek yang Dipakai Sehari-hari",
    sectionSubtitle:
      "Dua proyek yang aktif saya bangun, rawat, dan pakai sendiri sehari-hari.",
    readStory: "Lihat detail & arsitektur",
    viewRepo: "Lihat GitHub",
    privateDemoCta: "Aplikasi privat · Minta demo",
    archiveTitle: "Arsip Pilihan Sebelumnya",
    archiveSubtitle:
      "Rekam jejak pengembangan aplikasi AR pelatihan produk dan backend Java Spring Boot.",
    archiveItems: [
      {
        id: "changhong-ar",
        indexNumber: "03",
        year: "2026",
        category: "AR · Pelatihan Produk",
        title: "Changhong AR Virtual Showcase",
        summary:
          "Aplikasi Augmented Reality mobile untuk pelatihan promotor ritel agar bisa menampilkan dan menginspeksi model 3D TV, AC, dan kulkas secara interaktif di permukaan nyata.",
        stack: ["Unity", "AR Foundation", "Blender", "Vuforia"],
        badge: "Screenshot Asli",
        pipelineLabel: "Alur AR",
        architectureFlow: [
          "Unity · AR Foundation",
          "Vuforia Plane Anchor · Kunci Skala",
          "Katalog 3D Blender Ringan",
        ],
        architectureNote:
          "Mesh Blender yang disederhanakan dan tekstur terkompresi menjaga model 3D TV, AC, dan kulkas tetap mulus di HP demo ritel kelas menengah tanpa cepat panas.",
        actionHref: "#experience",
        actionLabel: "Lihat peran di Changhong",
        imageSrc: "/archive/changhong-ar-showcase.webp",
        imageAlt:
          "Tangkapan layar aplikasi Changhong AR Virtual Showcase menampilkan model 3D televisi di atas meja dengan pilihan TV, AC, dan Kulkas",
      },
      {
        id: "springboot-rbac",
        indexNumber: "04",
        year: "2026",
        category: "Java · Arsitektur Backend",
        title: "Spring Boot Student Management API",
        summary:
          "Backend full-stack Java dengan Spring Security, RBAC, autentikasi JWT + Google OAuth2, JPA Auditing, soft delete, impor/ekspor CSV & Excel, serta 20+ unit & WebMvc test.",
        stack: ["Java", "Spring Boot", "Spring Security", "JWT & OAuth2", "JPA / MySQL"],
        badge: "Ringkasan Arsitektur",
        pipelineLabel: "Alur permintaan",
        architectureFlow: [
          "REST & MVC API",
          "Spring Security · RBAC · JWT",
          "JPA Auditing · Soft Delete · 20+ Tests",
        ],
        architectureNote:
          "Rantai filter JWT stateless memisahkan hak akses admin dan mahasiswa dengan rapi, sementara soft delete dan audit timestamp JPA menjaga jejak data historis tetap aman.",
        actionHref: "#experience",
        actionLabel: "Lihat pengalaman Java backend",
      },
    ],
  },
  honors: {
    sectionTitle: "Prestasi, Open Source & Stack",
    pedasHeadline: "Juara 1 Nasional, Pesta Data Nasional (PeDaS) 2026",
    pedasSubtitle: "Sekaligus Juara 1 DKI Jakarta · APTIKOM Fest 2026 x PANDI",
    pedasDetail:
      "Menang peringkat pertama nasional di lomba data science bersama pengelola domain .id (PANDI), merancang pipeline deteksi ancaman domain dengan validasi silang tanpa kebocoran data serta alasan prediksi fitur yang mudah dibaca.",
    pedasRepoLabel: "Lihat kode PEDAS-2026 di GitHub",
    openSourceTitle: "Proyek Open-Source Publik",
    openSourceItems: [
      {
        name: "arisu-computer-use",
        url: "https://github.com/caerdfasgrae/arisu-computer-use",
        summary: "Plugin MCP kontrol desktop Windows dengan UIA, Chrome CDP lokal, dan Arisu Lens v3 tanpa kredit API.",
        tag: "Python · MCP",
        quickStartCmd: "uv sync && uv run arisu-cua-init",
      },
      {
        name: "arisu-flow",
        url: "https://github.com/caerdfasgrae/arisu-flow",
        summary: "Workflow runner YAML + MCP tanpa biaya cloud dengan mcp.call universal dan tampilan Web Studio.",
        tag: "Python · YAML",
        quickStartCmd: "uv sync --all-packages && uv run --package arisu-flow arisu-flow ui",
      },
      {
        name: "gdrive-onedrive-switch",
        url: "https://github.com/caerdfasgrae/gdrive-onedrive-switch",
        summary: "Tool migrasi Windows OneDrive ke Google Drive Mirror tanpa dependensi tambahan + pengaman AutoSave Office.",
        tag: "PowerShell · Win32",
        quickStartCmd: "powershell -File .\\src\\Invoke-DriveSwitch.ps1 -Action Preflight -Json",
      },
    ],
    certificationsTitle: "Sertifikasi & Bahasa",
    skillsTitle: "Teknologi & Tools",
    items: [
      {
        id: "pedas-nat",
        title: "Juara 1 Nasional, Pesta Data Nasional (PeDaS) 2026",
        issuer: "APTIKOM Fest 2026 x PANDI",
        year: "2026",
        kind: "award",
      },
      {
        id: "pedas-dki",
        title: "Juara 1 DKI Jakarta, Pesta Data Nasional (PeDaS) 2026",
        issuer: "APTIKOM Fest 2026 x PANDI",
        year: "2026",
        kind: "award",
      },
      {
        id: "komdigi-ads",
        title: "Associate Data Scientist + Python (Nasional)",
        issuer: "Kementerian Komunikasi dan Digital RI (Komdigi DTS)",
        year: "2026",
        kind: "certification",
      },
      {
        id: "komdigi-dss",
        title: "Data Scientist Supervisor & Fundamental of Deep Learning",
        issuer: "Kementerian Komunikasi dan Digital RI (Komdigi DTS)",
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
        title: "JLPT N5 (sedang belajar menuju N4 / N3 · 6 bulan di Jepang)",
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
        category: "Data & Otomasi AI",
        items: ["Python", "LightGBM & CatBoost", "Scikit-Learn", "OCR Multimodal", "FastMCP & CDP", "Figma"],
      },
    ],
  },
  caseStudy: {
    backToWork: "Kembali ke beranda",
    storyHeading: "Kenapa Ini Dibuat",
    capabilitiesHeading: "Yang Sudah Berjalan",
    architectureHeading: "Alur & Arsitektur",
    activeNodeLabel: "Bagian Terpilih",
    mechanismLabel: "Cara Kerja",
    tradeoffLabel: "Catatan Teknis",
    selectNodeHint: "Klik salah satu komponen untuk melihat perannya",
    sourceCodeLabel: "Buka di GitHub",
    wipCalloutTitle: "Status Saat Ini (Versi Smartwatch)",
    nextProjectLabel: "Lihat proyek lainnya",
  },
  experience: {
    sectionTitle: "Pengalaman & Pendidikan",
    educationTitle: "Pendidikan",
    educationSchool: "Universitas Darma Persada (UNSADA), Jakarta",
    educationDegree: "S1 Teknologi Informasi · Target lulus 2027",
    educationMeta: "IPK 3,83 / 4,00",
    educationCoursework:
      "Algoritma & Struktur Data, Pemrograman Berorientasi Objek, Sistem Basis Data, Visi Komputer, Pemrograman Web",
    items: [
      {
        id: "softem",
        period: "Agu 2026 – Sekarang",
        role: "Software Engineer Intern",
        organization: "PT Softem Mitra Indonesia",
        location: "Jakarta, Indonesia (Standar Kerja Jepang)",
        highlights: [
          "Mengerjakan layanan backend dan modul ekspor laporan Excel dinamis (Chohyou) dengan Java 21, Spring Boot, dan Apache POI untuk sistem pemerintahan daerah di Jepang.",
          "Menjalankan unit testing serta pengecekan spesifikasi tata letak laporan sesuai daftar periksa kualitas perusahaan Jepang.",
          "Mengurus sinkronisasi kode lintas tim lewat Apache Subversion (SVN) dan menulis laporan verifikasi sebelum commit mengikuti kebiasaan Hou-Ren-So.",
          "Membuat skrip bantu internal untuk mempercepat pengecekan aturan kode saat review QA.",
        ],
        tags: ["Java 21", "Spring Boot", "Apache POI", "SVN", "Hou-Ren-So"],
      },
      {
        id: "changhong",
        period: "Mei 2026 – Jul 2026",
        role: "Assistant Training Supervisor",
        organization: "PT Changhong Meiling Electric Indonesia",
        location: "Jakarta, Indonesia",
        highlights: [
          "Membangun prototipe Augmented Reality (AR) Virtual Showcase dengan Unity, AR Foundation, Blender, dan Vuforia untuk pelatihan visualisasi produk 3D interaktif.",
          "Menerjemahkan spesifikasi teknis dan perbandingan produk kompetitor menjadi materi pelatihan praktis bagi tim pemasaran dan promotor ritel.",
        ],
        tags: ["Unity", "AR Foundation", "Blender", "Vuforia", "Riset Produk"],
      },
      {
        id: "ninomiya",
        period: "Sep 2025 – Mar 2026",
        role: "Manufacturing & Operations Intern",
        organization: "Ninomiya Manufacturing Co., Ltd.",
        location: "Chichibu, Saitama, Jepang",
        highlights: [
          "Menjalani magang lapangan selama 6 bulan di Jepang dengan komunikasi kerja harian berbahasa Jepang.",
          "Menganalisis catatan log operasional iPad pabrik untuk memetakan bottleneck produksi sekaligus ikut mengembangkan internal workflow tool termasuk sistem pemesanan Obentou.",
          "Merapikan dokumen instruksi kerja (SOP) dan panduan visual untuk divisi picking.",
        ],
        tags: ["Magang Jepang", "Analisis Log", "Internal Tools", "SOP", "Bahasa Jepang"],
      },
      {
        id: "shollu",
        period: "Mei 2022 – Mar 2023",
        role: "UI/UX Design Intern",
        organization: "Shollu Phillein Technology",
        location: "Indonesia",
        highlights: [
          "Mendesain antarmuka aplikasi web dan kumpulan komponen Figma supaya tampilan antar halaman lebih rapi dan konsisten.",
          "Bekerja bareng tim developer saat serah terima desain, sekaligus ikut mencoba prototipe VR memakai Unity dan Oculus Quest 2.",
        ],
        tags: ["Figma", "Design System", "UI/UX", "Unity VR"],
      },
    ],
  },
  footer: {
    headline: "Mau ngobrol atau kolaborasi?",
    subtext:
      "Terbuka untuk kesempatan kerja Software Engineering, posisi yang membutuhkan jembatan Indonesia dan Jepang, atau diskusi proyek teknis.",
    emailCta: "abyannz2003@gmail.com",
    resumeCta: "Buka CV (A4)",
    privacyNote: "Nomor HP pribadi dan detail klien NDA sengaja tidak dicantumkan di situs publik ini.",
  },
  resume: {
    backHome: "Kembali ke portofolio",
    printButton: "Cetak / Simpan PDF (A4)",
    privacyBanner:
      "Versi publik A4: nomor HP pribadi tidak ditampilkan. Silakan hubungi lewat email atau LinkedIn.",
    photoAlt: "Foto profil Abyan Nandana Zachary",
    summaryHeading: "Ringkasan Profil",
    summaryBody:
      "Mahasiswa S1 Teknologi Informasi Universitas Darma Persada (IPK 3,83/4,00) dan Juara 1 Nasional Pesta Data Nasional (PeDaS) 2026. Saat ini berfokus sebagai Software Engineer Intern (Java 21 / Spring Boot) di PT Softem Mitra Indonesia, sambil mengembangkan CelenganKita (Next.js / Supabase / Android) dan tools otomasi MCP open-source (arisu-computer-use & arisu-flow), dengan bekal pengalaman kerja lintas budaya di Jepang.",
    experienceHeading: "Pengalaman Kerja & Magang",
    projectsHeading: "Proyek Pilihan",
    educationHeading: "Pendidikan",
    credentialsHeading: "Prestasi & Sertifikasi",
    skillsHeading: "Keahlian Teknis & Bahasa",
  },
};

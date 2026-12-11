import type { Dictionary } from "./types";

export const id: Dictionary = {
  meta: {
    siteTitle: "Abyan Nandana Zachary — Software Engineer & Applied ML",
    siteDescription:
      "Portofolio rekayasa berbasis bukti nyata milik Abyan Nandana Zachary: backend enterprise Java/Spring Boot, aplikasi mobile/web Next.js & Supabase, dan machine learning terapan.",
    resumeTitle: "Ringkasan CV A4 — Abyan Nandana Zachary",
    resumeDescription:
      "Ringkasan CV siap cetak A4 mencakup pengalaman rekayasa perangkat lunak, magang di Jepang, dan prestasi nasional machine learning.",
  },
  nav: {
    skipToContent: "Lompat ke konten utama",
    work: "Karya",
    architecture: "Arsitektur",
    experience: "Pengalaman",
    credentials: "Sertifikasi",
    resume: "CV A4",
    switchThemeToDark: "Aktifkan mode gelap",
    switchThemeToLight: "Aktifkan mode terang",
    openMenu: "Buka menu navigasi",
    closeMenu: "Tutup menu navigasi",
  },
  hero: {
    eyebrow: "Jakarta, Indonesia · Pengalaman Rekayasa Lintas Budaya Jepang",
    headline:
      "Membangun sistem backend yang tangguh, produk mobile-first, dan pipeline ML yang dapat dijelaskan.",
    subheadline:
      "Mahasiswa S1 Teknologi Informasi UNSADA (IPK 3,83/4,00) dan Software Engineer Intern di PT Softem Mitra Indonesia. Berpengalaman di sistem pelaporan enterprise Java 21 / Spring Boot, aplikasi dual-platform Next.js / Supabase / Capacitor, serta model deteksi ancaman juara nasional—berbekal 6 bulan magang langsung di Saitama, Jepang.",
    primaryCta: "Telusuri Studi Kasus",
    secondaryCta: "Buka CV Siap Cetak",
    availabilityLabel: "Bidang Fokus",
    availabilityValue:
      "Full-Stack Engineering · Backend Enterprise (Java/Spring) · Applied ML",
    proofItems: [
      {
        label: "PeDaS 2026 Nasional",
        value: "Juara 1",
        detail: "APTIKOM Fest x PANDI (deteksi ancaman .id)",
      },
      {
        label: "Prestasi Akademik",
        value: "3,83 / 4,00",
        detail: "S1 Teknologi Informasi, UNSADA",
      },
      {
        label: "Magang di Jepang",
        value: "6 Bulan",
        detail: "Saitama on-site · budaya kerja Hou-Ren-So",
      },
      {
        label: "Uji Otomatis Terverifikasi",
        value: "85 / 85",
        detail: "Test hijau pada proyek CelenganKita",
      },
    ],
  },
  work: {
    sectionLabel: "01 / Karya Rekayasa Pilihan",
    sectionTitle: "Sistem nyata yang dirancang untuk batasan lapangan dan diuji secara empiris.",
    sectionSubtitle:
      "Setiap angka di bawah bersumber langsung dari riwayat repositori Git, catatan resmi kompetisi, dan suite pengujian otomatis.",
    filters: {
      all: "Semua Sistem",
      fullstack: "Full-Stack & Mobile",
      ai: "Applied ML",
      tooling: "Perkakas Rekayasa",
    },
    inspectCaseStudy: "Bedah arsitektur & bukti",
    commitsLabel: "commit terverifikasi",
    verifiedLabel: "Terverifikasi",
    emptyFilter: "Belum ada studi kasus pada kategori ini.",
  },
  explorer: {
    sectionLabel: "02 / Lab Arsitektur Interaktif",
    sectionTitle: "Lihat bagaimana tiap sistem menangani kegagalan, privasi, dan latensi.",
    sectionSubtitle:
      "Pilih tab proyek lalu klik simpul mana pun pada diagram untuk memeriksa mekanisme teknis dan kompromi arsitektur di baliknya.",
    selectNodeHint: "Klik salah satu simpul diagram untuk melihat detail teknis",
    activeNodeLabel: "Komponen Terpilih",
    mechanismLabel: "Mekanisme Rekayasa",
    tradeoffLabel: "Trade-Off & Pengaman",
    openFullCaseStudy: "Buka studi kasus lengkap",
  },
  caseStudy: {
    backToWork: "Kembali ke daftar karya",
    contextHeading: "Latar Belakang & Konteks Operasional",
    constraintsHeading: "Batasan Keras & Invarian Sistem",
    architectureHeading: "Diagram Arsitektur Interaktif",
    benchmarksHeading: "Evaluasi Empiris & Bukti",
    verifiedProofHeading: "Jejak Repositori & Verifikasi",
    sourceCodeLabel: "Buka Repositori di GitHub",
    internalNoteLabel: "Studi kasus publik tergeneralisasi (patuh NDA)",
    nextProjectLabel: "Studi kasus berikutnya",
  },
  experience: {
    sectionLabel: "03 / Pengalaman & Pendidikan",
    sectionTitle: "Disiplin rekayasa lintas tim Jepang dan Indonesia.",
    educationLabel: "Pendidikan",
    educationSchool: "Universitas Darma Persada (UNSADA) — Jakarta, Indonesia",
    educationDegree: "S1 Teknologi Informasi · Target Lulus 2027",
    educationMeta: "IPK 3,83 / 4,00",
    educationCoursework:
      "Algoritma & Struktur Data, Pemrograman Berorientasi Objek, Sistem Basis Data, Visi Komputer, Pemrograman Web",
    items: [
      {
        id: "softem",
        period: "Agu 2026 – Sekarang",
        role: "Software Engineer Intern",
        organization: "PT Softem Mitra Indonesia",
        location: "Jakarta, Indonesia (Standar Korporat Jepang)",
        highlights: [
          "Mengembangkan layanan backend enterprise dan modul pelaporan Excel dinamis (Chohyou) menggunakan Java 21, Spring Boot, dan Apache POI untuk sistem kesejahteraan kota di Jepang.",
          "Menjalankan unit testing serta audit spesifikasi tata letak laporan guna menjaga standar zero-defect sesuai daftar periksa korporat Jepang.",
          "Mengelola sinkronisasi kode lintas pengembang via Apache Subversion (SVN) dan menyusun Laporan Verifikasi Pra-Commit sesuai budaya Hou-Ren-So.",
          "Membangun skrip otomasi peninjauan QA internal untuk mempercepat audit kepatuhan aturan kode dan pelacakan isu.",
        ],
        tags: ["Java 21", "Spring Boot", "Apache POI", "SVN", "Hou-Ren-So"],
      },
      {
        id: "ninomiya",
        period: "Sep 2025 – Mar 2026",
        role: "Manufacturing & Operations Intern",
        organization: "Ninomiya Manufacturing Co., Ltd.",
        location: "Chichibu, Saitama, Jepang",
        highlights: [
          "Menyelesaikan magang operasional lapangan selama 6 bulan di Saitama dalam lingkungan kerja berbahasa Jepang penuh.",
          "Menganalisis log operasional historis dari pencatatan iPad pabrik untuk mengidentifikasi dan mengurai bottleneck produksi.",
          "Menyusun standar instruksi kerja (SOP) serta panduan komunikasi visual bagi divisi picking.",
        ],
        tags: ["Magang Jepang", "Analisis Log", "Standarisasi SOP", "Bahasa Jepang"],
      },
      {
        id: "shollu",
        period: "Mei 2022 – Mar 2023",
        role: "UI/UX Design Intern",
        organization: "Shollu Phillein Technology",
        location: "Indonesia",
        highlights: [
          "Merancang antarmuka aplikasi web dan sistem komponen terstruktur di Figma untuk meningkatkan konsistensi visual antar rilis.",
          "Berkolaborasi dengan tim pengembang dalam pengiriman produk digital serta mengeksplorasi prototipe VR menggunakan Unity dan Oculus Quest 2.",
        ],
        tags: ["Figma", "Design System", "UI/UX", "Unity VR"],
      },
    ],
  },
  credentials: {
    sectionLabel: "04 / Prestasi, Sertifikasi & Stack",
    sectionTitle: "Penghargaan resmi dan perkakas yang terbukti di kode produksi.",
    awardsHeading: "Prestasi Kompetisi",
    certificationsHeading: "Sertifikasi & Bahasa",
    skillsHeading: "Stack Rekayasa Teruji",
    verifiedBadge: "Tercatat Resmi",
    items: [
      {
        id: "pedas-nat",
        title: "Juara 1 Nasional — Pesta Data Nasional (PeDaS) 2026",
        issuer: "APTIKOM Fest 2026 x PANDI",
        year: "2026",
        kind: "award",
      },
      {
        id: "pedas-dki",
        title: "Juara 1 DKI Jakarta — Pesta Data Nasional (PeDaS) 2026",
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
        title: "JLPT N5 (Aktif menuju N4 / N3 · Pengalaman 6 Bulan di Jepang)",
        issuer: "The Japan Foundation",
        year: "2024",
        kind: "certification",
      },
    ],
    skillGroups: [
      {
        category: "Backend & Enterprise",
        items: ["Java 21", "Spring Boot", "Apache POI", "PostgreSQL / Supabase RLS", "MySQL", "REST & Webhook"],
      },
      {
        category: "Frontend & Mobile",
        items: ["Next.js 15 App Router", "React 19", "TypeScript", "Tailwind CSS v4", "Capacitor Android", "Flutter / Dart"],
      },
      {
        category: "Applied ML & Evaluasi",
        items: ["Python", "LightGBM", "CatBoost", "Scikit-Learn", "OCR Multimodal", "Explainable AI (XAI)"],
      },
      {
        category: "Alur Kerja & Penjaga Kualitas",
        items: ["Git & GitHub Actions", "Apache Subversion (SVN)", "Aksesibilitas WCAG 2.2", "Uji Kontrak Otomatis", "Figma", "Hou-Ren-So"],
      },
    ],
  },
  footer: {
    eyebrow: "Kontak & Kolaborasi",
    headline: "Terbuka untuk peluang Software Engineering, Applied ML, dan peran jembatan Jepang.",
    subtext:
      "Hubungi langsung melalui email atau LinkedIn untuk peluang karir, magang, maupun kolaborasi teknis.",
    emailCta: "Email abyannz2003@gmail.com",
    resumeCta: "Buka CV Siap Cetak A4",
    syncedPrefix: "Snapshot bukti tersinkron",
    privacyNote: "Portofolio publik aman · Nomor telepon pribadi & rincian klien NDA tidak dipublikasikan.",
  },
  resume: {
    backHome: "Kembali ke portofolio",
    printButton: "Cetak / Simpan PDF (A4)",
    privacyBanner:
      "Edisi publik A4: nomor telepon pribadi disamarkan. Kontak langsung tersedia melalui email atau LinkedIn.",
    summaryHeading: "Ringkasan Profil",
    summaryBody:
      "Mahasiswa S1 Teknologi Informasi UNSADA (IPK 3,83/4,00) dan Juara 1 Nasional Pesta Data Nasional (PeDaS) 2026. Memadukan disiplin rekayasa pelaporan enterprise Java 21 / Spring Boot dengan pengembangan aplikasi dual-platform Next.js / Supabase dan machine learning terapan. Terbukti adaptif lintas budaya lewat 6 bulan magang langsung di Saitama, Jepang.",
    experienceHeading: "Pengalaman Kerja & Magang",
    projectsHeading: "Proyek Terverifikasi Pilihan",
    educationHeading: "Pendidikan",
    credentialsHeading: "Prestasi & Sertifikasi",
    skillsHeading: "Keahlian Teknis & Bahasa",
  },
};

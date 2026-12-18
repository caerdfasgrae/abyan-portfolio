import type { Dictionary } from "./types";

export const id: Dictionary = {
  meta: {
    siteTitle: "Abyan Nandana Zachary | Software Engineer",
    siteDescription:
      "Portofolio Abyan Nandana Zachary: CelenganKita, Arisu AI, Juara 1 Nasional PeDaS 2026, pengalaman magang di Saitama, Jepang dan PT Softem Mitra Indonesia.",
    resumeTitle: "CV A4 | Abyan Nandana Zachary",
    resumeDescription:
      "Ringkasan CV cetak A4 mencakup PT Softem Mitra Indonesia, Ninomiya Manufacturing di Saitama, Juara 1 Nasional PeDaS 2026, CelenganKita, dan Arisu AI.",
  },
  nav: {
    skipToContent: "Lompat ke konten utama",
    intro: "Profil",
    systems: "Proyek",
    honors: "Prestasi & Stack",
    experience: "Pengalaman",
    resume: "CV A4",
    switchThemeToDark: "Ganti ke mode gelap",
    switchThemeToLight: "Ganti ke mode terang",
    openMenu: "Buka menu",
    closeMenu: "Tutup menu",
    railTagline: "Software Engineer · Jakarta & Saitama",
    railMeta: "UNSADA · Softem · Jepang",
  },
  hero: {
    locationLine: "Jakarta, Indonesia · Pernah magang 6 bulan di Chichibu, Saitama",
    headline:
      "Membangun aplikasi harian yang simpel dan asisten AI pribadi lintas perangkat.",
    subheadline:
      "Mahasiswa S1 Teknologi Informasi di Universitas Darma Persada dan sedang magang sebagai Software Engineer di PT Softem Mitra Indonesia. Juara 1 Nasional PeDaS 2026, dengan pengalaman magang lapangan 6 bulan di Saitama, Jepang.",
    primaryCta: "Lihat CelenganKita & Arisu AI",
    secondaryCta: "Buka CV (A4)",
    sceneCaption: "Latar perkebunan teh pagi dengan animasi dedaunan teh 3D",
    sceneHint: "Gerakkan kursor untuk menggeser angin",
    sceneReducedLabel: "Tampilan statis perkebunan teh",
  },
  work: {
    sectionTitle: "Proyek yang Dipakai Sehari-hari",
    sectionSubtitle:
      "Dua proyek pribadi yang aktif dibangun, dirawat, dan dipakai sendiri di keseharian.",
    readStory: "Lihat detail & arsitektur",
    inDevelopmentBadge: "Smartwatch: Masih Dikembangkan",
    viewRepo: "Lihat GitHub",
  },
  honors: {
    sectionTitle: "Prestasi & Perkakas",
    pedasHeadline: "Juara 1 Nasional, Pesta Data Nasional (PeDaS) 2026",
    pedasSubtitle: "Sekaligus Juara 1 DKI Jakarta · APTIKOM Fest 2026 x PANDI",
    pedasDetail:
      "Menang peringkat pertama nasional di lomba data science bersama pengelola domain .id (PANDI), merancang pipeline deteksi ancaman domain dengan validasi silang tanpa kebocoran data serta alasan prediksi fitur yang mudah dibaca.",
    certificationsTitle: "Sertifikasi & Bahasa",
    skillsTitle: "Teknologi & Perkakas",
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
        items: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Capacitor Android", "Three.js / VRM", "Zepp OS"],
      },
      {
        category: "Data & Otomasi AI",
        items: ["Python", "LightGBM & CatBoost", "Scikit-Learn", "OCR Multimodal", "Perkakas MCP", "Figma"],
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
        id: "ninomiya",
        period: "Sep 2025 – Mar 2026",
        role: "Manufacturing & Operations Intern",
        organization: "Ninomiya Manufacturing Co., Ltd.",
        location: "Chichibu, Saitama, Jepang",
        highlights: [
          "Menjalani magang lapangan selama 6 bulan di Saitama dengan komunikasi kerja harian berbahasa Jepang penuh.",
          "Membaca ulang catatan log operasional dari iPad pabrik untuk mencari tahu bagian alur kerja yang sering macet.",
          "Merapikan dokumen instruksi kerja (SOP) dan panduan visual untuk divisi picking.",
        ],
        tags: ["Magang Jepang", "Analisis Log", "SOP", "Bahasa Jepang"],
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
    resumeCta: "Buka CV Cetak A4",
    privacyNote: "Nomor HP pribadi dan detail klien NDA sengaja tidak dicantumkan di situs publik ini.",
  },
  resume: {
    backHome: "Kembali ke portofolio",
    printButton: "Cetak / Simpan PDF (A4)",
    privacyBanner:
      "Versi publik A4: nomor HP pribadi tidak ditampilkan. Silakan hubungi lewat email atau LinkedIn.",
    summaryHeading: "Ringkasan Profil",
    summaryBody:
      "Mahasiswa S1 Teknologi Informasi Universitas Darma Persada (IPK 3,83/4,00) dan Juara 1 Nasional Pesta Data Nasional (PeDaS) 2026. Saat ini magang backend Java 21 / Spring Boot di PT Softem Mitra Indonesia, sambil mengembangkan aplikasi web/mobile pribadi (CelenganKita) dan asisten AI lokal (Arisu AI). Sebelumnya sempat magang langsung selama 6 bulan di Saitama, Jepang.",
    experienceHeading: "Pengalaman Kerja & Magang",
    projectsHeading: "Proyek Pilihan",
    educationHeading: "Pendidikan",
    credentialsHeading: "Prestasi & Sertifikasi",
    skillsHeading: "Keahlian Teknis & Bahasa",
  },
};

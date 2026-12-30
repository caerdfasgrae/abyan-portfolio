import type { Dictionary } from "./types";

export const id: Dictionary = {
  meta: {
    siteTitle: "Abyan Nandana Zachary | Mahasiswa IT & Junior Developer",
    siteDescription:
      "Portofolio Abyan Nandana Zachary — mahasiswa IT & junior developer yang belajar sambil membangun aplikasi harian (CelenganKita), tools otomasi MCP open-source (Arisu Automation), backend Java 21 / Spring Boot di PT Softem, dan Juara 1 Nasional PeDaS 2026.",
    resumeTitle: "CV A4 | Abyan Nandana Zachary",
    resumeDescription:
      "Ringkasan CV cetak A4 mencakup PT Softem Mitra Indonesia (Java 21 / Spring Boot), Juara 1 Nasional PeDaS 2026, CelenganKita, Arisu Automation, Changhong AR, dan UNSADA.",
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
    railTagline: "Mahasiswa IT & Junior Dev · Web, Java & Python",
  },
  hero: {
    locationLine: "Jakarta, Indonesia · Mahasiswa IT & Junior Developer",
    headline:
      "Belajar dengan langsung bikin aplikasi harian dan tools kecil yang benar-benar dipakai.",
    subheadline:
      "Mahasiswa S1 Teknologi Informasi di Universitas Darma Persada (IPK 3,83) dan sedang magang Java 21 / Spring Boot di PT Softem Mitra Indonesia. Juara 1 Nasional PeDaS 2026.",
    primaryCta: "Lihat Proyek",
    secondaryCta: "CV (A4)",
    sceneCaption:
      "Ilustrasi bukit kebun teh pagi dengan cahaya matahari dan kabut tipis",
  },
  work: {
    sectionTitle: "Proyek yang Dibangun & Dipakai",
    sectionSubtitle:
      "Dua aplikasi yang aktif saya rawat dan pakai sendiri, ditambah karya AR, backend Java, dan eksperimen smartwatch.",
    readStory: "Lihat detail & alur",
    viewRepo: "Lihat GitHub",
    privateDemoCta: "Aplikasi privat · Minta demo",
    archiveTitle: "Karya AR, Backend & Smartwatch",
    archiveSubtitle:
      "Proyek praktik langsung di pelatihan produk ritel (Unity + ARCore), backend Java Spring Boot, serta eksperimen smartwatch terpisah.",
    archiveItems: [
      {
        id: "changhong-ar",
        indexNumber: "03",
        year: "2026",
        category: "AR · Pelatihan Produk",
        title: "Changhong AR Virtual Showcase",
        summary:
          "Aplikasi Augmented Reality markerless di Android untuk demo produk dan pelatihan promotor ritel, menampilkan model 3D TV, AC, dan kulkas langsung di lantai, meja, atau dinding nyata.",
        stack: ["Unity", "AR Foundation", "ARCore", "Blender"],
        badge: "Screenshot Asli",
        pipelineLabel: "Cara kerja",
        architectureFlow: [
          "Unity · AR Foundation",
          "ARCore Deteksi Bidang (Tanpa Marker)",
          "Model 3D Blender · Aturan Posisi",
        ],
        architectureNote:
          "Tidak butuh marker cetak: ARCore mendeteksi permukaan nyata sehingga TV dan AC bisa diletakkan di meja atau dinding, sedangkan kulkas dikunci di bidang datar lengkap dengan putar, ubah ukuran, dan info produk.",
        actionHref: "#exp-changhong",
        actionLabel: "Lihat peran di Changhong",
        imageSrc: "/archive/changhong-ar-showcase.webp",
        imageAlt:
          "Tangkapan layar aplikasi Changhong AR Virtual Showcase menampilkan model 3D televisi di atas meja dengan pilihan TV, AC, dan Kulkas",
      },
      {
        id: "springboot-rbac",
        indexNumber: "04",
        year: "2026",
        category: "Java · Latihan Backend",
        title: "Spring Boot Student Management API",
        summary:
          "Proyek backend Java dengan login Spring Security (JWT + Google OAuth2), pemisahan hak akses Admin/Mahasiswa, soft delete agar data tetap aman tersimpan, impor/ekspor CSV & Excel, dan 20+ unit & WebMvc test.",
        stack: ["Java", "Spring Boot", "Spring Security", "JWT & OAuth2", "JPA / MySQL"],
        badge: "Demo Interaktif",
        pipelineLabel: "Alur permintaan",
        architectureFlow: [
          "REST & MVC API",
          "Spring Security · Cek Role · JWT",
          "Soft Delete · Log Audit · 20+ Test",
        ],
        architectureNote:
          "Hak akses admin dan mahasiswa dipisahkan lewat role JWT, penghapusan data memakai soft delete supaya riwayat di MySQL tidak hilang permanen, dan waktu buat/ubah tercatat otomatis.",
        actionHref: "#exp-softem",
        actionLabel: "Lihat pengalaman Java backend",
      },
      {
        id: "arisu-watch",
        indexNumber: "05",
        year: "2026",
        category: "Smartwatch · Eksperimen",
        title: "Arisu Watch (Amazfit Bip Max)",
        summary:
          "Eksperimen wearable terpisah dalam keluarga Arisu, berdiri sendiri di luar dua repo otomasi desktop di atas. Menampilkan watchface Arisu yang berjalan di perangkat Amazfit Bip Max asli plus mockup UI konsep untuk balasan suara BLE dan notifikasi cepat.",
        stack: ["Zepp OS", "Amazfit Bip Max", "BLE Side Service", "Gemini TTS (WIP)"],
        badge: "Prototipe UI · WIP",
        pipelineLabel: "Alur koneksi",
        architectureFlow: [
          "Watchface Amazfit Bip Max",
          "BLE Side Service (Bridge HP)",
          "Gemini TTS · Konsep UI Suara (WIP)",
        ],
        architectureNote:
          "Watchface aktif sudah berjalan langsung di Amazfit Bip Max fisik (lihat Foto Asli). Layar UI Suara & Notifikasi UI di sini adalah mockup konsep agar alur asisten terlihat rapi selagi transfer audio BLE masih dibenahi.",
        actionHref: "/desk?focus=DESK_WATCH_AMAZFIT",
        actionLabel: "Lihat Jam di Meja 3D",
      },
    ],
  },
  honors: {
    sectionTitle: "Prestasi, Open Source & Stack",
    pedasHeadline: "Juara 1 Nasional, Pesta Data Nasional (PeDaS) 2026",
    pedasSubtitle: "Sekaligus Juara 1 DKI Jakarta · APTIKOM Fest 2026 × PANDI",
    pedasDetail:
      "Meraih juara 1 nasional di lomba data science bersama pengelola domain .id (PANDI). Tim kami membuat model klasifikasi ancaman domain pakai Python, TF-IDF, LinearSVC, dan LightGBM dengan validasi terpisah per fold supaya data latih tidak bocor ke skor uji.",
    pedasRepoLabel: "Lihat kode PEDAS-2026 di GitHub",
    openSourceTitle: "Proyek Open-Source Publik",
    openSourceItems: [
      {
        name: "arisu-computer-use",
        url: "https://github.com/caerdfasgrae/arisu-computer-use",
        summary: "Plugin MCP Windows yang membaca UI tree, mengontrol Chrome lewat CDP, dan merangkum web/YouTube secara lokal tanpa kredit API.",
        tag: "Python · MCP",
      },
      {
        name: "arisu-flow",
        url: "https://github.com/caerdfasgrae/arisu-flow",
        summary: "Workflow runner YAML lokal untuk merangkai tools MCP, kirim notifikasi Telegram/email, lengkap dengan Web Studio di browser.",
        tag: "Python · YAML",
      },
      {
        name: "gdrive-onedrive-switch",
        url: "https://github.com/caerdfasgrae/gdrive-onedrive-switch",
        summary: "Skrip PowerShell Windows untuk pindah folder dari OneDrive ke Google Drive dengan aman sambil menjaga file AutoSave Office.",
        tag: "PowerShell · Windows",
      },
    ],
    certificationsTitle: "Sertifikasi & Bahasa",
    skillsTitle: "Tools yang Dipakai & Dipelajari",
    items: [
      {
        id: "pedas-nat",
        title: "Juara 1 Nasional, Pesta Data Nasional (PeDaS) 2026",
        issuer: "APTIKOM Fest 2026 × PANDI",
        year: "2026",
        kind: "award",
      },
      {
        id: "pedas-dki",
        title: "Juara 1 DKI Jakarta, Pesta Data Nasional (PeDaS) 2026",
        issuer: "APTIKOM Fest 2026 × PANDI",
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
        title: "JLPT N5 (sedang belajar menuju N4 · magang 6 bulan di Jepang)",
        issuer: "The Japan Foundation",
        year: "2024",
        kind: "certification",
      },
    ],
    skillGroups: [
      {
        category: "Backend & Java (Harian)",
        items: ["Java 21", "Spring Boot", "Apache POI", "PostgreSQL / Supabase", "MySQL", "Apache SVN"],
      },
      {
        category: "Web & Mobile (Harian)",
        items: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Capacitor Android", "Figma"],
      },
      {
        category: "Data & Otomasi",
        items: ["Python", "LightGBM & LinearSVC", "Scikit-Learn", "FastMCP & CDP", "OCR (Gemini + Tesseract)"],
      },
      {
        category: "Eksplorasi & WIP",
        items: ["Zepp OS (Amazfit WIP)", "Three.js / WebGL", "Unity + ARCore", "Blender 3D", "JLPT N5 → N4"],
      },
    ],
  },
  caseStudy: {
    backToWork: "Kembali ke beranda",
    storyHeading: "Kenapa Ini Dibuat",
    capabilitiesHeading: "Yang Sudah Berjalan",
    architectureHeading: "Alur & Cara Kerja",
    activeNodeLabel: "Bagian Terpilih",
    mechanismLabel: "Cara Kerja",
    tradeoffLabel: "Yang Dipelajari",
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
        location: "Jakarta, Indonesia (Proyek Tim Jepang)",
        highlights: [
          "Membantu pengembangan backend dan fitur ekspor laporan Excel dinamis (Chohyou) dengan Java 21, Spring Boot, dan Apache POI.",
          "Menjalankan unit testing dan mengecek tata letak laporan sesuai daftar periksa QA tim sebelum mengirim perubahan.",
          "Terbiasa memakai Apache Subversion (SVN) untuk sinkronisasi kode, membereskan konflik merge, dan menulis catatan singkat sebelum commit (Hou-Ren-So).",
          "Membuat skrip bantu kecil untuk mempercepat pengecekan aturan kode rutin saat review.",
        ],
        tags: ["Java 21", "Spring Boot", "Apache POI", "SVN", "QA"],
      },
      {
        id: "changhong",
        period: "Mei 2026 – Jul 2026",
        role: "Assistant Training Supervisor",
        organization: "PT Changhong Meiling Electric Indonesia",
        location: "Jakarta, Indonesia",
        highlights: [
          "Melakukan riset spesifikasi dan perbandingan kompetitor produk TV, AC, kulkas, dan mesin cuci menjadi poin penjualan dan materi pelatihan yang mudah dipahami tim marketing dan promotor toko.",
          "Menginisiasi dan membangun prototipe Augmented Reality (AR) Virtual Showcase tanpa marker memakai Unity, AR Foundation, ARCore, dan Blender untuk demo produk 3D.",
        ],
        tags: ["Unity", "AR Foundation", "ARCore", "Blender", "Riset Produk"],
      },
      {
        id: "ninomiya",
        period: "Sep 2025 – Mar 2026",
        role: "Manufacturing Intern",
        organization: "Ninomiya Manufacturing Co., Ltd.",
        location: "Chichibu, Saitama, Jepang",
        highlights: [
          "Mendukung operasional manufaktur lembaran logam harian di Chichibu, Saitama: picking, penghalusan tepi (baritori), persiapan kirim, dan dokumen pengiriman (shukka).",
          "Menganalisis catatan produksi iPad untuk menemukan hambatan kerja, menyusun temuan ke dalam Gantt chart perbaikan proses (kaizen), serta ikut berkontribusi pada sistem pesan makan siang internal Obentou.",
          "Merapikan instruksi kerja standar (SOP) dan panduan visual divisi picking sambil melatih disiplin kerja dan pelaporan harian di Jepang (JLPT N5).",
        ],
        tags: ["Chichibu, Jepang", "Kaizen & Gantt", "Tool Obentou", "SOP"],
      },
      {
        id: "solu",
        period: "Jun 2022 – Mar 2023",
        role: "User Interface Designer",
        organization: "Solu Filantropi Teknologi",
        location: "Jakarta, Indonesia",
        highlights: [
          "Mendesain tampilan antarmuka web dan kumpulan komponen Figma agar desain halaman tetap konsisten.",
          "Bekerja bareng tim developer saat serah terima desain, sekaligus ikut menguji prototipe VR memakai Unity dan Oculus Quest 2.",
        ],
        tags: ["Figma", "Komponen UI", "UI/UX", "Unity VR"],
      },
    ],
  },
  footer: {
    headline: "Mau ngobrol atau kolaborasi?",
    subtext:
      "Terbuka untuk kesempatan magang, peran junior developer, kolaborasi proyek, atau sekadar diskusi soal teknologi.",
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
      "Mahasiswa S1 Teknologi Informasi Universitas Darma Persada (IPK 3,83/4,00) dan Juara 1 Nasional Pesta Data Nasional (PeDaS) 2026. Saat ini magang Java 21 / Spring Boot di PT Softem Mitra Indonesia sambil mengembangkan CelenganKita (Next.js / Supabase / Android) dan Arisu Automation (tools otomasi MCP & YAML open-source: arisu-computer-use & arisu-flow), dilengkapi pengalaman magang lapangan 6 bulan di Jepang (JLPT N5).",
    experienceHeading: "Pengalaman Kerja & Magang",
    projectsHeading: "Proyek Pilihan",
    educationHeading: "Pendidikan",
    credentialsHeading: "Prestasi & Sertifikasi",
    skillsHeading: "Keahlian Teknis & Bahasa",
  },
};

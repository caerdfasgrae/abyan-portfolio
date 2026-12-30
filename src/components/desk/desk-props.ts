import type { Locale } from "@/i18n";
import { DESK_PROP_PROOF, type DeskPropProof } from "./desk-props-proof";

export type DeskPropId =
  | "DESK_MONITOR_ARISU" | "DESK_PHONE_CELENGAN" | "DESK_WATCH_AMAZFIT"
  | "DESK_MATCHA_CHAWAN" | "DESK_TURNTABLE_LOFI"
  | "DESK_FIGURINE_ARISU" | "DESK_PLAQUE_PEDAS" | "DESK_NOTEBOOK_CV"
  | "DESK_LAMP_WARM" | "DESK_WINDOW_VALLEY"
  | "DESK_WALL_PORTRAIT" | "DESK_WALL_PEGBOARD" | "DESK_WASHI_LANTERN";

export interface DeskPropSpec {
  id: DeskPropId;
  index: string;
  kind:
    | "drawer"
    | "toggle-lamp"
    | "toggle-audio"
    | "toggle-theme"
    | "greet"
    | "lightbox"
    | "audio-mixer"
    | "toggle-lantern";
  focusTarget: [number, number, number];
  cameraPosition: [number, number, number];
  label: Record<Locale, string>;
  shortLabel: Record<Locale, string>;
  hint: Record<Locale, string>;
  badge: Record<Locale, string>;
  title: Record<Locale, string>;
  subtitle: Record<Locale, string>;
  description: Record<Locale, string>;
  bullets: Record<Locale, string[]>;
  proof?: DeskPropProof;
  primaryHref?: (locale: Locale) => string;
  primaryCta?: Record<Locale, string>;
  externalLinks?: Array<{ label: string; url: string }>;
  wipNotice?: Record<Locale, string>;
}

export const DESK_PROP_IDS: DeskPropId[] = [
  "DESK_MONITOR_ARISU", "DESK_PHONE_CELENGAN", "DESK_WATCH_AMAZFIT",
  "DESK_MATCHA_CHAWAN", "DESK_TURNTABLE_LOFI",
  "DESK_FIGURINE_ARISU", "DESK_PLAQUE_PEDAS", "DESK_NOTEBOOK_CV",
  "DESK_LAMP_WARM", "DESK_WINDOW_VALLEY",
  "DESK_WALL_PORTRAIT", "DESK_WALL_PEGBOARD", "DESK_WASHI_LANTERN",
];

export const DESK_PROPS: Record<DeskPropId, DeskPropSpec> = {
  DESK_MONITOR_ARISU: {
    id: "DESK_MONITOR_ARISU",
    index: "01",
    kind: "drawer",
    proof: DESK_PROP_PROOF.DESK_MONITOR_ARISU,
    focusTarget: [-0.08, 0.255, -0.135],
    cameraPosition: [-0.08, 0.275, 0.55],
    label: { en: "Portfolio Monitor", id: "Monitor Portofolio", ja: "ポートフォリオ画面" },
    shortLabel: { en: "Portfolio", id: "Portofolio", ja: "ポートフォリオ" },
    hint: { en: "Zoom in to browse projects, flowcharts & career", id: "Zoom ke monitor untuk lihat proyek, flowchart & karier", ja: "モニターにズームして作品・構成図・経歴を見る" },
    badge: { en: "MCP & Automation", id: "MCP & Otomasi", ja: "MCP・自動化" },
    title: { en: "Arisu Automation", id: "Arisu Automation", ja: "Arisu Automation" },
    subtitle: { en: "Open-source MCP computer-use server & YAML workflow runner", id: "Server MCP computer-use open-source & workflow runner YAML", ja: "OSSのMCP操作サーバーとYAMLワークフロー基盤" },
    description: {
      en: "Open-source tools connecting AI coding agents to Windows desktop automation, Chrome CDP, and repeatable YAML workflows without cloud credit burn.",
      id: "Tools open-source untuk menghubungkan AI agent ke otomasi desktop Windows, Chrome CDP, dan workflow YAML tanpa boros kredit cloud.",
      ja: "クラウド課金に頼らず、AIエージェントからWindows操作・Chrome CDP・YAMLワークフローを動かせるOSSツール群です。",
    },
    bullets: {
      en: [
        "arisu-computer-use: Windows UIA & Chrome CDP MCP server with Arisu Lens v3",
        "arisu-flow: declarative local YAML + MCP workflow runner with Web Studio UI",
        "Built with physical takeover abort (<150ms) and clear local execution logs",
      ],
      id: [
        "arisu-computer-use: server MCP Windows UIA & Chrome CDP plus Arisu Lens v3",
        "arisu-flow: workflow runner YAML + MCP lokal lengkap dengan Web Studio UI",
        "Dilengkapi tombol berhenti cepat (<150ms) dan log eksekusi lokal yang jelas",
      ],
      ja: [
        "arisu-computer-use: Windows UIA・Chrome CDP対応MCPサーバーとArisu Lens v3",
        "arisu-flow: Web Studio付きのローカルYAML + MCPワークフロー基盤",
        "手動介入時の即時停止ガード（<150ms）と分かりやすい実行ログを実装",
      ],
    },
    primaryHref: (locale) => `/${locale}/work/arisu-ai`,
    primaryCta: { en: "Read Project Details", id: "Lihat Detail Proyek", ja: "プロジェクト詳細を見る" },
    externalLinks: [
      { label: "arisu-computer-use", url: "https://github.com/caerdfasgrae/arisu-computer-use" },
      { label: "arisu-flow", url: "https://github.com/caerdfasgrae/arisu-flow" },
    ],
  },
  DESK_PHONE_CELENGAN: {
    id: "DESK_PHONE_CELENGAN",
    index: "02",
    kind: "drawer",
    proof: DESK_PROP_PROOF.DESK_PHONE_CELENGAN,
    focusTarget: [0.3, 0.088, 0.02],
    cameraPosition: [0.39, 0.165, 0.36],
    label: { en: "CelenganKita Phone", id: "HP CelenganKita", ja: "CelenganKita スマホ" },
    shortLabel: { en: "CelenganKita", id: "CelenganKita", ja: "CelenganKita" },
    hint: { en: "Shared expense & savings app for couples", id: "Aplikasi catat pengeluaran & tabungan berdua", ja: "ふたりで使う共有家計・貯金アプリ" },
    badge: { en: "Web PWA & Android", id: "Web PWA & Android", ja: "Web PWA・Android" },
    title: { en: "CelenganKita", id: "CelenganKita", ja: "CelenganKita" },
    subtitle: { en: "Shared expense and savings tracker for couples", id: "Pencatat pengeluaran dan tabungan berdua", ja: "パートナーと使う共有家計・貯金アプリ" },
    description: {
      en: "Built for quick daily expense logging, receipt OCR with offline fallback, monthly category budgets, and shared savings targets without messy spreadsheets.",
      id: "Dibuat untuk catat pengeluaran harian dengan cepat, foto struk OCR dengan cadangan offline, batas anggaran bulanan, dan target tabungan berdua tanpa spreadsheet ribet.",
      ja: "日々の支出記録、オフライン対応のレシートOCR、カテゴリ別予算、共同貯金目標をシンプルに管理できるアプリです。",
    },
    bullets: {
      en: [
        "Real-time shared balance, savings goals, and monthly category limits",
        "Runs as a Web PWA and Android Capacitor APK with Supabase RLS isolation",
        "Private repo, full architecture and walkthrough available in the project page",
      ],
      id: [
        "Saldo bersama real-time, target tabungan, dan batas anggaran per kategori",
        "Jalan di Web PWA sekaligus APK Android Capacitor dengan isolasi Supabase RLS",
        "Repo privat, detail arsitektur dan alurnya bisa dilihat di halaman proyek",
      ],
      ja: [
        "リアルタイム共有残高、貯金目標、月間カテゴリ予算に対応",
        "Web PWAとCapacitor Android APKの両対応（Supabase RLSでデータ分離）",
        "非公開リポジトリのため、構成詳細はプロジェクトページにまとめています",
      ],
    },
    primaryHref: (locale) => `/${locale}/work/celengankita`,
    primaryCta: { en: "Read Project Details", id: "Lihat Detail Proyek", ja: "プロジェクト詳細を見る" },
  },
  DESK_WATCH_AMAZFIT: {
    id: "DESK_WATCH_AMAZFIT",
    index: "03",
    kind: "drawer",
    proof: DESK_PROP_PROOF.DESK_WATCH_AMAZFIT,
    focusTarget: [0.18, 0.044, 0.12],
    cameraPosition: [0.22, 0.125, 0.3],
    label: { en: "Amazfit Bip Max Watch", id: "Jam Amazfit Bip Max", ja: "Amazfit Bip Max" },
    shortLabel: { en: "Bip Max", id: "Bip Max", ja: "Bip Max" },
    hint: { en: "Live local clock & 4 real Zepp OS screens", id: "Jam lokal live & 4 layar Zepp OS asli", ja: "現在時刻ライブ表示・Zepp OS実機4画面" },
    badge: { en: "Wearable WIP", id: "Smartwatch WIP", ja: "開発中 WIP" },
    title: { en: "Arisu Watch (Amazfit Bip Max)", id: "Arisu Watch (Amazfit Bip Max)", ja: "Arisu Watch (Amazfit Bip Max)" },
    subtitle: { en: "Custom watchface & companion UI prototype", id: "Watchface custom & prototipe UI asisten", ja: "カスタム文字盤＆アシスタントUI試作" },
    description: {
      en: "This 3D dial showcases my custom Amazfit Bip Max watchface with live local time, Awake/Sleepy moods, plus concept Voice and Alerts UI screens from a separate companion experiment.",
      id: "Layar jam 3D ini menampilkan watchface Amazfit Bip Max buatan sendiri dengan jam lokal live, mode Aktif/Tidur, serta konsep UI Suara & Notifikasi dari eksperimen wearable terpisah.",
      ja: "実機のAmazfit Bip Max向け自作文字盤（現在時刻・起動/スリープ）に加え、別実験のアシスタント構想として音声UIと通知UIのコンセプト画面を表示できます。",
    },
    bullets: {
      en: [
        "Live local time and telemetry rendered on my custom Arisu watchface",
        "Switch between 4 clean screens: Awake, Sleepy, Voice UI, and Alerts UI",
        "Real wrist build verified on Amazfit Bip Max hardware; BLE voice transfer still WIP",
      ],
      id: [
        "Jam lokal live dan info langkah/detak jantung di atas watchface Arisu asli",
        "Bisa ganti 4 layar rapi: Aktif, Tidur, UI Suara, dan Notifikasi UI",
        "Watchface aktif sudah jalan di Amazfit Bip Max asli; transfer suara BLE masih WIP",
      ],
      ja: [
        "自作のArisu文字盤上で現在時刻と歩数・心拍・電池をライブ描画",
        "4画面を切替可能：起動中 / スリープ / 音声UI / 通知UI",
        "実機Amazfit Bip Maxで文字盤動作済み。BLE音声転送は継続開発中です",
      ],
    },
    wipNotice: {
      en: "Work in progress: Voice UI and Alerts UI are concept mockups while BLE audio transfer on Zepp OS is still being stabilized.",
      id: "Masih dalam pengerjaan: UI Suara & Notifikasi UI adalah mockup konsep selagi transfer audio BLE di Zepp OS terus dirapikan.",
      ja: "開発中：音声UIと通知UIはコンセプト画面で、Zepp OS上のBLE音声転送は現在も安定化を進めています。",
    },
  },
  DESK_MATCHA_CHAWAN: {
    id: "DESK_MATCHA_CHAWAN",
    index: "04",
    kind: "drawer",
    focusTarget: [-0.42, 0.06, 0.1],
    cameraPosition: [-0.48, 0.22, 0.46],
    label: { en: "Ceramic Tea Bowl", id: "Cangkir Teh Keramik", ja: "茶碗" },
    shortLabel: { en: "About", id: "Profil", ja: "プロフィール" },
    hint: { en: "Background, student journey & daily stack", id: "Profil singkat mahasiswa IT & stack harian", ja: "プロフィール・学習中の技術" },
    badge: { en: "About Me", id: "Tentang Saya", ja: "プロフィール" },
    title: { en: "About Abyan", id: "Tentang Abyan", ja: "Abyan について" },
    subtitle: { en: "IT Student & Junior Dev · Web, Java & Python", id: "Mahasiswa IT & Junior Dev · Web, Java & Python", ja: "IT学生・ジュニア開発者 · Web / Java / Python" },
    description: {
      en: "IT undergraduate at Universitas Darma Persada (GPA 3.83/4.00) learning by building real apps and tools. Currently interning with Java 21 / Spring Boot at PT Softem Mitra Indonesia while shipping CelenganKita and open-source MCP automation scripts.",
      id: "Mahasiswa S1 Teknologi Informasi di Universitas Darma Persada (IPK 3,83/4,00) yang belajar dengan langsung bikin aplikasi nyata. Saat ini magang Java 21 / Spring Boot di PT Softem Mitra Indonesia sambil merawat CelenganKita dan tools otomasi MCP open-source.",
      ja: "ダルマ・プルサダ大学情報工学科在学中（GPA 3.83/4.00）。実際に作りながら学ぶスタイルで、PT SoftemでのJava 21・Spring Bootインターンと並行してCelenganKitaやOSSのMCP自動化ツールを制作しています。",
    },
    bullets: {
      en: [
        "PT Softem Mitra Indonesia: Java 21, Spring Boot & Apache POI Excel reports (Chohyou) with team QA checklists",
        "Daily Projects & Open Source: CelenganKita (Next.js / Supabase / Android) & Arisu Automation (Python / FastMCP / YAML)",
        "Supporting experience: 6-month manufacturing internship in Saitama, Japan (currently studying Japanese at JLPT N5)",
      ],
      id: [
        "PT Softem Mitra Indonesia: backend Java 21, Spring Boot & laporan Excel Apache POI (Chohyou) sesuai checklist QA tim",
        "Proyek Harian & Open Source: CelenganKita (Next.js / Supabase / Android) & Arisu Automation (Python / FastMCP / YAML)",
        "Pengalaman pendukung: pernah magang 6 bulan di Saitama, Jepang (masih belajar bahasa Jepang dari level N5)",
      ],
      ja: [
        "PT Softem Mitra Indonesia：Java 21・Spring Boot・Apache POI帳票開発とQAチェック",
        "個人開発・OSS：CelenganKita（Next.js・Supabase・Android）とArisu Automation（Python・FastMCP・YAML）",
        "補足経験：埼玉県で6か月間の現地インターン経験あり（日本語はJLPT N5で学習中）",
      ],
    },
  },
  DESK_TURNTABLE_LOFI: {
    id: "DESK_TURNTABLE_LOFI",
    index: "05",
    kind: "toggle-audio",
    focusTarget: [-0.5, 0.05, -0.12],
    cameraPosition: [-0.56, 0.26, 0.36],
    label: { en: "Lo-Fi Turntable", id: "Turntable Lo-Fi", ja: "Lo-Fi ターンテーブル" },
    shortLabel: { en: "Lo-Fi", id: "Lo-Fi", ja: "Lo-Fi" },
    hint: { en: "Play or mute Lo-Fi & rain audio", id: "Putar atau matikan musik Lo-Fi & hujan", ja: "Lo-Fiと雨音の再生・ミュートを切替" },
    badge: { en: "Audio", id: "Audio", ja: "オーディオ" },
    title: { en: "Lo-Fi & Rain Audio", id: "Musik Lo-Fi & Hujan", ja: "Lo-Fiと雨音" },
    subtitle: { en: "Live Web Audio synth with balanced Rhodes chords & soft rain", id: "Synth Web Audio langsung di browser dengan musik Lo-Fi & hujan seimbang", ja: "ブラウザ内で生成するLo-Fiコードと穏やかな雨音" },
    description: {
      en: "Starts automatically on your first interaction (or whenever allowed by the browser). Click the turntable or use the audio button on the right to mute or unmute anytime.",
      id: "Aktif otomatis saat interaksi pertama (atau langsung menyala bila diizinkan browser). Klik turntable atau tombol audio di kanan kapan saja untuk mematikan atau menyalakannya lagi.",
      ja: "最初の操作で自動的に再生されます。ターンテーブルまたは右側の音量ボタンからいつでもミュート・再開できます。",
    },
    bullets: {
      en: [
        "Generated directly in Web Audio with zero external music files",
        "Rebalanced so warm Lo-Fi chords stay clear alongside soft window rain",
      ],
      id: [
        "Dibuat langsung lewat Web Audio tanpa file musik eksternal",
        "Volume musik Lo-Fi dan hujan diseimbangkan agar tidak saling menimpa",
      ],
      ja: [
        "外部音源を使わずブラウザのWeb Audioでリアルタイム生成",
        "雨音が音楽をかき消さないようバランスを調整しています",
      ],
    },
  },
  DESK_FIGURINE_ARISU: {
    id: "DESK_FIGURINE_ARISU",
    index: "06",
    kind: "drawer",
    focusTarget: [0.46, 0.082, -0.14],
    cameraPosition: [0.56, 0.165, 0.18],
    label: { en: "Arisu Figurine", id: "Figur Arisu", ja: "Arisu フィギュア" },
    shortLabel: { en: "Say Hi", id: "Sapa", ja: "連絡先" },
    hint: { en: "Hear Arisu say hi, copy email, or connect", id: "Dengar sapaan Arisu, salin email, atau kontak", ja: "Arisuの挨拶を聞く・メールコピー・SNS" },
    badge: { en: "Contact · Say Hi", id: "Kontak · Sapa", ja: "連絡先・ごあいさつ" },
    title: { en: "Say Hi & Connect", id: "Sapa & Kontak", ja: "ごあいさつ・連絡先" },
    subtitle: { en: "Abyan Nandana Zachary · IT Student & Junior Dev", id: "Abyan Nandana Zachary · Mahasiswa IT & Junior Dev", ja: "Abyan Nandana Zachary · IT学生・ジュニア開発者" },
    description: {
      en: "Happy to chat about junior developer roles, internships, or interesting side projects. Click Say Hi to hear Arisu greet you, or reach out directly below.",
      id: "Terbuka untuk ngobrol soal magang, peran junior developer, atau diskusi proyek seru. Klik Sapa Arisu untuk dengar sambutannya, atau hubungi saya langsung di bawah.",
      ja: "ジュニア開発・インターンや共同制作、技術のお話などお気軽にどうぞ。「Arisuに挨拶する」で音声メッセージも再生できます。",
    },
    bullets: {
      en: ["Custom Arisu desk figurine: click Say Hi to play Arisu's Indonesian voice greeting"],
      id: ["Figur Arisu di meja: klik Sapa Arisu untuk memutar suara sambutan Arisu"],
      ja: ["デスク上のArisuフィギュア：ボタンを押すとArisuの挨拶音声が再生されます"],
    },
    externalLinks: [
      { label: "GitHub", url: "https://github.com/caerdfasgrae" },
      { label: "LinkedIn", url: "https://linkedin.com/in/abyannandanaz" },
    ],
  },
  DESK_PLAQUE_PEDAS: {
    id: "DESK_PLAQUE_PEDAS",
    index: "07",
    kind: "drawer",
    focusTarget: [0.36, 0.095, -0.22],
    cameraPosition: [0.5, 0.2, 0.14],
    label: { en: "PeDaS 2026 Marble Plaque", id: "Plakat PeDaS 2026", ja: "PeDaS 2026 記念盾" },
    shortLabel: { en: "Honors", id: "Prestasi", ja: "受賞・OSS" },
    hint: { en: "1st Place National PeDaS 2026 (APTIKOMFEST × PANDI)", id: "Juara 1 Nasional PeDaS 2026 (APTIKOMFEST × PANDI)", ja: "PeDaS 2026 全国1位（APTIKOMFEST × PANDI）" },
    badge: { en: "1st Place · National", id: "Juara 1 · Nasional", ja: "全国第1位" },
    title: { en: "Honors & Open Source", id: "Prestasi & Open Source", ja: "受賞歴・OSS" },
    subtitle: { en: "1st Place National PeDaS 2026 (APTIKOMFEST × PANDI)", id: "Juara 1 Nasional PeDaS 2026 (APTIKOMFEST × PANDI)", ja: "PeDaS 2026 全国大会第1位（APTIKOMFEST × PANDI）" },
    description: {
      en: "3D replica of the stone plaque awarded for 1st Place National at PeDaS 2026 with PANDI (.id domain registry), alongside my public open-source repos on GitHub.",
      id: "Replika 3D dari plakat asli Juara 1 Nasional PeDaS 2026 bersama PANDI (pengelola domain .id), beserta beberapa proyek open-source publik saya di GitHub.",
      ja: "インドネシアの.idドメイン管理団体PANDIと開催されたPeDaS 2026全国第1位の記念盾を3D再現しました。公開中のOSSリポジトリも合わせて載せています。",
    },
    bullets: {
      en: [
        "1st Place National & 1st Place DKI Jakarta — PeDaS 2026 (APTIKOMFEST × PANDI)",
        "PEDAS-2026: leak-free .id domain threat pipeline (Python, LinearSVC, LightGBM & CatBoost)",
        "gdrive-onedrive-switch: zero-dependency Windows OneDrive to Google Drive migration tool",
      ],
      id: [
        "Juara 1 Nasional & Juara 1 DKI Jakarta PeDaS 2026 (APTIKOMFEST × PANDI)",
        "PEDAS-2026: pipeline klasifikasi ancaman domain .id tanpa kebocoran data (Python, LinearSVC, LightGBM & CatBoost)",
        "gdrive-onedrive-switch: tool Windows untuk pindah OneDrive ke Google Drive Mirror",
      ],
      ja: [
        "PeDaS 2026 全国第1位・ジャカルタ特別州第1位（APTIKOMFEST × PANDI）",
        "PEDAS-2026：データリーク対策済み.id不正ドメイン検知パイプライン",
        "gdrive-onedrive-switch：依存ゼロのOneDrive→Google Drive移行ツール",
      ],
    },
    externalLinks: [
      { label: "PEDAS-2026", url: "https://github.com/caerdfasgrae/PEDAS-2026" },
      { label: "gdrive-onedrive-switch", url: "https://github.com/caerdfasgrae/gdrive-onedrive-switch" },
    ],
  },
  DESK_NOTEBOOK_CV: {
    id: "DESK_NOTEBOOK_CV",
    index: "08",
    kind: "drawer",
    focusTarget: [0.48, 0.03, 0.1],
    cameraPosition: [0.52, 0.28, 0.44],
    label: { en: "Notebook & CV", id: "Buku Catatan & CV", ja: "ノート・経歴書" },
    shortLabel: { en: "Career", id: "Karier", ja: "経歴" },
    hint: { en: "Work experience & printable A4 resume", id: "Pengalaman kerja & CV A4 siap cetak", ja: "実務経歴と印刷用A4経歴書" },
    badge: { en: "CV / Resume A4", id: "CV A4", ja: "A4 経歴書" },
    title: { en: "Experience & Printable CV", id: "Pengalaman & CV (A4)", ja: "経歴・印刷用A4経歴書" },
    subtitle: { en: "PT Softem · UNSADA (GPA 3.83) · Full-Stack & Java", id: "PT Softem · UNSADA (IPK 3,83) · Full-Stack & Java", ja: "PT Softem · UNSADA (GPA 3.83) · フルスタック & Java" },
    description: {
      en: "Quick snapshot of my internships and education, plus a clean A4 page ready to print or save as PDF directly from the browser.",
      id: "Ringkasan pengalaman magang dan kuliah saya, plus halaman CV A4 yang langsung siap dicetak atau disimpan jadi PDF dari browser.",
      ja: "これまでのインターン経験・学歴の要点と、ブラウザからそのまま印刷・PDF保存できるA4経歴書ページです。",
    },
    bullets: {
      en: [
        "PT Softem Mitra Indonesia (Aug 2026 – Present): Software Engineer Intern — Java 21, Spring Boot, Apache POI Chohyou reports & SVN",
        "PT Changhong Meiling Electric (May – Jul 2026): Assistant Training Supervisor — Unity + ARCore Virtual Showcase & product research",
        "Ninomiya Manufacturing Co., Ltd. (Sep 2025 – Mar 2026): Manufacturing Intern, Chichibu, Saitama — Kaizen Gantt analysis, Obentou tool & SOPs",
        "Solu Filantropi Teknologi (Jun 2022 – Mar 2023): User Interface Designer — Figma UI systems & Unity VR prototyping",
        "Universitas Darma Persada (Sep 2023 – 2027): B.Sc. Information Technology, GPA 3.83 / 4.00",
      ],
      id: [
        "PT Softem Mitra Indonesia (Agu 2026 – Sekarang): Software Engineer Intern — Java 21, Spring Boot, laporan Chohyou Apache POI & SVN",
        "PT Changhong Meiling Electric (Mei – Jul 2026): Assistant Training Supervisor — AR Virtual Showcase Unity + ARCore & riset produk",
        "Ninomiya Manufacturing Co., Ltd. (Sep 2025 – Mar 2026): Manufacturing Intern, Chichibu, Saitama — analisis Kaizen Gantt, tool Obentou & SOP",
        "Solu Filantropi Teknologi (Jun 2022 – Mar 2023): User Interface Designer — sistem UI Figma & prototipe Unity VR",
        "Universitas Darma Persada (Sep 2023 – 2027): S1 Teknologi Informasi, IPK 3,83 / 4,00",
      ],
      ja: [
        "PT Softem Mitra Indonesia（2026年8月–現在）：Java 21・Spring Boot・Apache POI帳票開発・SVN",
        "PT Changhong Meiling Electric（2026年5月–7月）：アシスタント・トレーニング・スーパーバイザー — Unity + ARCore 試作・製品調査",
        "二宮製作所（2025年9月–2026年3月）：埼玉県秩父市 製造インターン（ガントチャート改善・お弁当注文ツール・SOP整備）",
        "Solu Filantropi Teknologi（2022年6月–2023年3月）：UIデザイナー — Figma UI設計・Unity VR試作",
        "ダルマ・プルサダ大学（2023年9月–2027年予定）：情報工学学士課程、GPA 3.83 / 4.00",
      ],
    },
    primaryHref: (locale) => `/${locale}/resume`,
    primaryCta: { en: "Open Resume (A4)", id: "Buka CV (A4)", ja: "A4経歴書を開く" },
  },
  DESK_LAMP_WARM: {
    id: "DESK_LAMP_WARM",
    index: "09",
    kind: "toggle-lamp",
    focusTarget: [-0.5, 0.2, -0.22],
    cameraPosition: [-0.38, 0.36, 0.5],
    label: { en: "Desk Lamp", id: "Lampu Meja", ja: "デスクランプ" },
    shortLabel: { en: "Lamp", id: "Lampu", ja: "ランプ" },
    hint: { en: "Turn desk lamp on or off", id: "Nyalakan atau matikan lampu meja", ja: "デスクランプの点灯・消灯を切替" },
    badge: { en: "Lighting", id: "Lampu", ja: "照明" },
    title: { en: "Brass Desk Lamp", id: "Lampu Meja Kuningan", ja: "真鍮デスクランプ" },
    subtitle: { en: "Toggle warm desk lighting", id: "Nyalakan atau matikan lampu kerja", ja: "手元のライトを切り替え" },
    description: {
      en: "Warm desk light for night mode. Click to switch the lamp on or off.",
      id: "Lampu hangat untuk suasana kerja malam. Klik untuk menyalakan atau mematikan lampu.",
      ja: "夜モード用の温かいデスクライトです。クリックで点灯・消灯を切り替えられます。",
    },
    bullets: {
      en: ["Toggles bulb glow, spotlight, and desk bounce light"],
      id: ["Mengatur nyala bohlam, lampu sorot, dan pantulan cahaya di meja"],
      ja: ["電球の発光・スポットライト・机上の反射光をリアルタイム切替"],
    },
  },
  DESK_WINDOW_VALLEY: {
    id: "DESK_WINDOW_VALLEY",
    index: "10",
    kind: "toggle-theme",
    focusTarget: [0, 0.42, -0.36],
    cameraPosition: [0.06, 0.4, 0.78],
    label: { en: "Window View", id: "Jendela Meja", ja: "窓の景色" },
    shortLabel: { en: "Window", id: "Jendela", ja: "窓・天気" },
    hint: { en: "Switch between Midnight Rain & Morning", id: "Ganti mode Malam Hujan ↔ Pagi", ja: "深夜の雨 ↔ 朝モードを切替" },
    badge: { en: "Theme", id: "Tema", ja: "テーマ" },
    title: { en: "Window View & Theme", id: "Jendela & Mode Waktu", ja: "窓の景色とテーマ切替" },
    subtitle: { en: "Switch between Midnight Rain and Morning mode", id: "Ganti antara mode Malam Hujan dan Pagi", ja: "深夜の雨モードと朝モードを切り替え" },
    description: {
      en: "Switches both the 3D room lighting and the site theme at once.",
      id: "Mengganti pencahayaan meja 3D sekaligus tema situs.",
      ja: "3Dデスクの照明とサイト全体のテーマを一緒に切り替えます。",
    },
    bullets: {
      en: ["Dark: Midnight rain & warm desk lamp", "Light: Bright morning view outside"],
      id: ["Gelap: Hujan malam & lampu meja hangat", "Terang: Suasana pagi yang cerah"],
      ja: ["ダーク：深夜の雨と温かいランプ", "ライト：明るい朝の景色"],
    },
  },
  DESK_WALL_PORTRAIT: {
    id: "DESK_WALL_PORTRAIT",
    index: "11",
    kind: "lightbox",
    focusTarget: [-0.96, 0.635, -0.34],
    cameraPosition: [-0.78, 0.61, 0.46],
    label: { en: "Abyan's Portrait", id: "Foto Profil Abyan", ja: "Abyan のポートレート" },
    shortLabel: { en: "Portrait", id: "Foto", ja: "写真" },
    hint: { en: "Click to zoom Abyan's Shibuya, Tokyo portrait", id: "Klik untuk perbesar foto Abyan di Shibuya, Tokyo", ja: "クリックして渋谷で撮った写真を拡大表示" },
    badge: { en: "Portrait · Shibuya", id: "Foto · Shibuya", ja: "写真 · 渋谷" },
    title: { en: "Abyan Nandana Zachary", id: "Abyan Nandana Zachary", ja: "Abyan Nandana Zachary" },
    subtitle: { en: "Shibuya, Tokyo · Evening Walk", id: "Shibuya, Tokyo · Jalan Malam", ja: "東京・渋谷 · 夜散歩" },
    description: {
      en: "A framed snapshot from a weekend evening walk in Shibuya, Tokyo — taken on an off-day during my 6-month manufacturing internship in Chichibu, Saitama.",
      id: "Foto santai saat jalan malam akhir pekan di Shibuya, Tokyo — diambil di hari libur selama magang manufaktur 6 bulan di Chichibu, Saitama.",
      ja: "埼玉県秩父市での6か月インターン期間中、休日に東京・渋谷を散策した際のスナップ写真です。",
    },
    bullets: {
      en: ["Click image inside lightbox to zoom 1.65×"],
      id: ["Klik gambar di pop-up untuk perbesar 1,65×"],
      ja: ["拡大モーダル内で写真をクリックすると1.65倍にズーム"],
    },
  },
  DESK_WALL_PEGBOARD: {
    id: "DESK_WALL_PEGBOARD",
    index: "12",
    kind: "audio-mixer",
    focusTarget: [1.03, 0.27, -0.34],
    cameraPosition: [0.84, 0.34, 0.42],
    label: { en: "Studio Headphones & Audio", id: "Headphone & Mixer Audio", ja: "ヘッドホン・音声ミキサー" },
    shortLabel: { en: "Mixer", id: "Mixer", ja: "ミキサー" },
    hint: { en: "Open audio mixer & switch soundscape vibes", id: "Buka mixer audio & ganti suasana musik", ja: "音声ミキサーを開いてBGM・雨音を調整" },
    badge: { en: "Audio Mixer", id: "Mixer Audio", ja: "音声ミキサー" },
    title: { en: "Studio Audio Mixer", id: "Mixer Audio Studio", ja: "スタジオ音声ミキサー" },
    subtitle: { en: "Balance Lo-Fi chords, window rain, and ambience vibes", id: "Atur keseimbangan musik Lo-Fi, hujan jendela, dan vibe suara", ja: "Lo-Fiコード・雨音・環境音のバランス調整" },
    description: {
      en: "Switch between Midnight Rhodes, Window Rain Only, and Morning Mist vibes with independent music and ambience volume sliders.",
      id: "Pilih vibe Midnight Rhodes, Window Rain Only, atau Morning Mist lengkap dengan pengatur volume musik dan hujan terpisah.",
      ja: "Midnight Rhodes・Window Rain Only・Morning Mistの3つの雰囲気を切り替え、音楽と雨音を個別に調整できます。",
    },
    bullets: {
      en: ["Zero external music files — synthesized live via Web Audio API"],
      id: ["Tanpa file musik eksternal — disintesis langsung lewat Web Audio API"],
      ja: ["外部音源なし — Web Audio APIでリアルタイム生成"],
    },
  },
  DESK_WASHI_LANTERN: {
    id: "DESK_WASHI_LANTERN",
    index: "13",
    kind: "toggle-lantern",
    focusTarget: [0.84, 0.66, -0.14],
    cameraPosition: [0.64, 0.56, 0.66],
    label: { en: "Washi Paper Lantern", id: "Lampion Kertas Washi", ja: "和紙ランタン" },
    shortLabel: { en: "Lantern", id: "Lampion", ja: "ランタン" },
    hint: { en: "Toggle warm paper lantern glow & sway", id: "Nyalakan/matikan lampion kertas washi", ja: "和紙ランタンの点灯切替と揺れ" },
    badge: { en: "Ambient Light", id: "Cahaya Lampion", ja: "間接照明" },
    title: { en: "Washi Paper Lantern", id: "Lampion Kertas Washi", ja: "和紙ランタン" },
    subtitle: { en: "Warm soft lantern glow hanging beside the window", id: "Cahaya hangat lembut di sisi kanan jendela", ja: "窓辺に吊るした柔らかな和紙の灯り" },
    description: {
      en: "Click to toggle the paper lantern glow independently from the brass desk lamp and give it a gentle pendulum sway.",
      id: "Klik untuk menyalakan atau mematikan cahaya lampion terpisah dari lampu meja sekaligus memberinya ayunan lembut.",
      ja: "デスクランプとは別にランタンの灯りを切り替え、クリック時にふんわり揺らします。",
    },
    bullets: {
      en: ["Warm glowing paper lantern with a gentle sway"],
      id: ["Lampion kertas hangat dengan efek ayunan lembut"],
      ja: ["柔らかな灯りの和紙ランタンと穏やかな揺れ"],
    },
  },
};

export const DESK_PROP_LIST: DeskPropSpec[] = DESK_PROP_IDS.map((id) => DESK_PROPS[id]);

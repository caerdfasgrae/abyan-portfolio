import type { Locale } from "@/i18n";
import { DESK_PROP_PROOF, type DeskPropProof } from "./desk-props-proof";

export type DeskPropId =
  | "DESK_MONITOR_ARISU" | "DESK_PHONE_CELENGAN" | "DESK_WATCH_AMAZFIT"
  | "DESK_MATCHA_CHAWAN" | "DESK_TURNTABLE_LOFI"
  | "DESK_FIGURINE_ARISU" | "DESK_PLAQUE_PEDAS" | "DESK_NOTEBOOK_CV"
  | "DESK_LAMP_WARM" | "DESK_WINDOW_VALLEY";

export interface DeskPropSpec {
  id: DeskPropId;
  index: string;
  kind: "drawer" | "toggle-lamp" | "toggle-audio" | "toggle-theme" | "greet";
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
    badge: { en: "Local AI & MCP", id: "AI Lokal & MCP", ja: "ローカルAI・MCP" },
    title: { en: "Arisu AI", id: "Arisu AI", ja: "Arisu AI" },
    subtitle: { en: "Open-source MCP computer-use server & YAML workflow runner", id: "Server MCP computer-use open-source & workflow runner YAML", ja: "OSSのMCP操作サーバーとYAMLワークフロー基盤" },
    description: {
      en: "Local-first tools connecting LLMs to Windows desktop automation, Chrome CDP, and repeatable YAML workflows without cloud credit burn.",
      id: "Tools local-first untuk menghubungkan LLM ke otomasi desktop Windows, Chrome CDP, dan workflow YAML tanpa boros kredit cloud.",
      ja: "クラウド課金に頼らず、Windows操作・Chrome CDP・YAMLワークフローをローカル中心で動かすツール群です。",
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
    subtitle: { en: "Custom watchface & Zepp OS BLE voice prototype", id: "Watchface custom & prototipe suara BLE di Zepp OS", ja: "カスタム文字盤＆Zepp OS BLE音声プロトタイプ" },
    description: {
      en: "This 3D dial mirrors my real Amazfit Bip Max build with live local time, Awake/Sleepy states, the Zepp OS companion UI, and raw Opus mic tests.",
      id: "Layar jam 3D ini diambil langsung dari build Amazfit Bip Max asli saya: jam lokal live, mode Aktif/Tidur, tampilan app Zepp OS, dan uji mikrofon raw Opus.",
      ja: "実機のAmazfit Bip Max試作をそのまま3Dで再現しました。現在時刻表示、起動中/スリープ切替、Zepp OS画面、raw Opusマイク検証を確認できます。",
    },
    bullets: {
      en: [
        "Live local time and telemetry rendered on my actual custom Arisu watchface",
        "Switch between 4 real screens: Awake, Sleepy, Zepp OS App, and Mic Test (WIP)",
        "Active R&D: fixing BLE audio file transfers and small-screen layout",
      ],
      id: [
        "Jam lokal live dan info langkah/detak jantung di atas watchface Arisu asli",
        "Bisa ganti 4 layar asli: Aktif, Tidur, Zepp OS App, dan Uji Mic (WIP)",
        "Masih tahap riset: membenahi transfer audio BLE dan tata letak layar kecil",
      ],
      ja: [
        "自作のArisu文字盤上で現在時刻と歩数・心拍・電池をライブ描画",
        "実機4画面を切替可能：起動中 / スリープ / Zepp OS App / マイク検証 (WIP)",
        "現在も開発中：BLE音声転送の安定化と小画面UIを改善しています",
      ],
    },
    wipNotice: {
      en: "Work in progress: BLE voice transfer and raw Opus mic recording on Zepp OS are still being debugged.",
      id: "Masih dalam pengerjaan: transfer suara BLE dan rekam mikrofon raw Opus di Zepp OS masih terus dibenahi.",
      ja: "開発中：Zepp OSでのBLE音声転送とraw Opusマイク録音は現在も検証・修正中です。",
    },
  },
  DESK_MATCHA_CHAWAN: {
    id: "DESK_MATCHA_CHAWAN",
    index: "04",
    kind: "drawer",
    focusTarget: [-0.42, 0.06, 0.1],
    cameraPosition: [-0.48, 0.22, 0.46],
    label: { en: "Matcha Chawan", id: "Chawan Matcha", ja: "抹茶茶碗" },
    shortLabel: { en: "About", id: "Profil", ja: "プロフィール" },
    hint: { en: "Jakarta to Saitama journey & background", id: "Perjalanan Jakarta & Saitama serta profil singkat", ja: "ジャカルタと埼玉での経歴・自己紹介" },
    badge: { en: "About Me", id: "Tentang Saya", ja: "プロフィール" },
    title: { en: "Abyan · Jakarta & Saitama", id: "Abyan · Jakarta & Saitama", ja: "Abyan · ジャカルタと埼玉" },
    subtitle: { en: "Software Engineer · UNSADA · PT Softem · Ninomiya", id: "Software Engineer · UNSADA · PT Softem · Ninomiya", ja: "ソフトウェアエンジニア · UNSADA · PT Softem · 二宮製作所" },
    description: {
      en: "IT undergraduate at Universitas Darma Persada (GPA 3.83/4.00). Spent 6 months interning on-site at Ninomiya Manufacturing in Chichibu, Saitama, and now intern as a Java 21 / Spring Boot engineer at PT Softem Mitra Indonesia while building everyday web and local AI tools.",
      id: "Mahasiswa S1 Teknologi Informasi di Universitas Darma Persada (IPK 3,83/4,00). Pernah magang langsung 6 bulan di Ninomiya Manufacturing, Chichibu, Saitama, dan sekarang magang Software Engineer (Java 21 / Spring Boot) di PT Softem Mitra Indonesia sambil bikin aplikasi harian dan tools AI lokal.",
      ja: "ダルマ・プルサダ大学情報工学科在学中（GPA 3.83/4.00）。埼玉県秩父市の二宮製作所で6か月間の現地インターンを経験し、現在はPT Softem Mitra IndonesiaでJava 21・Spring Bootの業務開発インターンをしながら、WebアプリやローカルAIツールを作っています。",
    },
    bullets: {
      en: [
        "PT Softem Mitra Indonesia: Java 21, Spring Boot & Apache POI reporting (Chohyou) with Japanese QA checklists",
        "Ninomiya Manufacturing (Chichibu, Saitama): 6 months in a Japanese-speaking factory, iPad log analysis & internal Obentou tool",
        "Side builds: CelenganKita (Next.js / Supabase / Android) & open-source Arisu AI (Python / MCP)",
      ],
      id: [
        "PT Softem Mitra Indonesia: backend Java 21, Spring Boot & laporan Excel Apache POI (Chohyou) dengan standar QA Jepang",
        "Ninomiya Manufacturing (Chichibu, Saitama): 6 bulan magang lapangan berbahasa Jepang, analisis log iPad & tool internal Obentou",
        "Proyek pribadi: CelenganKita (Next.js / Supabase / Android) & Arisu AI open-source (Python / MCP)",
      ],
      ja: [
        "PT Softem Mitra Indonesia：Java 21・Spring Boot・Apache POI帳票開発と日系品質チェック",
        "二宮製作所（埼玉県秩父市）：6か月間の日本語環境インターン、iPadログ分析・お弁当注文ツール改善",
        "個人開発：CelenganKita（Next.js・Supabase・Android）とOSSのArisu AI（Python・MCP）",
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
    subtitle: { en: "Abyan Nandana Zachary · Jakarta & Saitama", id: "Abyan Nandana Zachary · Jakarta & Saitama", ja: "Abyan Nandana Zachary · ジャカルタ & 埼玉" },
    description: {
      en: "Happy to chat about software engineering roles, Indonesia-Japan bridge work, or interesting technical projects. Click Say Hi to hear Arisu greet you, or reach out directly below.",
      id: "Terbuka untuk ngobrol soal kerja Software Engineering, posisi yang menjembatani Indonesia dan Jepang, atau diskusi proyek teknis. Klik Sapa Arisu untuk dengar sambutannya, atau hubungi saya langsung di bawah.",
      ja: "ソフトウェア開発の採用や、日本とインドネシアを繋ぐ仕事、技術的なご相談をお待ちしています。「Arisuに挨拶する」で音声メッセージも再生できます。",
    },
    bullets: {
      en: ["Custom Arisu desk figurine: click Say Hi to play Arisu's Indonesian voice greeting"],
      id: ["Figur Arisu di meja: klik Sapa Arisu untuk memutar suara sambutan Arisu"],
      ja: ["デスク上のArisuフィギュア：ボタンを押すとArisuの挨拶音声が再生されます"],
    },
    externalLinks: [
      { label: "GitHub", url: "https://github.com/caerdfasgrae" },
      { label: "LinkedIn", url: "https://linkedin.com/in/abyannandanaz" },
      { label: "/llms.txt", url: "/llms.txt" },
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
        "PEDAS-2026: leak-free domain threat classification pipeline (Python, LightGBM, CatBoost)",
        "gdrive-onedrive-switch: zero-dependency Windows OneDrive to Google Drive migration tool",
      ],
      id: [
        "Juara 1 Nasional & Juara 1 DKI Jakarta PeDaS 2026 (APTIKOMFEST × PANDI)",
        "PEDAS-2026: pipeline klasifikasi ancaman domain .id bebas data leakage (Python, LightGBM, CatBoost)",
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
    subtitle: { en: "PT Softem · Ninomiya Saitama · UNSADA (GPA 3.83)", id: "PT Softem · Ninomiya Saitama · UNSADA (IPK 3,83)", ja: "PT Softem · 二宮製作所（埼玉） · UNSADA (GPA 3.83)" },
    description: {
      en: "Quick snapshot of my internships and education, plus a clean A4 page ready to print or save as PDF directly from the browser.",
      id: "Ringkasan pengalaman magang dan kuliah saya, plus halaman CV A4 yang langsung siap dicetak atau disimpan jadi PDF dari browser.",
      ja: "これまでのインターン経験・学歴の要点と、ブラウザからそのまま印刷・PDF保存できるA4経歴書ページです。",
    },
    bullets: {
      en: [
        "PT Softem Mitra Indonesia (Aug 2026 – Present): Software Engineer Intern — Java 21, Spring Boot, Apache POI Chohyou reports & SVN",
        "Ninomiya Manufacturing, Saitama (Sep 2025 – Mar 2026): 6-month on-site Japan internship, iPad bottleneck logs & Obentou internal tool",
        "Universitas Darma Persada (Expected 2027): B.Sc. Information Technology, GPA 3.83 / 4.00",
      ],
      id: [
        "PT Softem Mitra Indonesia (Agu 2026 – Sekarang): Software Engineer Intern — Java 21, Spring Boot, laporan Chohyou Apache POI & SVN",
        "Ninomiya Manufacturing, Saitama (Sep 2025 – Mar 2026): magang lapangan 6 bulan di Jepang, analisis log iPad & tool internal Obentou",
        "Universitas Darma Persada (Target 2027): S1 Teknologi Informasi, IPK 3,83 / 4,00",
      ],
      ja: [
        "PT Softem Mitra Indonesia（2026年8月–現在）：Java 21・Spring Boot・Apache POI帳票開発・SVN",
        "二宮製作所・埼玉県秩父市（2025年9月–2026年3月）：6か月間の現地インターン、iPadログ分析・社内ツール改善",
        "ダルマ・プルサダ大学（2027年卒業予定）：情報工学学士課程、GPA 3.83 / 4.00",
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
};

export const DESK_PROP_LIST: DeskPropSpec[] = DESK_PROP_IDS.map((id) => DESK_PROPS[id]);

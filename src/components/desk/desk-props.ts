import type { Locale } from "@/i18n";
import { DESK_PROP_PROOF, type DeskPropProof } from "./desk-props-proof";

export type DeskPropId =
  | "DESK_MONITOR_ARISU" | "DESK_PHONE_CELENGAN" | "DESK_WATCH_AMAZFIT"
  | "DESK_MATCHA_CHAWAN" | "DESK_TURNTABLE_LOFI" | "DESK_HANDHELD_GAME"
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
  "DESK_MATCHA_CHAWAN", "DESK_TURNTABLE_LOFI", "DESK_HANDHELD_GAME",
  "DESK_FIGURINE_ARISU", "DESK_PLAQUE_PEDAS", "DESK_NOTEBOOK_CV",
  "DESK_LAMP_WARM", "DESK_WINDOW_VALLEY",
];

export const DESK_PROPS: Record<DeskPropId, DeskPropSpec> = {
  DESK_MONITOR_ARISU: {
    id: "DESK_MONITOR_ARISU",
    index: "01",
    kind: "drawer",
    proof: DESK_PROP_PROOF.DESK_MONITOR_ARISU,
    focusTarget: [-0.08, 0.258, -0.14],
    cameraPosition: [-0.08, 0.265, 0.42],
    label: { en: "Portfolio Monitor", id: "Monitor Portofolio", ja: "ポートフォリオ画面" },
    shortLabel: { en: "Portfolio", id: "Portofolio", ja: "ポートフォリオ" },
    hint: { en: "Open interactive portfolio & Arisu MCP graph", id: "Buka portofolio interaktif & graf Arisu MCP", ja: "インタラクティブ・ポートフォリオとArisu構成を開く" },
    badge: { en: "AI Automation", id: "Otomasi AI", ja: "AI自動化" },
    title: { en: "Arisu AI Ecosystem", id: "Ekosistem Arisu AI", ja: "Arisu AI エコシステム" },
    subtitle: { en: "MCP computer-use server & modular flow engine", id: "Server MCP computer-use & mesin alur modular", ja: "MCP操作サーバーとモジュラーフローエンジン" },
    description: {
      en: "Local-first tooling connecting LLMs with safe desktop automation, structured tool calls, and repeatable developer workflows.",
      id: "Perangkat local-first yang menghubungkan LLM ke otomasi desktop aman, tool call terstruktur, dan alur kerja developer yang dapat diulang.",
      ja: "LLMを安全なデスクトップ操作、構造化ツール呼び出し、再現可能な開発ワークフローへつなぐローカル志向ツール群。",
    },
    bullets: {
      en: ["arisu-computer-use: MCP server for screen, input, and desktop control", "arisu-flow: lightweight workflow orchestration for multi-step agent runs", "Built with safety guardrails and clear local execution logs"],
      id: ["arisu-computer-use: server MCP untuk kontrol layar, input, dan desktop", "arisu-flow: orkestrasi alur kerja ringan untuk eksekusi agen bertahap", "Dibangun dengan pagar keamanan dan log eksekusi lokal yang jelas"],
      ja: ["arisu-computer-use: 画面・入力・デスクトップ操作用MCPサーバー", "arisu-flow: マルチステップ実行のための軽量ワークフロー基盤", "安全ガードレールと分かりやすいローカル実行ログを重視"],
    },
    primaryHref: (locale) => `/${locale}/work/arisu-ai`,
    primaryCta: { en: "Open Case Study", id: "Buka Studi Kasus", ja: "ケーススタディを見る" },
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
    label: { en: "CelenganKita Phone", id: "Ponsel CelenganKita", ja: "CelenganKita スマホ" },
    shortLabel: { en: "CelenganKita", id: "CelenganKita", ja: "CelenganKita" },
    hint: { en: "Shared savings & expense tracking app", id: "Aplikasi tabungan & pengeluaran bersama", ja: "共同貯金・家計管理アプリ" },
    badge: { en: "Full-Stack App", id: "Aplikasi Full-Stack", ja: "フルスタック" },
    title: { en: "CelenganKita", id: "CelenganKita", ja: "CelenganKita" },
    subtitle: { en: "Shared finance planner for couples & households", id: "Perencana keuangan bersama untuk pasangan & keluarga", ja: "カップル・家族向けの共同家計プランナー" },
    description: {
      en: "Designed around calm daily logging, clear monthly progress bars, and transparent shared goals without overwhelming spreadsheets.",
      id: "Dirancang untuk pencatatan harian yang tenang, indikator progres bulanan yang jelas, dan target bersama tanpa spreadsheet rumit.",
      ja: "複雑な表計算を使わずに、日々の記録と月次進捗バーで共有目標を穏やかに管理できるよう設計。",
    },
    bullets: {
      en: ["Real-time shared balance, savings goals, and category budgets", "Fast mobile-first UX built for quick receipt & daily entry", "Private repository — walkthrough available inside the case study"],
      id: ["Saldo bersama real-time, target tabungan, dan anggaran per kategori", "UX mobile-first yang cepat untuk pencatatan harian", "Repositori privat — ringkasan lengkap tersedia di studi kasus"],
      ja: ["リアルタイム共有残高・貯金目標・カテゴリ別予算", "素早い入力に最適化したモバイルファーストUX", "非公開リポジトリ — 詳細はケーススタディで確認可能"],
    },
    primaryHref: (locale) => `/${locale}/work/celengankita`,
    primaryCta: { en: "Open Case Study", id: "Buka Studi Kasus", ja: "ケーススタディを見る" },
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
    hint: { en: "Live local clock · 4 actual Zepp OS modes", id: "Jam lokal live · 4 mode aktual Zepp OS", ja: "現地時刻ライブ表示・実機4モード" },
    badge: { en: "WIP Hardware", id: "Hardware WIP", ja: "開発中 WIP" },
    title: { en: "Arisu Watch (Amazfit Bip Max)", id: "Arisu Watch (Amazfit Bip Max)", ja: "Arisu Watch (Amazfit Bip Max)" },
    subtitle: { en: "Actual wrist watchface & early Zepp OS companion prototype", id: "Watchface aktual & prototipe awal pendamping Zepp OS", ja: "実機ウォッチフェイス＆Zepp OSコンパニオン初期試作" },
    description: {
      en: "The 3D dial mirrors my actual Amazfit Bip Max build with live local time, Awake/Sleepy states, Zepp OS companion UI, and raw Opus mic diagnostics.",
      id: "Layar 3D ini mencerminkan build Amazfit Bip Max asli saya dengan jam lokal live, mode Awake/Sleepy, UI pendamping Zepp OS, serta diagnostik mikrofon raw Opus.",
      ja: "実機のAmazfit Bip Max試作をそのまま3D再現。現地時刻ライブ表示、Awake/Sleepy切替、Zepp OS画面、raw Opusマイク検証を確認できます。",
    },
    bullets: {
      en: ["Live local clock + telemetry pills rendered on the actual watchface", "Cycle 4 actual screens: Awake, Sleepy, Zepp OS App, and Uji Mic (raw Opus)", "Status: active early prototype (not yet released)"],
      id: ["Jam lokal live + pill telemetri dirender langsung di watchface aktual", "Ganti 4 layar aktual: Awake, Sleepy, Zepp OS App, dan Uji Mic (raw Opus)", "Status: prototipe awal aktif (belum dirilis)"],
      ja: ["実機デザイン上で現地時刻と歩数・心拍・電池ピルをライブ描画", "4モード切替: Awake / Sleepy / Zepp OS App / Uji Mic (raw Opus)", "状況: 初期プロトタイプ検証中（未公開）"],
    },
    wipNotice: { en: "Work in progress: Zepp OS raw Opus PTT microphone pipeline is currently in early hardware prototyping.", id: "Sedang dikerjakan: jalur mikrofon PTT raw Opus di Zepp OS masih dalam tahap prototipe hardware awal.", ja: "開発中: Zepp OSのraw Opus PTTマイク連携は現在ハードウェア初期検証段階です。" },
  },
  DESK_MATCHA_CHAWAN: {
    id: "DESK_MATCHA_CHAWAN",
    index: "04",
    kind: "drawer",
    focusTarget: [-0.42, 0.06, 0.1],
    cameraPosition: [-0.48, 0.22, 0.46],
    label: { en: "Matcha Chawan", id: "Chawan Matcha", ja: "抹茶茶碗" },
    shortLabel: { en: "About", id: "Tentang", ja: "自己紹介" },
    hint: { en: "Jakarta–Saitama journey & calm engineering craft", id: "Perjalanan Jakarta–Saitama & craft rekayasa", ja: "ジャカルタ〜埼玉の歩みとものづくり" },
    badge: { en: "About Me", id: "Tentang Saya", ja: "プロフィール" },
    title: { en: "Calm Craft Across Jakarta & Saitama", id: "Karya Tenang: Jakarta & Saitama", ja: "ジャカルタと埼玉を結ぶものづくり" },
    subtitle: { en: "Abyan — Software & AI Engineer", id: "Abyan — Software & AI Engineer", ja: "Abyan — ソフトウェア / AIエンジニア" },
    description: {
      en: "I enjoy building dependable software with quiet visual polish—bridging web engineering, applied AI workflows, and cross-cultural teamwork between Indonesia and Japan.",
      id: "Saya senang membangun perangkat lunak yang andal dengan detail visual tenang—menghubungkan web engineering, alur kerja AI terapan, dan kolaborasi lintas budaya Indonesia–Jepang.",
      ja: "Web開発・応用AIワークフロー・日尼の異文化コラボレーションを結び、静かで丁寧な手触りのソフトウェアづくりを心がけています。",
    },
    bullets: {
      en: ["Focused on full-stack TypeScript, Next.js, Python, and AI tooling", "Trilingual portfolio: English, Bahasa Indonesia, and 日本語", "Powered by warm matcha, lo-fi rain beats, and clean architecture"],
      id: ["Fokus pada TypeScript full-stack, Next.js, Python, dan perkakas AI", "Portofolio tiga bahasa: English, Bahasa Indonesia, dan 日本語", "Ditemani matcha hangat, musik lo-fi hujan, dan arsitektur bersih"],
      ja: ["フルスタックTypeScript / Next.js / Python / AIツール開発に注力", "英語・インドネシア語・日本語の3言語ポートフォリオ", "抹茶と雨音Lo-Fi、そして整った設計が好きです"],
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
    hint: { en: "Toggle ambient Lo-Fi & rain audio", id: "Nyalakan/matikan audio Lo-Fi & hujan", ja: "Lo-Fiと雨音の環境音を切替" },
    badge: { en: "Audio", id: "Audio", ja: "オーディオ" },
    title: { en: "Midnight Lo-Fi & Rain", id: "Lo-Fi Tengah Malam & Hujan", ja: "深夜Lo-Fiと雨音" },
    subtitle: { en: "Procedural Web Audio synthesizer (muted by default)", id: "Synthesizer Web Audio prosedural (bisu secara bawaan)", ja: "プロシージャルWeb Audio（初期状態はミュート）" },
    description: {
      en: "Click the turntable to start or stop gentle vinyl crackle, soft rain noise, and warm chords generated directly in the browser.",
      id: "Klik turntable untuk menyalakan atau menghentikan suara piringan hitam lembut, hujan ringan, dan akor hangat langsung di browser.",
      ja: "ターンテーブルをクリックして、ブラウザ生成の柔らかな雨音と温かいコードを再生・停止できます。",
    },
    bullets: {
      en: ["Zero external audio files", "Muted by default until you interact"],
      id: ["Tanpa file audio eksternal", "Bisu secara bawaan sampai Anda berinteraksi"],
      ja: ["外部音声ファイル不要", "操作するまで自動再生されません"],
    },
  },
  DESK_HANDHELD_GAME: {
    id: "DESK_HANDHELD_GAME",
    index: "06",
    kind: "drawer",
    focusTarget: [-0.24, 0.025, 0.18],
    cameraPosition: [-0.26, 0.28, 0.48],
    label: { en: "Handheld Console", id: "Konsol Genggam", ja: "携帯ゲーム機" },
    shortLabel: { en: "Hobbies", id: "Hobi", ja: "趣味・AR" },
    hint: { en: "4 interactive cartridges · Changhong AR & builds", id: "4 kartrid interaktif · Changhong AR & karya", ja: "4本のカートリッジ切替・Changhong AR" },
    badge: { en: "AR & Games", id: "AR & Game", ja: "AR・ゲーム" },
    title: { en: "Interactive AR & Playful Side Builds", id: "AR Interaktif & Proyek Sampingan", ja: "AR表現と遊び心のある制作" },
    subtitle: { en: "Switch 4 showcase cartridges directly on the handheld", id: "Ganti 4 kartrid showcase langsung di layar konsol", ja: "4種類のショーケースカートリッジを実機画面で切替" },
    description: {
      en: "Outside web apps, I enjoy experimenting with real-time 3D, Unity AR product visualization, and tactile game-inspired interfaces.",
      id: "Di luar aplikasi web, saya senang bereksperimen dengan 3D real-time, visualisasi produk Unity AR, dan antarmuka interaktif bergaya gim.",
      ja: "Webアプリ以外にも、リアルタイム3DやUnity ARによる製品可視化、手触りのあるゲーム的UIの実験を楽しんでいます。",
    },
    bullets: {
      en: ["Changhong AR: interactive Unity AR showcase for appliance inspection", "Celengan Quest, Arisu Link & PeDaS Arcade retro cartridge skins", "Tap buttons or click the console again to cycle cartridges with A/B tactile press"],
      id: ["Changhong AR: showcase Unity AR interaktif untuk inspeksi perangkat", "Kartrid retro Celengan Quest, Arisu Link & PeDaS Arcade", "Klik kartrid atau klik ulang konsol untuk mengganti tampilan dengan animasi tombol A/B"],
      ja: ["Changhong AR: 家電確認向けのインタラクティブUnity ARデモ", "Celengan Quest・Arisu Link・PeDaS Arcade のレトロ風カートリッジ", "ボタンまたは本体再クリックでA/Bボタン連動のカートリッジ切替"],
    },
  },
  DESK_FIGURINE_ARISU: {
    id: "DESK_FIGURINE_ARISU",
    index: "07",
    kind: "drawer",
    focusTarget: [0.46, 0.082, -0.14],
    cameraPosition: [0.56, 0.165, 0.18],
    label: { en: "Arisu Figurine", id: "Figur Arisu", ja: "Arisu フィギュア" },
    shortLabel: { en: "Say Hi", id: "Sapa", ja: "連絡先" },
    hint: { en: "Say hi, copy email, or connect", id: "Sapa, salin email, atau terhubung", ja: "あいさつ・メールコピー・SNS" },
    badge: { en: "Contact · Say Hi", id: "Kontak · Sapa", ja: "連絡先・ごあいさつ" },
    title: { en: "Say Hi & Collaborate", id: "Sapa & Berkolaborasi", ja: "お問い合わせ・ごあいさつ" },
    subtitle: { en: "Abyan Nandana Zachary · Jakarta & Saitama", id: "Abyan Nandana Zachary · Jakarta & Saitama", ja: "Abyan Nandana Zachary · ジャカルタ & 埼玉" },
    description: {
      en: "Always glad to talk about full-stack engineering, applied AI workflows, or roles bridging Indonesia and Japan. Feel free to reach out directly.",
      id: "Selalu senang berdiskusi seputar full-stack engineering, alur kerja AI terapan, atau peluang kolaborasi Indonesia–Jepang. Silakan hubungi langsung.",
      ja: "フルスタック開発や応用AIワークフロー、日尼を結ぶ開発のご相談をお待ちしています。どうぞお気軽にご連絡ください。",
    },
    bullets: {
      en: ["Collector Arisu figurine on a Moonlit Crescent pedestal — click Say Hi for a gentle greeting"],
      id: ["Figur kolektor Arisu di atas pedestal Moonlit Crescent — klik Sapa untuk salam singkat"],
      ja: ["Moonlit Crescent台座のArisuコレクションフィギュア — クリックでやさしく挨拶します"],
    },
    externalLinks: [
      { label: "GitHub", url: "https://github.com/caerdfasgrae" },
      { label: "LinkedIn", url: "https://linkedin.com/in/abyannandanaz" },
      { label: "/llms.txt", url: "/llms.txt" },
    ],
  },
  DESK_PLAQUE_PEDAS: {
    id: "DESK_PLAQUE_PEDAS",
    index: "08",
    kind: "drawer",
    focusTarget: [0.36, 0.095, -0.22],
    cameraPosition: [0.5, 0.2, 0.14],
    label: { en: "PeDaS 2026 Marble Plaque", id: "Plakat Marmer PeDaS 2026", ja: "PeDaS 2026 大理石盾" },
    shortLabel: { en: "Honors", id: "Prestasi", ja: "受賞・OSS" },
    hint: { en: "1st Place National PeDaS 2026 (APTIKOMFEST × PANDI)", id: "Juara 1 Nasional PeDaS 2026 (APTIKOMFEST × PANDI)", ja: "PeDaS 2026 全国1位（APTIKOMFEST × PANDI）" },
    badge: { en: "1st Place · Marble Trophy", id: "Juara 1 · Plakat Marmer", ja: "全国1位・大理石盾" },
    title: { en: "Honors & Open Source", id: "Prestasi & Open Source", ja: "受賞歴とオープンソース" },
    subtitle: { en: "Marble/ceramic stone plaque — 1st Place National PeDaS 2026 (APTIKOMFEST × PANDI)", id: "Plakat batu marmer/keramik — Juara 1 Nasional PeDaS 2026 (APTIKOMFEST × PANDI)", ja: "大理石・セラミック製記念盾 — PeDaS 2026 全国大会1位（APTIKOMFEST × PANDI）" },
    description: {
      en: "Modeled after the actual marble/ceramic stone plaque awarded for 1st Place at National PeDaS 2026 (APTIKOMFEST × PANDI), alongside practical open-source tools on GitHub.",
      id: "Dimodelkan dari plakat batu marmer/keramik asli Juara 1 Nasional PeDaS 2026 (APTIKOMFEST × PANDI), bersama perkakas open-source praktis di GitHub.",
      ja: "PeDaS 2026 全国大会（APTIKOMFEST × PANDI）1位の大理石・セラミック製記念盾の実物をもとに再現。公開OSSリポジトリも合わせて紹介しています。",
    },
    bullets: {
      en: ["1st Place — National PeDaS 2026 (APTIKOMFEST × PANDI) marble/ceramic stone plaque", "PEDAS-2026: public competition repository", "gdrive-onedrive-switch: convenient cloud drive switcher utility"],
      id: ["Juara 1 Nasional PeDaS 2026 (APTIKOMFEST × PANDI) — plakat batu marmer/keramik", "PEDAS-2026: repositori publik proyek kompetisi", "gdrive-onedrive-switch: utilitas praktis perpindahan cloud drive"],
      ja: ["PeDaS 2026 全国大会 1位（APTIKOMFEST × PANDI）大理石・セラミック製盾", "PEDAS-2026: 公開プロジェクトリポジトリ", "gdrive-onedrive-switch: クラウドドライブ切替ユーティリティ"],
    },
    externalLinks: [
      { label: "PEDAS-2026", url: "https://github.com/caerdfasgrae/PEDAS-2026" },
      { label: "gdrive-onedrive-switch", url: "https://github.com/caerdfasgrae/gdrive-onedrive-switch" },
    ],
  },
  DESK_NOTEBOOK_CV: {
    id: "DESK_NOTEBOOK_CV",
    index: "09",
    kind: "drawer",
    focusTarget: [0.48, 0.03, 0.1],
    cameraPosition: [0.52, 0.28, 0.44],
    label: { en: "Notebook & CV", id: "Buku Catatan & CV", ja: "ノートと履歴書" },
    shortLabel: { en: "Career", id: "Karier", ja: "経歴ノート" },
    hint: { en: "Experience timeline & printable A4 resume", id: "Linimasa pengalaman & resume A4 siap cetak", ja: "経歴タイムラインと印刷用A4レジュメ" },
    badge: { en: "Resume A4", id: "Resume A4", ja: "A4 レジュメ" },
    title: { en: "Experience & Printable Resume", id: "Pengalaman & Resume Siap Cetak", ja: "経歴と印刷用レジュメ" },
    subtitle: { en: "Clean A4 layout tailored for recruiters", id: "Tata letak A4 rapi khusus untuk rekruter", ja: "採用担当者向けに整えたA4レイアウト" },
    description: {
      en: "Open the structured resume view for a concise summary of roles, education, technical stack, and downloadable print styling.",
      id: "Buka halaman resume terstruktur untuk ringkasan peran, pendidikan, stack teknis, dan format cetak yang rapi.",
      ja: "職務経歴・学歴・技術スタックを簡潔にまとめ、そのまま印刷・PDF保存できるレジュメページへ移動します。",
    },
    bullets: {
      en: ["Fast print-ready A4 styling straight from the browser", "Consistent trilingual presentation"],
      id: ["Format cetak A4 cepat langsung dari browser", "Penyajian tiga bahasa yang konsisten"],
      ja: ["ブラウザからすぐA4印刷・PDF化できるレイアウト", "3言語で一貫した構成"],
    },
    primaryHref: (locale) => `/${locale}/resume`,
    primaryCta: { en: "Open Resume", id: "Buka Resume", ja: "レジュメを開く" },
  },
  DESK_LAMP_WARM: {
    id: "DESK_LAMP_WARM",
    index: "10",
    kind: "toggle-lamp",
    focusTarget: [-0.5, 0.2, -0.22],
    cameraPosition: [-0.38, 0.36, 0.5],
    label: { en: "Warm Brass Lamp", id: "Lampu Kuningan Hangat", ja: "真鍮デスクランプ" },
    shortLabel: { en: "Lamp", id: "Lampu", ja: "ランプ" },
    hint: { en: "Toggle warm study lamp light", id: "Nyalakan/matikan lampu meja hangat", ja: "デスクランプの点灯・消灯を切替" },
    badge: { en: "Lighting", id: "Cahaya", ja: "照明" },
    title: { en: "Warm Brass Study Lamp", id: "Lampu Belajar Kuningan Hangat", ja: "温かい真鍮デスクランプ" },
    subtitle: { en: "Toggle cozy desk illumination", id: "Atur pencahayaan meja kerja yang nyaman", ja: "落ち着いた手元の光を切り替え" },
    description: { en: "Soft tungsten glow balanced for late-night reading and deep focus.", id: "Pendaran hangat lembut yang seimbang untuk membaca dan fokus larut malam.", ja: "夜の読書や集中作業にちょうど良い柔らかな電球色。" },
    bullets: { en: ["Toggles real-time bulb emissive & local light"], id: ["Mengatur pendaran bohlam & cahaya lokal secara real-time"], ja: ["電球の発光と手元ライトをリアルタイム切替"] },
  },
  DESK_WINDOW_VALLEY: {
    id: "DESK_WINDOW_VALLEY",
    index: "11",
    kind: "toggle-theme",
    focusTarget: [0, 0.42, -0.36],
    cameraPosition: [0.06, 0.4, 0.78],
    label: { en: "Matcha Valley Window", id: "Jendela Lembah Matcha", ja: "抹茶谷の窓" },
    shortLabel: { en: "Window", id: "Jendela", ja: "窓・天気" },
    hint: { en: "Switch Midnight Rain ↔ Morning Mist", id: "Ganti Hujan Tengah Malam ↔ Kabut Pagi", ja: "深夜の雨 ↔ 朝の霧を切替" },
    badge: { en: "Atmosphere", id: "Suasana", ja: "天候・テーマ" },
    title: { en: "Window to the Matcha Valley", id: "Jendela Menuju Lembah Matcha", ja: "抹茶の谷を望む窓" },
    subtitle: { en: "Switch between Midnight Lo-Fi Rain & Morning Mist", id: "Beralih antara Hujan Lo-Fi Malam & Kabut Pagi", ja: "深夜のLo-Fi雨音と朝の霧を切り替え" },
    description: { en: "Changes both the 3D study lighting and the site theme seamlessly.", id: "Mengubah pencahayaan meja 3D sekaligus tema situs secara selaras.", ja: "3D書斎の照明とサイト全体のテーマを連動して切り替えます。" },
    bullets: { en: ["Dark: Midnight rain & warm lamp", "Light: Crisp morning mist sunlight"], id: ["Gelap: Hujan tengah malam & lampu hangat", "Terang: Sinar kabut pagi yang sejuk"], ja: ["ダーク: 深夜の雨と温かいランプ", "ライト: 澄んだ朝の霧と陽光"] },
  },
};

export const DESK_PROP_LIST: DeskPropSpec[] = DESK_PROP_IDS.map((id) => DESK_PROPS[id]);

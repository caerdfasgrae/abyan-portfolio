import type { CaseStudy } from "./projects.types";

export const CASE_STUDIES: readonly CaseStudy[] = [
  {
    slug: "celengankita",
    indexNumber: "01",
    year: "2026",
    repoVisibility: "private",
    publicRepos: [],
    deviceKind: "phone",
    title: {
      en: "CelenganKita",
      ja: "CelenganKita",
      id: "CelenganKita",
    },
    tagline: {
      en: "Shared expense and savings tracker for couples on Web PWA and Android",
      ja: "ふたりで使う共有家計・貯金アプリ（Web PWA・Android）",
      id: "Aplikasi pencatat keuangan dan tabungan berdua di Web PWA & Android",
    },
    summary: {
      en: "Built to use every day with my partner. Log spending in a few taps, scan grocery receipts with automatic on-device OCR backup, track shared savings targets, set monthly budgets, and export A4 summaries.",
      ja: "パートナーと毎日使うために作った家計アプリです。数タップでの支出記録、端末側バックアップ付きのレシート読み取り、共同貯金目標、月間予算管理、A4レポート出力をまとめました。",
      id: "Dibuat untuk dipakai tiap hari bareng pasangan. Bisa catat pengeluaran dalam beberapa detik, foto struk belanja dengan cadangan OCR lokal saat sinyal lemah, pantau target tabungan berdua, atur batas bulanan, sampai cetak laporan A4.",
    },
    stack: [
      "Next.js",
      "TypeScript",
      "Supabase RLS",
      "Capacitor Android",
      "Gemini Vision",
      "Tesseract.js",
    ],
    engineeringHighlights: {
      en: [
        "Store signal is often weak, so if Gemini Vision times out or you're offline, the app switches to on-device Tesseract.js (loaded only when needed).",
        "Each couple's shared space is separated directly in PostgreSQL using Supabase Row-Level Security (RLS) so data never mixes.",
      ],
      id: [
        "Sinyal di minimarket sering lemah — kalau Gemini Vision kelamaan atau offline, scan otomatis pindah ke Tesseract.js di HP (baru dimuat saat perlu).",
        "Data tiap pasangan dipisahkan langsung di PostgreSQL pakai Supabase Row-Level Security (RLS) supaya catatan tidak pernah tertukar.",
      ],
      ja: [
        "店内では通信が不安定になりやすいため、Gemini Visionが時間切れ・オフライン時は必要時だけ読み込む端末内Tesseract.jsへ自動で切り替えます。",
        "SupabaseのRow-Level Security（RLS）でカップルごとの共有スペースをDB側で直接分け、データが混ざらないようにしています。",
      ],
    },
    story: {
      en: "Most finance apps we tried felt like stiff accounting software or locked shared couple spaces behind subscriptions. I built CelenganKita with warmer colors and plain everyday Indonesian so checking monthly spending together feels simple.",
      ja: "試した家計簿アプリの多くは会計ソフトのように堅いか、共有機能が有料制限されていました。毎月の支出を気軽に確認できるよう、落ち着いた配色と分かりやすい言葉遣いで作りました。",
      id: "Kebanyakan aplikasi keuangan terasa kaku seperti pembukuan kantor, atau fitur berbaginya dikunci langganan. CelenganKita akhirnya dibuat sendiri dengan warna yang nyaman dilihat dan bahasa harian yang santai.",
    },
    capabilities: {
      en: [
        "Runs as both a Web PWA and an Android Capacitor APK, with automatic APK builds sent straight to Telegram.",
        "Scans receipts via Gemini Vision first, then falls back to on-device Tesseract if the connection drops or slows down.",
        "Tracks shared savings goals, monthly category limits, installments, and exports clean CSV or A4 PDF reports.",
        "Separates each couple's records at the database layer using PostgreSQL Row-Level Security.",
      ],
      ja: [
        "Web PWAとCapacitor Android APKの両方に対応し、GitHub ActionsでビルドしたAPKをTelegramへ自動送信。",
        "Gemini Visionでレシートを読み取り、通信が不安定な時は端末内Tesseractへ自動で切り替え。",
        "共同貯金目標、カテゴリ別予算、分割払い管理、CSV・A4印刷出力に対応。",
        "PostgreSQLのRow-Level Security（RLS）で共有空間ごとのデータをデータベース層で分離。",
      ],
      id: [
        "Jalan di Web PWA sekaligus APK Android Capacitor, lengkap dengan build otomatis yang dikirim langsung ke Telegram.",
        "Scan struk belanja lewat Gemini Vision dulu, lalu otomatis pindah ke Tesseract lokal di perangkat kalau internet lemot atau mati.",
        "Ada target celengan berdua, batas anggaran per kategori, catatan cicilan, serta ekspor CSV dan laporan A4 siap cetak.",
        "Data tiap pasangan dipisahkan langsung di level database memakai PostgreSQL Row-Level Security (RLS).",
      ],
    },
    architecture: {
      nodes: [
        {
          id: "capture",
          x: 30,
          y: 86,
          layer: "APP",
          title: {
            en: "PWA & Android APK",
            ja: "PWA・Androidアプリ",
            id: "PWA & APK Android",
          },
          subtitle: {
            en: "On-device image compression",
            ja: "端末側での画像圧縮",
            id: "Kompresi foto di perangkat",
          },
          mechanism: {
            en: "Compresses receipt photos on the phone using HTML Canvas and supports native Android transaction notification capture inside the APK.",
            ja: "レシート写真を端末側Canvasで圧縮し、APK内ではAndroidの通知連携にも対応しています。",
            id: "Mengompresi foto struk langsung di HP lewat HTML Canvas, dan di versi APK bisa ikut menangkap notifikasi transaksi Android.",
          },
          tradeoff: {
            en: "Keeps uploads light on mobile data while hiding Android-only controls from regular web browsers.",
            ja: "モバイル回線の通信量を抑えつつ、Web版にはAndroid専用設定を出さないように分けています。",
            id: "Lebih hemat kuota saat upload, dan pengaturan khusus Android tidak ikut muncul mengganggu di versi web biasa.",
          },
        },
        {
          id: "ocr-ai",
          x: 215,
          y: 26,
          layer: "VISION",
          title: {
            en: "Gemini Vision Route",
            ja: "Gemini Vision経路",
            id: "Rute Gemini Vision",
          },
          subtitle: {
            en: "Strict response timeout",
            ja: "応答時間上限付き抽出",
            id: "Batas tunggu ketat",
          },
          mechanism: {
            en: "Calls Gemini Vision with a structured JSON format to pull merchant names, dates, and IDR totals quickly, with a manual skip button on screen.",
            ja: "構造化JSON形式でGemini Visionを呼び出し、店名・日付・金額を素早く抽出します。手動スキップも可能です。",
            id: "Memanggil Gemini Vision dengan format JSON agar nama toko, tanggal, dan total rupiah mudah dibaca, plus tombol lewati manual di layar.",
          },
          tradeoff: {
            en: "Limits retries and wait time so users never get stuck on an endless loading spinner.",
            ja: "リトライ回数と待機時間を制限し、読み込み画面で待たされ続けないようにしています。",
            id: "Waktu tunggu dibatasi supaya pengguna tidak nyangkut di layar loading terlalu lama.",
          },
        },
        {
          id: "ocr-local",
          x: 215,
          y: 148,
          layer: "LOCAL",
          title: {
            en: "On-Device Tesseract",
            ja: "端末内Tesseract処理",
            id: "Tesseract Lokal",
          },
          subtitle: {
            en: "Offline backup OCR",
            ja: "オフライン予備OCR",
            id: "Cadangan tanpa server",
          },
          mechanism: {
            en: "Takes over inside the browser via WebAssembly whenever Gemini Vision times out, is skipped, or the phone is offline.",
            ja: "Gemini Visionのタイムアウト時やスキップ・オフライン時は、ブラウザ内WebAssemblyでそのまま文字認識を引き継ぎます。",
            id: "Otomatis mengambil alih di browser lewat WebAssembly saat Gemini Vision timeout, dilewati manual, atau HP sedang offline.",
          },
          tradeoff: {
            en: "Loaded only when needed so first page load stays fast on everyday Android phones.",
            ja: "必要な時だけ読み込むことで、普段使いのAndroid端末でも起動を軽く保っています。",
            id: "Hanya dimuat saat dibutuhkan agar aplikasi tetap cepat dibuka di HP harian.",
          },
        },
        {
          id: "rls-db",
          x: 410,
          y: 86,
          layer: "DATA",
          title: {
            en: "Supabase PostgreSQL",
            ja: "Supabase PostgreSQL",
            id: "Supabase PostgreSQL",
          },
          subtitle: {
            en: "RLS per shared space",
            ja: "共有空間ごとのRLS分離",
            id: "Isolasi RLS per ruang kas",
          },
          mechanism: {
            en: "Stores transactions, savings goals, installments, and monthly budgets behind space-scoped Row-Level Security policies.",
            ja: "取引・貯金目標・分割払い・予算を共有空間ごとのRLSポリシーで分けて保存します。",
            id: "Menyimpan transaksi, target tabungan, cicilan, dan anggaran bulanan di balik aturan RLS per ruang bersama.",
          },
          tradeoff: {
            en: "Loads dashboard summaries in parallel so switching tabs stays snappy without complicated caching.",
            ja: "ダッシュボード集計を並列取得することで、複雑なキャッシュを持たずに軽快に動くようにしています。",
            id: "Ringkasan dasbor diambil paralel supaya pindah halaman tetap cepat tanpa logika cache yang ribet.",
          },
        },
        {
          id: "ops-ci",
          x: 590,
          y: 86,
          layer: "DELIVERY",
          title: {
            en: "CI & Direct APK",
            ja: "CI・APK自動配信",
            id: "CI & Kirim APK",
          },
          subtitle: {
            en: "Automated builds & reminders",
            ja: "自動ビルド・定期通知",
            id: "Build otomatis & pengingat",
          },
          mechanism: {
            en: "Builds Android APKs in GitHub Actions and sends the installable file directly to Telegram along with scheduled reminders.",
            ja: "GitHub ActionsでAPKを自動ビルドし、定期リマインダーと一緒にTelegramへ直接送ります。",
            id: "Build APK Android otomatis di GitHub Actions lalu kirim file siap pasangnya langsung ke Telegram bareng pengingat rutin.",
          },
          tradeoff: {
            en: "Saves me from plugging in a USB cable every time we ship a small update to our phones.",
            ja: "小さな更新のたびにUSBケーブルで手動インストールする手間を省いています。",
            id: "Jadi tidak perlu colok kabel USB tiap kali ada pembaruan kecil buat HP.",
          },
        },
      ],
      edges: [
        { from: "capture", to: "ocr-ai", label: "Primary" },
        { from: "capture", to: "ocr-local", label: "Fallback" },
        { from: "ocr-ai", to: "rls-db" },
        { from: "ocr-local", to: "rls-db" },
        { from: "rls-db", to: "ops-ci" },
      ],
    },
  },
  {
    slug: "arisu-ai",
    indexNumber: "02",
    year: "2026",
    repoVisibility: "public",
    publicRepos: [
      {
        label: "arisu-computer-use",
        url: "https://github.com/caerdfasgrae/arisu-computer-use",
      },
      {
        label: "arisu-flow",
        url: "https://github.com/caerdfasgrae/arisu-flow",
      },
    ],
    deviceKind: "watch-and-desktop",
    hasWipNotice: true,
    wipNotice: {
      en: "The Amazfit smartwatch app (Zepp OS) is still a work in progress. I am still fixing Bluetooth audio and file transfer bugs and improving the small-screen UI.",
      ja: "Amazfitスマートウォッチ版（Zepp OS）はまだ開発途中です。BLE音声・ファイル転送の不具合修正や、小さい画面向けのUI改善を続けています。",
      id: "Versi smartwatch Amazfit (Zepp OS) masih dalam pengerjaan. Transfer audio/file Bluetooth masih dibenahi dan tampilan di layar jamnya juga masih dirombak bertahap.",
    },
    title: {
      en: "Arisu AI",
      ja: "Arisu AI",
      id: "Arisu AI",
    },
    tagline: {
      en: "Open-source Windows MCP automation, YAML workflows, 3D VRM viewer, and smartwatch R&D",
      ja: "オープンソースのWindows MCP操作・YAML自動化・3D VRM・スマートウォッチ試作",
      id: "Tools otomasi MCP Windows, alur YAML, viewer 3D VRM, dan eksperimen smartwatch",
    },
    summary: {
      en: "My personal automation tools, including two public open-source repos: arisu-computer-use (Windows UIA + Chrome CDP + local web/YouTube reader Arisu Lens v3) and arisu-flow (local YAML + MCP workflow runner with Web Studio UI), plus a 3D VRM viewer and an Amazfit smartwatch prototype.",
      ja: "個人用自動化ツール群として2つのリポジトリを公開しています。Windows UIA・Chrome CDP・課金不要のWeb抽出を備えたarisu-computer-useと、ローカルYAML+MCP自動化ツールのarisu-flowに加え、3D VRMビューアや開発中のAmazfit版を含みます。",
      id: "Kumpulan tools otomasi pribadi dengan dua rilis open-source publik: arisu-computer-use (kontrol Windows UIA + Chrome CDP + pembaca web/YouTube Arisu Lens v3 lokal) dan arisu-flow (workflow runner YAML + MCP lokal dengan Web Studio UI), plus viewer 3D VRM dan prototipe smartwatch Amazfit.",
    },
    stack: [
      "Python",
      "FastMCP",
      "Chrome CDP",
      "YAML + Web Studio",
      "Three.js / VRM 1.0",
      "Zepp OS (WIP)",
    ],
    engineeringHighlights: {
      en: [
        "Reads Windows UI trees and controls Chrome via CDP over FastMCP so everyday automation does not burn paid vision API credits.",
        "Touching the real mouse/keyboard pauses automation immediately, and double-Esc stops it cleanly (<150ms).",
      ],
      id: [
        "Membaca struktur tombol Windows dan mengontrol Chrome lewat CDP di FastMCP agar tugas rutin tidak boros kredit API vision.",
        "Begitu mouse atau keyboard asli disentuh, otomasi langsung jeda dan tekan Esc dua kali untuk berhenti cepat (<150ms).",
      ],
      ja: [
        "FastMCP経由でWindowsのUIツリー読取とChrome CDP操作を行うため、日常作業で有料のVision APIを使いません。",
        "実マウスやキーボードを触ると自動で一時停止し、Escキー2回で素早く停止（<150ms）できます。",
      ],
    },
    story: {
      en: "I wanted one local toolkit to handle repetitive browser and desktop tasks without paying API credits every time I read a doc or run a check. Releasing arisu-computer-use and arisu-flow publicly helped me practice writing safer guardrails, cleaner READMEs, and real end-to-end tests.",
      ja: "普段使うPC作業や情報収集を、クラウドAPI課金に頼らずローカル中心で回せる環境を目指して作りました。arisu-computer-useとarisu-flowを公開する過程で、安全停止の仕組みやテスト、分かりやすいドキュメント整備を学びました。",
      id: "Berawal dari kebutuhan tools otomasi yang langsung kepakai di rutinitas harian tanpa boros kredit API tiap baca web atau cek tugas. Merilis arisu-computer-use dan arisu-flow ke publik melatih saya merapikan pengaman lokal, pengujian, dan dokumentasi.",
    },
    capabilities: {
      en: [
        "arisu-computer-use (Open-Source MCP): Windows accessibility-tree control, Chrome CDP fast lane, 2D desktop pet HUD, and Arisu Lens v3 local web/YouTube/GitHub reader.",
        "arisu-flow (Open-Source v0.2): Local YAML workflow runner with mcp.call support, optional BYOK LLM steps, instant Telegram/email alerts, and a Web Studio UI.",
        "Arisu 3D & UI Check: lightweight @pixiv/three-vrm viewer tuned for 2 GB VRAM laptops plus a Python contrast & accessibility checker.",
        "Arisu Watch (Amazfit / Zepp OS, in development): experimental wrist TTS assistant; still fixing BLE audio transfers and small-screen layout.",
      ],
      ja: [
        "arisu-computer-use（OSS MCP）：Windows UIツリー操作、Chrome CDP制御、2DデスクトップHUD、課金ゼロのArisu Lens v3抽出。",
        "arisu-flow（OSS v0.2）：mcp.call対応のローカルYAMLワークフロー基盤、任意のBYOK LLMステップ、Telegram・メール通知、Web Studio UI。",
        "Arisu 3D＆UI検査：2GB VRAMでも動く@pixiv/three-vrmビューアと、コントラスト・アクセシビリティを調べるPythonスクリプト。",
        "Arisu Watch（Amazfit / Zepp OS・開発中）：腕時計での音声TTS応答を試作中。BLE音声転送の安定化と小画面UI改修を継続中。",
      ],
      id: [
        "arisu-computer-use (Open-Source MCP): kontrol UI-tree Windows, fast-lane Chrome CDP lokal, HUD 2D desktop, dan Arisu Lens v3 untuk baca web/YouTube/GitHub tanpa kredit API.",
        "arisu-flow (Open-Source v0.2): workflow runner YAML lokal dengan dukungan mcp.call, langkah LLM BYOK opsional, notifikasi Telegram/email, dan Web Studio UI.",
        "Arisu 3D & Cek UI: viewer karakter @pixiv/three-vrm ringan untuk GPU 2 GB VRAM dan skrip Python pengecek kontras warna & aksesibilitas.",
        "Arisu Watch (Amazfit / Zepp OS, masih dikerjakan): eksperimen asisten suara TTS di jam tangan; kestabilan transfer BLE dan tata letak layar kecil masih terus dibenahi.",
      ],
    },
    architecture: {
      nodes: [
        {
          id: "cua-mcp",
          x: 30,
          y: 86,
          layer: "OSS · MCP",
          title: {
            en: "arisu-computer-use",
            ja: "arisu-computer-use",
            id: "arisu-computer-use",
          },
          subtitle: {
            en: "Win32 UIA · CDP · Lens v3",
            ja: "Win32 UIA・CDP・Lens v3",
            id: "Win32 UIA · CDP · Lens v3",
          },
          mechanism: {
            en: "Combines Windows UI-tree control, isolated Chrome CDP sessions, and local Arisu Lens extractors over MCP with instant human takeover pause.",
            ja: "Windows UIツリー制御、分離Chrome CDPセッション、ローカルArisu Lens抽出をMCPで統合し、手動操作で即停止できます。",
            id: "Menggabungkan kontrol UI tree Windows, sesi Chrome CDP terisolasi, dan pembaca Arisu Lens lokal lewat MCP dengan jeda otomatis saat manusia mengambil alih.",
          },
          tradeoff: {
            en: "Runs locally on Windows with simple safety checks; pauses immediately when you touch the mouse or press Esc.",
            ja: "Windows上でローカル動作し、実マウス操作やEscキーで即座に制御を返します。",
            id: "Berjalan lokal di Windows dan langsung berhenti saat mouse fisik digerakkan atau tombol Esc ditekan.",
          },
        },
        {
          id: "arisu-flow",
          x: 220,
          y: 26,
          layer: "OSS · WORKFLOW",
          title: {
            en: "arisu-flow v0.2",
            ja: "arisu-flow v0.2",
            id: "arisu-flow v0.2",
          },
          subtitle: {
            en: "YAML + mcp.call + Studio",
            ja: "YAML・mcp.call・Web Studio",
            id: "YAML + mcp.call + Studio",
          },
          mechanism: {
            en: "Runs step-by-step .flow.yaml automations over stdio MCP servers, sends Telegram/HTML email alerts, and includes a local Web Studio UI.",
            ja: "宣言的な.flow.yamlからstdio MCPサーバを呼び出し、TelegramやHTMLメール通知を配信。ローカルWeb Studioで管理できます。",
            id: "Menjalankan otomasi bertahap .flow.yaml lintas server MCP stdio, mengirim ringkasan Telegram/email HTML, lengkap dengan Web Studio lokal.",
          },
          tradeoff: {
            en: "Zero cloud credit burn by default; external LLM API calls only run if you opt in with your own key.",
            ja: "標準ではローカル実行・課金ゼロで動作し、外部LLM呼び出しは自分のAPIキーを設定した時だけ有効になります。",
            id: "Secara default berjalan lokal tanpa biaya langganan; panggilan LLM eksternal hanya aktif jika memilih pakai API key sendiri.",
          },
        },
        {
          id: "watch-wip",
          x: 220,
          y: 148,
          layer: "WEARABLE · WIP",
          title: {
            en: "Arisu Watch (Zepp OS)",
            ja: "Arisu Watch（開発中）",
            id: "Arisu Watch (WIP)",
          },
          subtitle: {
            en: "Amazfit · Active R&D",
            ja: "Amazfit · 機能・UI改修中",
            id: "Amazfit · Sedang Diperbaiki",
          },
          mechanism: {
            en: "Connects an Amazfit watch to a phone side-service over BLE to play TTS voice replies and update custom watchface states.",
            ja: "Amazfitスマートウォッチとスマホ側サービスをBLE連携し、音声TTS再生とカスタム文字盤を試作しています。",
            id: "Menghubungkan jam Amazfit ke side-service BLE di HP untuk memutar balasan suara TTS dan memperbarui tampilan watchface.",
          },
          tradeoff: {
            en: "Still in progress: watch storage limits, BLE file transfers, and small-screen layout are actively being fixed.",
            ja: "まだ改修中：Zepp OSの容量制約やBLEファイル転送、小画面UIの使いやすさを直している段階です。",
            id: "Masih banyak PR: memori jam yang kecil, transfer file BLE yang kadang bentrok, dan tata letak layar kecil masih dibenahi.",
          },
        },
        {
          id: "vrm-3d",
          x: 425,
          y: 86,
          layer: "3D & WATCHERS",
          title: {
            en: "VRM 1.0 & Watchers",
            ja: "VRM 1.0・日常監視",
            id: "VRM 1.0 & Pengingat",
          },
          subtitle: {
            en: "Three.js · Edlink alerts",
            ja: "省VRAM 3D・課題通知",
            id: "Three.js · Tugas kuliah",
          },
          mechanism: {
            en: "Pairs a lightweight 2 GB VRAM-friendly @pixiv/three-vrm viewer with read-only campus deadline and weekly-report reminders.",
            ja: "2GB VRAM向けの軽量@pixiv/three-vrmビューアと、読み取り専用の大学課題・週次レポート通知を組み合わせています。",
            id: "Memadukan viewer @pixiv/three-vrm ringan ramah GPU 2 GB dengan pengingat tenggat kuliah dan catatan mingguan baca-saja.",
          },
          tradeoff: {
            en: "Kept separate from main desktop controls so 3D rendering never slows daily work and reminders never submit assignments automatically.",
            ja: "普段の作業負荷と誤送信リスクを防ぐため、3D表示は分離し監視ツールは通知専用に限定しています。",
            id: "Dipisahkan dari kontrol utama agar tidak membebani kerja harian, dan pengingat tidak pernah mengirim tugas secara otomatis.",
          },
        },
        {
          id: "design-forge",
          x: 615,
          y: 86,
          layer: "TOOLING",
          title: {
            en: "design-forge Check",
            ja: "design-forge 検査",
            id: "Skrip design-forge",
          },
          subtitle: {
            en: "Contrast & UI checker",
            ja: "UI品質・WCAG検査",
            id: "Pengecek kontras & UI",
          },
          mechanism: {
            en: "Simple Python script that checks color contrast, mobile height safety, and common layout mistakes across my projects.",
            ja: "外部依存ゼロのPythonスクリプトで、コントラスト・画面高・よくあるレイアウトミスを検査します。",
            id: "Skrip Python tanpa dependensi tambahan untuk memeriksa kontras warna, tinggi layar HP, dan kesalahan layout umum.",
          },
          tradeoff: {
            en: "Tested on this portfolio, CelenganKita, and arisu-flow Web Studio as I keep learning UI accessibility.",
            ja: "このポートフォリオやCelenganKita、arisu-flowのWeb Studioで実際に使いながら改善しています。",
            id: "Dipakai langsung di portofolio ini, CelenganKita, dan Web Studio arisu-flow sambil terus belajar aksesibilitas UI.",
          },
        },
      ],
      edges: [
        { from: "cua-mcp", to: "arisu-flow", label: "stdio MCP" },
        { from: "cua-mcp", to: "watch-wip", label: "BLE R&D" },
        { from: "arisu-flow", to: "vrm-3d" },
        { from: "watch-wip", to: "vrm-3d" },
        { from: "vrm-3d", to: "design-forge" },
      ],
    },
  },
] as const;

export function getCaseStudyBySlug(slug: string): CaseStudy | undefined {
  return CASE_STUDIES.find((item) => item.slug === slug);
}

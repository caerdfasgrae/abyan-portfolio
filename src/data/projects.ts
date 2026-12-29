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
      en: "Built to use every day with my partner. Log spending in a few taps, scan grocery receipts with automatic on-device OCR fallback, track shared savings targets, set monthly budgets, and export A4 summaries.",
      ja: "パートナーと毎日使うために作った家計アプリです。数タップでの支出記録、端末側フォールバック付きのレシート読み取り、共同貯金目標、月間予算管理、A4レポート出力をまとめました。",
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
        "Strict Cloud Vision timeout falls back to lazy-loaded on-device Tesseract WASM so initial page loads stay light and scanning works offline.",
        "Space-scoped PostgreSQL Row-Level Security (RLS) isolates each couple's ledger directly at the database layer.",
      ],
      id: [
        "Timeout ketat Cloud Vision otomatis beralih ke Tesseract WASM lazy-load di perangkat agar muat awal tetap ringan dan scan tetap jalan saat offline.",
        "PostgreSQL Row-Level Security (RLS) per ruang kas memisahkan data tiap pasangan langsung di level database.",
      ],
      ja: [
        "クラウドVisionに厳格なタイムアウトを設け、遅延ロードの端末内Tesseract WASMへ自動切替することで初期表示を軽く保ちオフラインでも動作。",
        "共有空間単位のPostgreSQL Row-Level Security（RLS）で各カップルの家計データをDB層で直接分離。",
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
        "Scans receipts via cloud Vision first, then falls back to on-device Tesseract if the connection drops or slows down.",
        "Tracks shared savings goals, monthly category limits, installments, and exports clean CSV or A4 PDF reports.",
        "Separates each couple's records at the database layer using PostgreSQL Row-Level Security.",
      ],
      ja: [
        "Web PWAとCapacitor Android APKの両方に対応し、GitHub ActionsでビルドしたAPKをTelegramへ自動送信。",
        "クラウドVisionでレシートを読み取り、通信が不安定な時は端末内Tesseractへ自動で切り替え。",
        "共同貯金目標、カテゴリ別予算、分割払い管理、CSV・A4印刷出力に対応。",
        "PostgreSQLのRow-Level Security（RLS）で共有空間ごとのデータをデータベース層で分離。",
      ],
      id: [
        "Jalan di Web PWA sekaligus APK Android Capacitor, lengkap dengan build otomatis yang dikirim langsung ke Telegram.",
        "Scan struk belanja lewat cloud Vision, lalu otomatis pindah ke Tesseract lokal di perangkat kalau internet lemot atau mati.",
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
            en: "Cloud Vision Route",
            ja: "クラウドVision経路",
            id: "Rute AI Vision",
          },
          subtitle: {
            en: "Strict response timeout",
            ja: "応答時間上限付き抽出",
            id: "Batas tunggu ketat",
          },
          mechanism: {
            en: "Calls a lightweight Vision model to read merchant names, dates, and IDR totals quickly, with a clear notice on screen.",
            ja: "軽量Visionモデルで店名・日付・金額を読み取り、AI処理中であることを画面に明示します。",
            id: "Memakai model Vision ringan untuk membaca nama toko, tanggal, dan total belanja rupiah, dengan info jelas di layar saat diproses.",
          },
          tradeoff: {
            en: "Limits retries and wait time so users never get stuck on an endless loading spinner.",
            ja: "リトライ回数と待機時間を制限し、読み込み画面で待たされ続けないようにしています。",
            id: "Waktu tunggu dibatasi ketat supaya pengguna tidak nyangkut di layar loading terlalu lama.",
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
            en: "Lazy-loaded offline fallback",
            ja: "遅延ロード・オフライン対応",
            id: "Cadangan tanpa server",
          },
          mechanism: {
            en: "Takes over inside the browser via WebAssembly whenever the cloud Vision route times out or the phone is offline.",
            ja: "タイムアウト時やオフライン時はブラウザ内WebAssemblyでそのまま文字認識を引き継ぎます。",
            id: "Otomatis mengambil alih di browser lewat WebAssembly saat rute cloud timeout atau HP sedang tidak ada sinyal.",
          },
          tradeoff: {
            en: "Loaded only when needed so first page load stays fast on mid-range Android phones.",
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
            id: "Menyimpan transaksi, target tabungan, cicilan, dan pagu bulanan di balik aturan RLS per ruang bersama.",
          },
          tradeoff: {
            en: "Fetches dashboard summaries in parallel batches so switching tabs stays snappy without heavy client caches.",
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
            en: "Builds Android APKs in GitHub Actions and sends the installable package directly to Telegram along with scheduled reminders.",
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
      en: "The Amazfit smartwatch app (Zepp OS) is still a work in progress. I am still fixing Bluetooth audio and file transfer bugs and reworking the watch UI.",
      ja: "Amazfitスマートウォッチ版（Zepp OS）はまだ開発途中です。BLE音声・ファイル転送の不具合修正や、小さい画面向けのUI改善を続けています。",
      id: "Versi smartwatch Amazfit (Zepp OS) masih dalam pengerjaan. Transfer audio/file Bluetooth masih dibenahi dan tampilan di layar jamnya juga masih dirombak bertahap.",
    },
    title: {
      en: "Arisu AI",
      ja: "Arisu AI",
      id: "Arisu AI",
    },
    tagline: {
      en: "Open-source Windows MCP computer use, YAML+MCP workflow runner, 3D VRM, and smartwatch R&D",
      ja: "オープンソースのWindows MCP操作・YAML+MCP自動化・3D VRM・スマートウォッチ試作",
      id: "Tools AI agent & otomasi: Windows MCP Computer Use, workflow runner YAML+MCP, 3D VRM, dan riset smartwatch",
    },
    summary: {
      en: "My personal AI agent & automation tools, including two public open-source releases: arisu-computer-use (Windows UIA + Native Chrome CDP + zero-credit Arisu Lens extractor) and arisu-flow (zero-credit YAML+MCP workflow runner with Web Studio UI), plus a 3D VRM viewer and an Amazfit smartwatch prototype.",
      ja: "個人用AIエージェント・自動化ツール群として開発し、2つの主要モジュールをオープンソース公開しています。Windows UIA・Chrome CDP・クレジット不要のWeb抽出を備えたarisu-computer-useと、課金不要のYAML+MCPワークフロー基盤arisu-flowに加え、3D VRMビューアや開発中のAmazfit版を含みます。",
      id: "Kumpulan tools AI agent & otomasi pribadi dengan dua rilis open-source publik: arisu-computer-use (kontrol Windows UIA + Chrome CDP + ekstraktor web/YouTube Arisu Lens tanpa kredit API) dan arisu-flow (workflow runner YAML+MCP tanpa biaya cloud dengan Web Studio UI), plus viewer 3D VRM dan prototipe smartwatch Amazfit.",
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
        "Routes Windows UIA tree diffing and persistent Native Chrome CDP over FastMCP without burning vision API credits on routine desktop steps.",
        "Physical keyboard or mouse input triggers instant takeover pause and double-Esc hard abort (<150ms), keeping auditable YAML DAG runs safe.",
      ],
      id: [
        "Menggabungkan diffing UIA Windows dan Native Chrome CDP persisten lewat FastMCP tanpa membakar kredit API vision untuk langkah desktop rutin.",
        "Input keyboard atau mouse fisik langsung menjeda otomasi dengan hard abort double-Esc (<150ms) agar eksekusi YAML DAG tetap aman diaudit.",
      ],
      ja: [
        "Windows UIA差分と常時接続Chrome CDPをFastMCP経由でルーティングし、日常操作でVision APIクレジットを消費しない設計。",
        "物理キーボード・マウス入力で即座に一時停止し、Esc連打で150ms未満の強制停止を行う安全なYAML DAG実行。",
      ],
    },
    story: {
      en: "I wanted one desktop-first automation & agent toolkit that works across the things I actually use, without burning cloud API credits on routine web reads or automations. Shipping arisu-computer-use and arisu-flow as open-source plugins pushed me to harden safety guardrails, UIA reliability, and real end-to-end stdio tests.",
      ja: "普段使うPC作業や情報収集を、クラウドAPI課金に頼らずローカル中心で回せる環境を目指して作りました。arisu-computer-useとarisu-flowをオープンソースとして公開する過程で、安全ガードレールやUIA制御の安定性、実環境でのstdio結合テストを徹底しました。",
      id: "Berawal dari kebutuhan toolkit otomasi dan AI agent yang langsung kepakai di rutinitas harian tanpa boros kredit API untuk baca web atau otomasi. Merilis arisu-computer-use dan arisu-flow sebagai proyek open-source melatih saya merapikan pengaman lokal, kestabilan UIA/CDP, dan pengujian stdio menyeluruh.",
    },
    capabilities: {
      en: [
        "arisu-computer-use (Open-Source MCP): Windows UI-tree automation, Native Chrome CDP fast-lane, 2D desktop pet HUD, and Arisu Lens v3 zero-credit web/YouTube/GitHub extraction.",
        "arisu-flow (Open-Source v0.2): Zero-credit YAML workflow engine with universal mcp.call bridging, optional BYOK LLM steps, instant Telegram/email alerts, and a localhost Web Studio UI.",
        "Arisu 3D & Quality Tooling: lightweight @pixiv/three-vrm viewer tuned for 2 GB VRAM GPUs plus design-forge static accessibility and contrast checks.",
        "Arisu Watch (Amazfit / Zepp OS, in development): experimental wrist TTS assistant; still being debugged for reliable BLE audio and cleaner small-screen UX.",
      ],
      ja: [
        "arisu-computer-use（OSS MCP）：Windows UIツリー操作、Chrome CDP高速制御、2DデスクトップHUD、クレジット不要のArisu Lens v3抽出。",
        "arisu-flow（OSS v0.2）：汎用mcp.callブリッジ、任意BYOK LLMステップ、Telegram・メール通知、ローカルWeb Studio UIを備えたYAMLワークフローエンジン。",
        "Arisu 3D＆品質検査：2GB VRAMでも動く@pixiv/three-vrmビューアと、静的UI・コントラスト検査スクリプトdesign-forge。",
        "Arisu Watch（Amazfit / Zepp OS・開発中）：腕時計での音声TTS応答を試作中。BLE音声転送の安定化と小画面UI改修を継続中。",
      ],
      id: [
        "arisu-computer-use (Open-Source MCP): otomasi UI-tree Windows, fast-lane Chrome CDP lokal, HUD 2D desktop, dan Arisu Lens v3 untuk baca web/YouTube/GitHub tanpa kredit API.",
        "arisu-flow (Open-Source v0.2): workflow runner YAML tanpa biaya server dengan mcp.call universal, langkah LLM BYOK opsional, notifikasi Telegram/email, dan tampilan Web Studio lokal.",
        "Arisu 3D & Audit UI: viewer karakter @pixiv/three-vrm ringan untuk GPU 2 GB VRAM dan skrip cek aksesibilitas UI design-forge.",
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
            en: "Combines Windows accessibility-tree control, isolated Chrome CDP sessions, and zero-credit Arisu Lens extractors over Model Context Protocol with takeover abort guardrails.",
            ja: "Windowsアクセシビリティツリー制御、分離Chrome CDPセッション、クレジット不要のArisu Lens抽出をMCP経由で統合し、手動介入時の即時停止ガードを備えています。",
            id: "Menggabungkan kontrol UI tree Windows, sesi Chrome CDP terisolasi, dan ekstraktor Arisu Lens tanpa kredit lewat MCP dengan pagar pengaman ambil-alih manusia.",
          },
          tradeoff: {
            en: "Runs 100% locally on Windows without invasive kernel hooks, yielding control immediately on physical mouse or Escape input.",
            ja: "カーネルフック等を使わずローカルで動作し、実マウス操作やEsc入力を検知すると即座に制御を返します。",
            id: "Berjalan 100% lokal di Windows tanpa memodifikasi pengaman sistem, dan langsung berhenti saat mouse fisik atau tombol Esc ditekan.",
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
            en: "Executes declarative .flow.yaml automations over stdio MCP servers, dispatches Telegram/HTML email alerts, and offers an interactive localhost Web Studio.",
            ja: "宣言的な.flow.yamlからstdio MCPサーバを呼び出し、TelegramやHTMLメール通知を配信。ローカルWeb Studioで視覚的に管理できます。",
            id: "Menjalankan otomasi deklaratif .flow.yaml lintas server MCP stdio, mengirim ringkasan Telegram/email HTML, lengkap dengan Web Studio lokal.",
          },
          tradeoff: {
            en: "Runs on desktop with zero cloud credit burn by default; external LLM API calls stay strictly opt-in via BYOK.",
            ja: "標準では完全ローカル・課金ゼロで動作し、外部LLM呼び出しは明示的なBYOK設定時のみ有効になります。",
            id: "Utama berjalan lokal tanpa biaya langganan; pemanggilan LLM eksternal hanya aktif bila dipilih lewat BYOK.",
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
            en: "Still in progress: Zepp OS storage limits, BLE TransferFile race conditions, and small-screen layout are actively being fixed.",
            ja: "まだ改修中：Zepp OSの容量制約やBLEファイル転送の競合、小画面UIの使いやすさを直している段階です。",
            id: "Masih banyak PR: keterbatasan memori jam, antrean BLE TransferFile yang kadang bentrok, dan tata letak layar kecil masih terus dibenahi.",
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
            en: "Pairs a standalone 2 GB VRAM-friendly @pixiv/three-vrm viewer with read-only campus deadline and weekly-report watchers.",
            ja: "2GB VRAM向けの軽量@pixiv/three-vrmビューアと、読み取り専用の大学課題・週次レポート監視を組み合わせています。",
            id: "Memadukan viewer @pixiv/three-vrm ringan ramah GPU 2 GB dengan pemantau tenggat kuliah dan catatan mingguan bersifat baca-saja.",
          },
          tradeoff: {
            en: "Separated from core desktop control so 3D rendering never slows daily work and watchers never submit anything autonomously.",
            ja: "普段の作業負荷と誤提出リスクを防ぐため、3D表示は分離し監視ツールは通知専用に限定しています。",
            id: "Dipisahkan dari HUD utama agar tidak membebani kerja harian, dan pemantau tidak pernah mengirim tugas secara otomatis.",
          },
        },
        {
          id: "design-forge",
          x: 615,
          y: 86,
          layer: "TOOLING",
          title: {
            en: "design-forge Gate",
            ja: "design-forge 品質検査",
            id: "Skrip design-forge",
          },
          subtitle: {
            en: "Anti-slop & WCAG checker",
            ja: "UI品質・WCAG静的検査",
            id: "Pengecek kontras & UI",
          },
          mechanism: {
            en: "Zero-dependency Python script checking contrast, viewport safety, GPU animation rules, and common AI UI clichés across my repos.",
            ja: "外部依存ゼロのPythonスクリプトで、コントラスト・画面高・描画負荷・AI特有のマンネリUIを検査します。",
            id: "Skrip Python tanpa dependensi tambahan untuk memeriksa kontras warna, keamanan viewport, beban animasi GPU, dan pola UI klise AI.",
          },
          tradeoff: {
            en: "Battle-tested across this portfolio, CelenganKita, and arisu-flow Web Studio before wider release.",
            ja: "このポートフォリオやCelenganKita、arisu-flowのWeb Studioで実戦投入しながら磨き込んでいます。",
            id: "Diuji langsung di portofolio ini, CelenganKita, dan Web Studio arisu-flow sebelum rilis publik yang lebih luas.",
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

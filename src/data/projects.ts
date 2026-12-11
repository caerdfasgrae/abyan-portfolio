import type { CaseStudy } from "./projects.types";

export const CASE_STUDIES: readonly CaseStudy[] = [
  {
    slug: "celengankita",
    indexNumber: "01",
    year: "2026",
    repoUrl: "https://github.com/caerdfasgrae/CelenganKita",
    deviceKind: "phone",
    title: {
      en: "CelenganKita",
      ja: "CelenganKita",
      id: "CelenganKita",
    },
    tagline: {
      en: "A calm shared finance app for couples across Web PWA and Android",
      ja: "ふたりで穏やかに家計を整える共有家計PWA・Androidアプリ",
      id: "Ruang keuangan berdua yang tenang lintas Web PWA dan APK Android",
    },
    summary: {
      en: "Built for real daily use with my partner: log expenses in seconds, scan grocery receipts with automatic on-device fallback, track shared savings goals, set monthly category budgets, and export clean A4 reports.",
      ja: "パートナーとの日常利用のために開発。日々の支出記録、端末側フォールバック付きレシート読み取り、共同貯金目標、月間予算管理、A4レポート出力を一つの穏やかな空間にまとめました。",
      id: "Dibangun untuk dipakai nyata sehari-hari berdua: mencatat belanja dalam hitungan detik, memindai struk dengan fallback lokal otomatis, mengejar celengan impian, mengatur pagu bulanan, hingga ekspor laporan A4.",
    },
    stack: [
      "Next.js",
      "TypeScript",
      "Supabase RLS",
      "Capacitor Android",
      "Gemini Vision",
      "Tesseract.js",
    ],
    story: {
      en: "Most finance apps either feel like cold accounting spreadsheets or lock basic couple sharing behind paywalls. I crafted CelenganKita with a warm, reassuring palette and plain everyday Indonesian so talking about money together stays calm instead of stressful.",
      ja: "既存の家計簿アプリは事務的で冷たいか、共有機能が有料制限されているものが大半でした。お金の話を穏やかに続けられるよう、温かみのある配色と専門用語を排した設計にこだわりました。",
      id: "Banyak aplikasi keuangan terasa kaku seperti laporan akuntansi atau membatasi fitur berbagi pasangan. CelenganKita dirancang dengan palet hangat dan bahasa sehari-hari yang ramah agar obrolan soal keuangan berdua tetap tenang.",
    },
    capabilities: {
      en: [
        "Dual-platform Web PWA and native-wrapped Android Capacitor APK with automated Telegram build delivery.",
        "Receipt scanning combining fast cloud Vision extraction with an automatic on-device Tesseract fallback when offline or slow.",
        "Shared savings goals, monthly category budget limits, installment tracking, and clean printable A4 / CSV exports.",
        "Strict space isolation via PostgreSQL Row-Level Security so each couple's records stay completely private.",
      ],
      ja: [
        "Web PWAとCapacitor Android APKの両対応に加え、GitHub Actions経由でAPKをTelegramへ自動配信。",
        "クラウドVision読み取りと、通信不調時に端末内で完結するTesseractフォールバックを自動切替。",
        "共同貯金目標、カテゴリ別月間予算、分割払い管理、A4印刷・CSV出力を一貫サポート。",
        "PostgreSQL Row-Level Security（RLS）により、空間ごとの家計データをデータベース層で隔離。",
      ],
      id: [
        "Berjalan mulus sebagai Web PWA sekaligus APK Android Capacitor dengan pengiriman build APK otomatis ke Telegram.",
        "Pemindai struk belanja yang memadukan pembacaan AI cepat dan fallback Tesseract langsung di perangkat saat sinyal lemah.",
        "Target celengan impian berdua, pagu anggaran per pos belanja, pencatatan cicilan, serta ekspor CSV dan laporan A4 siap cetak.",
        "Isolasi privasi ruang kas per pasangan ditegakkan langsung melalui PostgreSQL Row-Level Security (RLS).",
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
            en: "Compresses multi-photo receipts on-device via HTML Canvas and supports native Android notification capture inside the APK wrapper.",
            ja: "複数枚のレシート画像を端末側Canvasで圧縮し、APK内ではネイティブ通知連携にも対応します。",
            id: "Mengompresi foto struk langsung di perangkat lewat HTML Canvas serta mendukung penangkapan notifikasi transaksi di dalam APK Android.",
          },
          tradeoff: {
            en: "Keeps uploads light on cellular networks while keeping web users free from native-only clutter.",
            ja: "モバイル回線での通信量を抑えつつ、Web版にはネイティブ専用UIを漏らさない分離設計にしています。",
            id: "Menghemat kuota di jaringan seluler sambil menjaga tampilan web tetap bersih dari pengaturan khusus Android.",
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
            en: "Bounded fast-response timeout",
            ja: "応答時間上限付き抽出",
            id: "Batas tunggu ketat",
          },
          mechanism: {
            en: "Uses lightweight Vision models to extract merchant names, dates, and IDR totals rapidly with clear UI disclosure.",
            ja: "軽量Visionモデルで店舗名・日付・金額を高速抽出し、AI処理中であることを画面上で明示します。",
            id: "Memakai model Vision ringan untuk membaca nama toko, tanggal, dan nominal rupiah dengan keterbukaan privasi yang jelas di layar.",
          },
          tradeoff: {
            en: "Caps retries and waiting time strictly so users are never stuck staring at a frozen spinner.",
            ja: "リトライ回数と待機時間を厳格に制限し、読み取り待ちで画面が固まる体験を防ぎます。",
            id: "Membatasi waktu tunggu secara tegas agar pengguna tidak pernah terjebak menatap layar loading.",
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
            id: "Tesseract di Perangkat",
          },
          subtitle: {
            en: "Lazy-loaded offline fallback",
            ja: "遅延ロード・オフライン対応",
            id: "Fallback lokal tanpa server",
          },
          mechanism: {
            en: "Automatically takes over inside the browser via WebAssembly whenever the cloud route times out or network drops.",
            ja: "タイムアウトやオフライン時にブラウザ内WebAssemblyで自動的に文字認識を引き継ぎます。",
            id: "Otomatis mengambil alih lewat WebAssembly di browser saat rute cloud timeout atau internet sedang putus.",
          },
          tradeoff: {
            en: "Loaded strictly on demand so initial page loads stay fast on modest Android phones.",
            ja: "必要時のみ遅延読み込みすることで、一般的なAndroid端末でも初回表示を軽快に保ちます。",
            id: "Hanya dimuat saat dibutuhkan sehingga bukaan aplikasi tetap ringan di ponsel harian.",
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
            ja: "取引・貯金目標・分割払い・予算を共有空間単位のRLSポリシーで保護します。",
            id: "Menyimpan catatan transaksi, celengan impian, cicilan, dan pagu bulanan di balik kebijakan RLS per ruang bersama.",
          },
          tradeoff: {
            en: "Fetches dashboard summaries in parallel batches to keep navigation responsive without complex client caches.",
            ja: "ダッシュボード集計を並列取得することで、複雑なキャッシュを持たずに軽快な画面遷移を実現しています。",
            id: "Mengambil ringkasan dasbor secara paralel agar perpindahan halaman terasa instan tanpa kerumitan cache berlebih.",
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
            en: "Automated builds & digests",
            ja: "自動ビルド・定期通知",
            id: "Build otomatis & pengingat",
          },
          mechanism: {
            en: "Builds signed Android APKs in GitHub Actions and delivers installable packages directly to Telegram alongside scheduled reminders.",
            ja: "GitHub ActionsでAndroid APKを自動ビルドし、定期リマインダーとともにTelegramへ直接配信します。",
            id: "Membangun APK Android otomatis di GitHub Actions lalu mengirim file siap pasang langsung ke Telegram bersama pengingat rutin.",
          },
          tradeoff: {
            en: "Eliminates manual USB cable installs whenever an update ships to our phones.",
            ja: "更新のたびにUSB接続で手動インストールする手間を解消しています。",
            id: "Menghilangkan kerepotan pasang manual lewat kabel setiap kali ada pembaruan di HP.",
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
    repoUrl: "https://github.com/caerdfasgrae/arisu-ai-kit",
    deviceKind: "watch-and-desktop",
    hasWipNotice: true,
    wipNotice: {
      en: "The Amazfit smartwatch companion (Zepp OS) is still in active development—I am actively debugging Bluetooth audio/file transfer edge cases and reworking both its functional stability and watch UI/UX.",
      ja: "Amazfitスマートウォッチ版（Zepp OS）は現在も継続開発中です。BLE音声・ファイル転送周りの不具合修正や、UI/UX・機能安定性の改善を段階的に進めています。",
      id: "Versi smartwatch Amazfit (Zepp OS) saat ini masih dalam tahap pengembangan aktif—masih sering menemui kendala teknis di perangkat jam dan sedang terus diperbaiki dari sisi UI/UX maupun kestabilan fungsinya.",
    },
    title: {
      en: "Arisu AI",
      ja: "Arisu AI",
      id: "Arisu AI",
    },
    tagline: {
      en: "A personal AI companion spanning Windows desktop, 3D VRM, daily automation, and a smartwatch prototype",
      ja: "Windowsデスクトップ・3D VRM・日常自動化・開発中のスマートウォッチを繋ぐ個人AIエコシステム",
      id: "Ekosistem asisten AI pribadi lintas desktop Windows, 3D VRM, otomasi harian, dan prototipe smartwatch",
    },
    summary: {
      en: "My personal playground and daily assistant suite: local Windows desktop inspection over MCP, a custom 3D VRM character viewer, university assignment reminders, UI quality tooling (design-forge), and an ongoing Amazfit smartwatch experiment.",
      ja: "ローカルWindowsデスクトップ操作（MCP）、独自3D VRMキャラクタービューア、大学課題リマインダー、UI品質ツール（design-forge）、そして現在も改良を続けるAmazfitスマートウォッチ版を統合した個人AI基盤です。",
      id: "Ekosistem asisten pribadi yang aku kembangkan sendiri: kontrol desktop Windows lokal via MCP, viewer karakter 3D VRM, pengingat tugas kampus, perkakas audit UI (design-forge), serta eksperimen aplikasi smartwatch Amazfit yang masih terus disempurnakan.",
    },
    stack: [
      "Python",
      "MCP Server",
      "Three.js / VRM 1.0",
      "Zepp OS (WIP)",
      "BLE Audio TTS",
      "Automations",
    ],
    story: {
      en: "I wanted an assistant that actually lives across the devices I use every day—my Windows PC, my study reminders, my email/Telegram notifications, and eventually my wrist. Building Arisu taught me how hard real hardware constraints (like 2 GB GPU VRAM and smartwatch BLE transfer queues) really are.",
      ja: "Windows PC、大学課題、通知、そして手元の腕時計まで、自分が毎日使う機器に自然に寄り添うアシスタントを作りたいと思い開発を始めました。2GB VRAM環境やスマートウォッチのBLE制約と向き合う中で多くの実践的な学びを得ています。",
      id: "Aku ingin punya asisten pribadi yang benar-benar hidup di perangkat yang kupakai tiap hari—PC Windows, pengingat kuliah, notifikasi harian, sampai jam tangan. Membangun Arisu memberi banyak pelajaran nyata menghadapi keterbatasan hardware langsung seperti VRAM 2 GB dan antrean transfer BLE di smartwatch.",
    },
    capabilities: {
      en: [
        "Arisu Desktop CUA (MCP): inspects structured Windows UI trees to observe and organize native desktop apps safely.",
        "Arisu 3D (VRM 1.0): lightweight @pixiv/three-vrm character viewer tuned to run smoothly on local 2 GB VRAM hardware.",
        "Daily Watchers & Tooling: tracks university Edlink deadlines, sends clean email/Telegram digests, and includes design-forge for static UI accessibility checks.",
        "Arisu Watch (Amazfit / Zepp OS — In Active Development): experimental voice & TTS companion on the wrist; currently being debugged and redesigned for smoother UX and reliable BLE audio playback.",
      ],
      ja: [
        "Arisu Desktop CUA（MCP）：WindowsのUIツリーを読み取り、デスクトップ操作を安全に補助。",
        "Arisu 3D（VRM 1.0）：ローカルの2GB VRAM環境でも軽快に動く@pixiv/three-vrmキャラクタービューア。",
        "日常監視＆ツール群：大学課題（Edlink）の締切通知、定期ダイジェスト配信、および静的UI監査ツールdesign-forge。",
        "Arisu Watch（Amazfit / Zepp OS・開発中）：腕時計での音声TTS応答を目指す実験アプリ。現在は機能面の不具合解消とUI/UXの抜本的な見直しを継続中。",
      ],
      id: [
        "Arisu Desktop CUA (MCP): membaca struktur UI tree Windows untuk membantu mengamati dan menata aplikasi desktop secara aman.",
        "Arisu 3D (VRM 1.0): viewer karakter 3D berbasis @pixiv/three-vrm yang dioptimalkan agar tetap ringan di kartu grafis lokal 2 GB.",
        "Otomasi Harian & Perkakas: pemantau tenggat tugas kampus Edlink, ringkasan email/Telegram, serta perkakas audit UI design-forge.",
        "Arisu Watch (Amazfit / Zepp OS — Sedang Dikembangkan): eksperimen asisten suara TTS & watchface di smartwatch; saat ini masih aktif diperbaiki karena masih sering eror dan belum optimal secara UI/UX maupun fungsional.",
      ],
    },
    architecture: {
      nodes: [
        {
          id: "cua-mcp",
          x: 30,
          y: 86,
          layer: "DESKTOP",
          title: {
            en: "Windows CUA MCP",
            ja: "Windows CUA MCP",
            id: "Desktop CUA MCP",
          },
          subtitle: {
            en: "UI-tree inspection & control",
            ja: "UIツリー解析・ウィンドウ制御",
            id: "Inspeksi UI tree Windows",
          },
          mechanism: {
            en: "Exposes desktop observation and window tools over Model Context Protocol so local agents interact via accessibility trees instead of fragile screen coordinates.",
            ja: "MCP経由でアクセシビリティUIツリーを参照し、座標決め打ちに頼らない安全なデスクトップ操作を実現します。",
            id: "Menghubungkan agen lokal ke desktop lewat Model Context Protocol dengan membaca UI tree ketimbang mengandalkan klik koordinat buta.",
          },
          tradeoff: {
            en: "Runs 100% locally on Windows without invasive system hooks or DLL injection.",
            ja: "DLLインジェクション等を一切使わず、ローカル環境内で安全に動作する設計にしています。",
            id: "Berjalan 100% lokal di Windows tanpa menyentuh atau mematikan keamanan bawaan sistem.",
          },
        },
        {
          id: "vrm-3d",
          x: 220,
          y: 26,
          layer: "3D AVATAR",
          title: {
            en: "Arisu 3D (VRM 1.0)",
            ja: "Arisu 3D（VRM 1.0）",
            id: "Arisu 3D (VRM 1.0)",
          },
          subtitle: {
            en: "@pixiv/three-vrm local viewer",
            ja: "省VRAMローカル3D表示",
            id: "Viewer Three.js hemat GPU",
          },
          mechanism: {
            en: "Loads a native VRoid VRM 1.0 model with spring-bone physics and facial morphs in a standalone lightweight web viewer.",
            ja: "スプリングボーンと表情モーフを備えたVRM 1.0モデルを軽量なWebビューアで描画します。",
            id: "Memuat model VRM 1.0 lengkap dengan gerak rambut dan ekspresi wajah dalam viewer web mandiri yang ringan.",
          },
          tradeoff: {
            en: "Kept intentionally isolated from the main desktop HUD so 3D rendering never slows down everyday work.",
            ja: "日常作業の妨げにならないよう、2D HUDとは独立したワークスペースとして分離しています。",
            id: "Dipisahkan dari HUD desktop utama agar eksperimen 3D tidak mengganggu kelancaran kerja harian.",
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
            en: "Connects an Amazfit smartwatch via BLE side-service to receive spoken TTS replies and custom watchface states.",
            ja: "Amazfitスマートウォッチとスマホ側サービスをBLE連携し、音声TTS再生とカスタム文字盤を試作しています。",
            id: "Menghubungkan smartwatch Amazfit lewat side-service BLE di ponsel untuk menerima balasan suara TTS dan tampilan watchface kustom.",
          },
          tradeoff: {
            en: "Work in progress: Zepp OS flash storage limits, BLE TransferFile race conditions, and tiny-screen ergonomics are still being reworked.",
            ja: "現在も継続改善中：Zepp OSの容量制約やBLEファイル転送の競合、小画面UIの使いやすさを解消している段階です。",
            id: "Masih dalam tahap perbaikan: keterbatasan penyimpanan jam, antrean BLE TransferFile yang rentan eror, serta ergonomi UI layar kecil sedang terus dibenahi.",
          },
        },
        {
          id: "watchers",
          x: 425,
          y: 86,
          layer: "AUTOMATION",
          title: {
            en: "Edlink & Daily Digest",
            ja: "課題監視・定期通知",
            id: "Pengingat & Digest",
          },
          subtitle: {
            en: "Human-in-the-loop alerts",
            ja: "人間主導の締切リマインダー",
            id: "Notifikasi Email & Telegram",
          },
          mechanism: {
            en: "Watches university assignment deadlines and weekly work summaries, formatting concise HTML emails and alerts while keeping final actions human-controlled.",
            ja: "大学課題の締切や週次作業記録を集約し、最終判断は常に人間が行う形で通知します。",
            id: "Memantau tenggat tugas kuliah dan ringkasan kerja mingguan menjadi email HTML rapi, dengan kendali keputusan akhir tetap di tangan pengguna.",
          },
          tradeoff: {
            en: "Strictly read-only monitoring so automation assists awareness without ever submitting work autonomously.",
            ja: "読み取り専用に徹することで、意図しない自動送信や誤操作を防ぎます。",
            id: "Dibatasi baca-saja agar membantu kesadaran jadwal tanpa pernah melakukan pengiriman otomatis tanpa izin.",
          },
        },
        {
          id: "design-forge",
          x: 615,
          y: 86,
          layer: "TOOLING",
          title: {
            en: "design-forge Gate",
            ja: "design-forge 品質ツール",
            id: "Perkakas design-forge",
          },
          subtitle: {
            en: "Anti-slop & WCAG checker",
            ja: "UI品質・WCAG静的検査",
            id: "Auditor anti-slop & WCAG",
          },
          mechanism: {
            en: "Zero-dependency Python static auditor checking contrast, viewport safety, GPU motion rules, and subtle AI design tells across my projects.",
            ja: "外部依存ゼロのPythonスクリプトで、コントラスト・画面高・描画負荷・AI特有のマンネリ表現を検査します。",
            id: "Auditor statis Python tanpa dependensi eksternal untuk memeriksa kontras, keamanan viewport, gerak GPU, dan pola desain klise AI.",
          },
          tradeoff: {
            en: "Built and hardened across my own apps first before preparing it for an eventual open-source release.",
            ja: "まずは自分の実プロジェクトで徹底的に鍛え、十分に成熟してからオープンソース公開する方針です。",
            id: "Ditempa langsung di proyek pribadiku dulu hingga benar-benar matang sebelum dibuka sebagai open-source.",
          },
        },
      ],
      edges: [
        { from: "cua-mcp", to: "vrm-3d" },
        { from: "cua-mcp", to: "watch-wip", label: "BLE R&D" },
        { from: "vrm-3d", to: "watchers" },
        { from: "watch-wip", to: "watchers" },
        { from: "watchers", to: "design-forge" },
      ],
    },
  },
] as const;

export function getCaseStudyBySlug(slug: string): CaseStudy | undefined {
  return CASE_STUDIES.find((item) => item.slug === slug);
}

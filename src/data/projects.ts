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
    repoUrl: "https://github.com/caerdfasgrae/arisu-ai-kit",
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
      en: "Personal AI assistant tools across Windows desktop, 3D VRM, daily reminders, and a smartwatch prototype",
      ja: "Windowsデスクトップ・3D VRM・日常リマインダー・試作スマートウォッチを繋ぐ個人AIツール群",
      id: "Kumpulan alat asisten AI pribadi di desktop Windows, 3D VRM, pengingat harian, dan prototipe smartwatch",
    },
    summary: {
      en: "My personal assistant toolkit: local Windows desktop inspection over MCP, a lightweight 3D VRM character viewer, university assignment reminders, UI checking scripts (design-forge), and an Amazfit smartwatch prototype.",
      ja: "ローカルWindowsデスクトップ操作（MCP）、軽量3D VRMビューア、大学課題リマインダー、UIチェックツール（design-forge）、そして開発中のAmazfitスマートウォッチ版をまとめた個人ツール群です。",
      id: "Asisten pribadi rakitan sendiri: kontrol desktop Windows lokal lewat MCP, viewer karakter 3D VRM, pengingat tugas kuliah, skrip pengecek UI (design-forge), plus eksperimen smartwatch Amazfit yang masih terus dibenahi.",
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
      en: "I wanted one personal assistant setup that works across the things I actually use: my Windows PC, campus deadlines, email/Telegram digests, and eventually my watch. Building it myself showed me how tricky real hardware limits like 2 GB GPU VRAM and watch BLE queues can get.",
      ja: "Windows PC、大学の課題管理、メールやTelegram通知、そして腕時計まで、自分が毎日使う環境で動く個人アシスタントを作ってみたくて始めました。2GB VRAMやスマートウォッチのBLE制約と向き合う中で実践的な学びが多くありました。",
      id: "Berawal dari kebutuhan asisten pribadi yang tersambung ke perangkat harian: PC Windows, tenggat tugas kuliah, ringkasan email/Telegram, sampai jam tangan. Proyek ini jadi tempat belajar langsung soal batas hardware nyata seperti VRAM 2 GB dan antrean BLE di smartwatch.",
    },
    capabilities: {
      en: [
        "Arisu Desktop CUA (MCP): reads Windows UI trees to inspect and arrange native desktop apps locally.",
        "Arisu 3D (VRM 1.0): lightweight @pixiv/three-vrm viewer tuned to run on a local 2 GB VRAM GPU.",
        "Daily Watchers & Tooling: tracks university Edlink deadlines, sends email/Telegram summaries, and includes design-forge for static UI accessibility checks.",
        "Arisu Watch (Amazfit / Zepp OS, in development): experimental voice and TTS app on the wrist; still being debugged for reliable BLE audio and cleaner small-screen UX.",
      ],
      ja: [
        "Arisu Desktop CUA（MCP）：WindowsのUIツリーを読み取り、ローカルでデスクトップ操作を補助。",
        "Arisu 3D（VRM 1.0）：2GB VRAM環境でも軽快に動く@pixiv/three-vrmビューア。",
        "日常監視＆ツール：大学課題（Edlink）の締切通知、定期まとめ配信、静的UI検査スクリプトdesign-forge。",
        "Arisu Watch（Amazfit / Zepp OS・開発中）：腕時計での音声TTS応答を試作中。BLE音声再生の安定化とUI改善を継続中。",
      ],
      id: [
        "Arisu Desktop CUA (MCP): membaca UI tree Windows supaya agen lokal bisa membantu mengamati dan menata jendela aplikasi secara aman.",
        "Arisu 3D (VRM 1.0): viewer karakter 3D berbasis @pixiv/three-vrm yang disesuaikan biar tetap jalan lancar di GPU lokal 2 GB.",
        "Otomasi Harian & Perkakas: pemantau tenggat tugas kampus Edlink, ringkasan email/Telegram, serta skrip pengecek aksesibilitas UI design-forge.",
        "Arisu Watch (Amazfit / Zepp OS, masih dikerjakan): eksperimen asisten suara TTS di jam tangan; saat ini masih banyak diperbaiki soal kestabilan BLE dan tampilan layar kecil.",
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
            en: "Exposes desktop observation and window tools over Model Context Protocol using accessibility trees instead of fragile screen coordinates.",
            ja: "MCP経由でアクセシビリティUIツリーを参照し、座標決め打ちに頼らずにデスクトップを操作します。",
            id: "Menghubungkan agen lokal ke desktop lewat Model Context Protocol dengan membaca UI tree, jadi tidak sekadar menebak koordinat piksel.",
          },
          tradeoff: {
            en: "Runs locally on Windows without invasive system hooks or DLL injection.",
            ja: "DLLインジェクション等を使わず、ローカル環境内で安全に動かしています。",
            id: "Berjalan 100% lokal di Windows tanpa mengubah atau mematikan pengaman sistem bawaan.",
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
            en: "Loads a VRoid VRM 1.0 model with spring-bone physics and facial expressions in a standalone lightweight web viewer.",
            ja: "スプリングボーンと表情モーフを備えたVRM 1.0モデルを軽量なWebビューアで表示します。",
            id: "Memuat model VRM 1.0 lengkap dengan gerak rambut dan ekspresi wajah di viewer web terpisah yang ringan.",
          },
          tradeoff: {
            en: "Kept separate from the main desktop HUD so 3D rendering never slows down everyday work.",
            ja: "普段の作業を重くしないよう、2D HUDとは別枠に分けています。",
            id: "Sengaja dipisahkan dari HUD utama supaya eksperimen 3D tidak bikin kerja harian jadi berat.",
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
            en: "Checks university assignment deadlines and weekly notes, sending short HTML email summaries while leaving all submissions to me.",
            ja: "大学課題の締切や週次メモをまとめてHTMLメールで通知し、最終操作は必ず自分で行う仕組みにしています。",
            id: "Mengecek tenggat tugas kuliah dan catatan mingguan lalu mengirim ringkasannya ke email/Telegram, sementara keputusan akhir tetap dipegang pengguna.",
          },
          tradeoff: {
            en: "Read-only by design so automation reminds me without ever submitting anything on its own.",
            ja: "読み取り専用に限定することで、意図しない自動提出を防いでいます。",
            id: "Sengaja dibatasi baca-saja supaya membantu ingat jadwal tanpa pernah mengirim tugas otomatis.",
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
            id: "Pengecek kontras & UI",
          },
          mechanism: {
            en: "Zero-dependency Python script checking contrast, viewport safety, GPU animation rules, and common AI UI clichés across my repos.",
            ja: "外部依存ゼロのPythonスクリプトで、コントラスト・画面高・描画負荷・AI特有のマンネリUIを検査します。",
            id: "Skrip Python tanpa dependensi tambahan untuk memeriksa kontras warna, keamanan viewport, beban animasi GPU, dan pola UI klise AI.",
          },
          tradeoff: {
            en: "Testing it on my own apps first before cleaning it up for a public open-source release.",
            ja: "まずは自分の実プロジェクトで試してから、公開向けに整える方針です。",
            id: "Diuji pakai dulu di proyek-proyek pribadi sebelum dirapikan untuk rilis open-source.",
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

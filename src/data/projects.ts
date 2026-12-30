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
    hasWipNotice: false,
    title: {
      en: "Arisu Automation",
      ja: "Arisu Automation",
      id: "Arisu Automation",
    },
    tagline: {
      en: "Two open-source local desktop tools: Windows MCP control & YAML workflow runner",
      ja: "公開中のローカル自動化ツール2本：Windows MCP制御とYAMLワークフロー基盤",
      id: "Dua tools otomasi desktop open-source: kontrol Windows MCP & runner alur YAML",
    },
    summary: {
      en: "Two standalone public open-source repos I maintain for everyday work: arisu-computer-use (Windows UIA + Chrome CDP + Arisu Lens v3 web/YouTube reader) and arisu-flow (local YAML + MCP workflow runner with Web Studio UI).",
      ja: "日常作業向けに公開している2つの独立OSSリポジトリです。Windows UIA・Chrome CDP・課金ゼロ抽出のarisu-computer-useと、ローカルYAML+MCP自動化・Web Studio UIのarisu-flowで構成されています。",
      id: "Dua repo open-source terpisah yang saya pakai setiap hari: arisu-computer-use (kontrol Windows UIA + Chrome CDP + pembaca web/YouTube Arisu Lens v3) dan arisu-flow (runner workflow YAML + MCP lokal lengkap dengan Web Studio UI).",
    },
    stack: [
      "Python",
      "FastMCP",
      "Win32 UIA",
      "Chrome CDP",
      "YAML + Web Studio",
      "Telegram / Email",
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
      en: "I wanted focused desktop tools for repetitive browser and Windows tasks without paying API credits every time I read a doc or run a check. Releasing arisu-computer-use and arisu-flow separately keeps each repo clear and easy to adopt; my separate Amazfit smartwatch companion experiment (Arisu Watch) is showcased independently under More Builds and the 3D Desk.",
      ja: "普段使うPC作業や情報収集を、クラウドAPI課金に頼らずローカル中心で回すために作りました。arisu-computer-useとarisu-flowを役割ごとに分けて公開しており、別実験のスマートウォッチ試作（Arisu Watch）は下部の制作一覧と3Dデスクで個別に紹介しています。",
      id: "Berawal dari kebutuhan tools otomasi desktop yang ringan tanpa boros kredit API tiap baca dokumen atau cek tugas rutin. Memisahkan arisu-computer-use dan arisu-flow membuat batas fungsi tiap repo jauh lebih jelas; sementara eksperimen pendamping smartwatch Amazfit (Arisu Watch) ditampilkan terpisah di bagian karya lainnya dan Meja 3D.",
    },
    capabilities: {
      en: [
        "arisu-computer-use (Open-Source MCP): Windows accessibility-tree control, isolated Chrome CDP fast lane, and Arisu Lens v3 local web/YouTube/GitHub reader.",
        "arisu-flow (Open-Source v0.2): Declarative .flow.yaml runner with mcp.call support, optional BYOK LLM steps, instant Telegram/HTML email alerts, and a local Web Studio UI.",
        "Safety-first human takeover: automatically pauses when the physical mouse or keyboard moves, with instant double-Esc abort (<150ms).",
        "Modular boundaries: both desktop tools run independently over standard stdio MCP without depending on any smartwatch or 3D viewer.",
      ],
      ja: [
        "arisu-computer-use（OSS MCP）：Windows UIツリー操作、分離Chrome CDP制御、課金ゼロのArisu Lens v3抽出。",
        "arisu-flow（OSS v0.2）：mcp.call対応のローカル.flow.yamlランナー、任意のBYOK LLMステップ、Telegram・HTMLメール通知、Web Studio UI。",
        "安全停止ガード：実マウスやキーボード操作を検知すると自動一時停止し、Escキー2回で即停止（<150ms）。",
        "明確なモジュール分離：スマートウォッチや3Dビューアに依存せず、stdio MCP経由で単体利用できます。",
      ],
      id: [
        "arisu-computer-use (Open-Source MCP): kontrol UI-tree Windows, fast-lane Chrome CDP terisolasi, dan Arisu Lens v3 untuk baca web/YouTube/GitHub lokal.",
        "arisu-flow (Open-Source v0.2): runner .flow.yaml deklaratif dengan dukungan mcp.call, langkah LLM BYOK opsional, notifikasi Telegram/email HTML, dan Web Studio UI lokal.",
        "Pengaman ambil alih manusia: otomatis jeda saat mouse atau keyboard fisik disentuh, plus tombol darurat Esc dua kali (<150ms).",
        "Batas modul jelas: kedua tools desktop berjalan mandiri lewat stdio MCP tanpa bergantung pada smartwatch atau viewer 3D.",
      ],
    },
    architecture: {
      nodes: [
        {
          id: "cua-mcp",
          x: 30,
          y: 34,
          layer: "OSS · MCP",
          title: {
            en: "arisu-computer-use",
            ja: "arisu-computer-use",
            id: "arisu-computer-use",
          },
          subtitle: {
            en: "Win32 UIA & Chrome CDP",
            ja: "Win32 UIA・Chrome CDP",
            id: "Win32 UIA & Chrome CDP",
          },
          mechanism: {
            en: "Controls Windows accessibility trees and isolated Chrome CDP sessions over FastMCP without invasive kernel hooks.",
            ja: "FastMCP経由でWindows UIツリーと分離Chrome CDPセッションを制御し、安全にデスクトップ操作を自動化します。",
            id: "Mengendalikan aplikasi Windows lewat UI tree dan sesi Chrome CDP terisolasi melalui FastMCP.",
          },
          tradeoff: {
            en: "Deterministic element targeting keeps token use low and avoids relying on slow screenshot loops.",
            ja: "要素ベースの操作によりトークン消費を抑え、低速なスクリーンショット連続処理を避けています。",
            id: "Penargetan elemen terstruktur menghemat kredit token dibanding loop screenshot berulang.",
          },
        },
        {
          id: "lens-v3",
          x: 30,
          y: 138,
          layer: "READER",
          title: {
            en: "Arisu Lens v3",
            ja: "Arisu Lens v3",
            id: "Arisu Lens v3",
          },
          subtitle: {
            en: "Zero-credit web/YT reader",
            ja: "課金ゼロWeb/YT抽出",
            id: "Pembaca web/YT gratis",
          },
          mechanism: {
            en: "Extracts clean markdown from public web pages, GitHub repositories, PDFs, and YouTube transcripts locally.",
            ja: "公開Webページ・GitHub・PDF・YouTube字幕をローカルでクリーンなMarkdownに抽出します。",
            id: "Mengekstrak teks Markdown bersih dari web publik, repo GitHub, PDF, dan transkrip YouTube secara lokal.",
          },
          tradeoff: {
            en: "Saves paid API credits for actual reasoning instead of burning tokens on raw HTML noise.",
            ja: "不要なHTMLノイズに課金せず、本来の推論タスクへAPI枠を残せます。",
            id: "Menghemat kredit API agar tidak habis dipakai membaca HTML mentah.",
          },
        },
        {
          id: "safety-guard",
          x: 240,
          y: 86,
          layer: "GUARDRAIL",
          title: {
            en: "Takeover Guard",
            ja: "手動介入ガード",
            id: "Takeover Guard",
          },
          subtitle: {
            en: "Mouse pause & Esc×2 <150ms",
            ja: "操作検知停止・Esc×2",
            id: "Jeda mouse & Esc×2 <150ms",
          },
          mechanism: {
            en: "Watches physical mouse/keyboard input and immediately yields control, with double-Esc hard abort under 150ms.",
            ja: "実マウス・キーボード入力を検知して即座に制御を返し、Escキー2回で150ms未満で強制停止します。",
            id: "Memantau mouse dan keyboard fisik agar otomatis menyerahkan kendali, plus Esc dua kali di bawah 150ms.",
          },
          tradeoff: {
            en: "Adds light local polling overhead, worth it for safe everyday desktop automation.",
            ja: "わずかなローカル監視コストと引き換えに、日常利用の安全性を優先しています。",
            id: "Menambah sedikit pemantauan lokal ringan demi keamanan otomasi sehari-hari.",
          },
        },
        {
          id: "arisu-flow",
          x: 440,
          y: 86,
          layer: "OSS · WORKFLOW",
          title: {
            en: "arisu-flow v0.2",
            ja: "arisu-flow v0.2",
            id: "arisu-flow v0.2",
          },
          subtitle: {
            en: "YAML + mcp.call + Web Studio",
            ja: "YAML・mcp.call・Studio",
            id: "YAML + mcp.call + Studio",
          },
          mechanism: {
            en: "Runs declarative .flow.yaml pipelines over stdio MCP servers with optional BYOK LLM steps and a local Web Studio UI.",
            ja: "宣言的な.flow.yamlからstdio MCPサーバを連結し、任意のBYOK LLM処理とWeb Studio UIを提供します。",
            id: "Menjalankan pipeline .flow.yaml deklaratif lintas server MCP stdio, opsi LLM BYOK, dan Web Studio UI lokal.",
          },
          tradeoff: {
            en: "Zero cloud spend by default; external model calls run only when you configure your own API key.",
            ja: "標準では課金ゼロでローカル実行し、外部LLM呼び出しは自分のAPIキー設定時のみ有効になります。",
            id: "Default tanpa biaya cloud; panggilan model eksternal hanya aktif bila memakai API key sendiri.",
          },
        },
        {
          id: "dispatch",
          x: 620,
          y: 86,
          layer: "OUTPUT",
          title: {
            en: "Alerts & Output",
            ja: "通知・出力",
            id: "Notifikasi & Output",
          },
          subtitle: {
            en: "Telegram, HTML Email & CLI",
            ja: "Telegram・HTMLメール",
            id: "Telegram, Email HTML & CLI",
          },
          mechanism: {
            en: "Delivers structured run results, Telegram alerts, HTML digests, and audit logs without leaving the machine.",
            ja: "実行結果・Telegram通知・HTMLサマリー・ログをローカル中心で配信します。",
            id: "Mengirim hasil eksekusi, notifikasi Telegram, ringkasan HTML, dan log secara rapi.",
          },
          tradeoff: {
            en: "Separating orchestration from desktop tools makes each output easy to test and reuse.",
            ja: "制御と通知を疎結合にしたため、各出力のテストや再利用がしやすい構成です。",
            id: "Memisahkan orkestrasi dan output memudahkan pengujian serta pemakaian ulang di skrip lain.",
          },
        },
      ],
      edges: [
        { from: "cua-mcp", to: "safety-guard", label: "UIA / CDP" },
        { from: "lens-v3", to: "safety-guard", label: "Markdown" },
        { from: "safety-guard", to: "arisu-flow", label: "stdio MCP" },
        { from: "arisu-flow", to: "dispatch", label: "YAML steps" },
      ],
    },
  },
] as const;

export function getCaseStudyBySlug(slug: string): CaseStudy | undefined {
  return CASE_STUDIES.find((item) => item.slug === slug);
}

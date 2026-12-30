import type { Locale } from "@/i18n";

export type ProjectFlowchartId =
  | "celengankita"
  | "arisu-ai"
  | "arisu-watch"
  | "pedas-2026"
  | "changhong-ar"
  | "springboot-api"
  | "gdrive-switch";

export interface FlowchartNode {
  id: string;
  /** Column index (0..3) for clean left-to-right flow layout */
  col: number;
  /** Row index (0 = top, 1 = middle/center, 2 = bottom) */
  row: number;
  layer: string;
  title: Record<Locale, string>;
  subtitle: Record<Locale, string>;
  detail: Record<Locale, string>;
  tone?: "matcha" | "amber" | "slate";
}

export interface FlowchartEdge {
  from: string;
  to: string;
  label?: Record<Locale, string>;
  dashed?: boolean;
}

export interface ProjectFlowchart {
  id: ProjectFlowchartId;
  shortLabel: string;
  badge: Record<Locale, string>;
  title: Record<Locale, string>;
  summary: Record<Locale, string>;
  nodes: readonly FlowchartNode[];
  edges: readonly FlowchartEdge[];
  caseStudyHref?: (locale: Locale) => string;
  repoUrl?: string;
  accent: string;
}

export const PROJECT_FLOWCHARTS: readonly ProjectFlowchart[] = [
  {
    id: "celengankita",
    shortLabel: "CelenganKita",
    badge: { en: "Full-Stack PWA · OCR", id: "PWA Full-Stack · OCR", ja: "フルスタックPWA・OCR" },
    title: { en: "CelenganKita", id: "CelenganKita", ja: "CelenganKita" },
    summary: {
      en: "Receipt capture goes through Gemini Vision first with an offline Tesseract fallback before saving to couple-scoped Supabase tables.",
      id: "Foto struk dibaca lewat Gemini Vision dulu, dan otomatis pindah ke Tesseract lokal kalau sinyal lemah sebelum disimpan ke Supabase RLS.",
      ja: "レシート画像をGemini Visionで解析し、不安定時は端末内Tesseractへ自動切替した上でRLS分離DBに保存します。",
    },
    accent: "#7fa67e",
    caseStudyHref: (locale) => `/${locale}/work/celengankita`,
    nodes: [
      {
        id: "capture",
        col: 0,
        row: 1,
        layer: "INPUT",
        tone: "matcha",
        title: { en: "PWA & Android", id: "PWA & Android", ja: "PWA・Android" },
        subtitle: { en: "Quick log / photo", id: "Catat / foto struk", ja: "記録・レシート撮影" },
        detail: {
          en: "Compresses receipt images on-device via HTML Canvas and supports quick manual expense logging on Web PWA and Capacitor APK.",
          id: "Kompres foto struk langsung di HP lewat HTML Canvas, plus input pengeluaran cepat di Web PWA dan APK Android.",
          ja: "端末側Canvasでレシート画像を圧縮し、Web PWAとCapacitor APKで素早く支出を記録できます。",
        },
      },
      {
        id: "vision",
        col: 1,
        row: 0,
        layer: "VISION",
        tone: "matcha",
        title: { en: "Gemini Vision", id: "Gemini Vision", ja: "Gemini Vision" },
        subtitle: { en: "Primary OCR route", id: "Rute OCR utama", ja: "メイン解析" },
        detail: {
          en: "Extracts merchant name, date, and total IDR with a structured JSON schema and strict deadline so users never get stuck waiting.",
          id: "Membaca nama toko, tanggal, dan total rupiah lewat skema JSON terstruktur dengan batas waktu ketat agar tidak nyangkut loading.",
          ja: "構造化JSONスキーマで店名・日付・金額を抽出し、応答時間上限で長時間待機を防ぎます。",
        },
      },
      {
        id: "tesseract",
        col: 1,
        row: 2,
        layer: "LOCAL",
        tone: "amber",
        title: { en: "Tesseract.js", id: "Tesseract Lokal", ja: "Tesseractローカル" },
        subtitle: { en: "Offline fallback", id: "Cadangan offline", ja: "オフライン予備" },
        detail: {
          en: "Lazy-loaded WebAssembly OCR inside the browser when Gemini Vision times out, is skipped, or the phone is offline.",
          id: "Dimuat saat perlu di browser lewat WebAssembly kalau Gemini Vision timeout, dilewati manual, atau HP sedang offline.",
          ja: "Gemini Visionのタイムアウト・スキップ・オフライン時にブラウザ内WebAssemblyで文字認識を引き継ぎます。",
        },
      },
      {
        id: "supabase",
        col: 2,
        row: 1,
        layer: "DATA",
        tone: "matcha",
        title: { en: "Supabase RLS", id: "Supabase RLS", ja: "Supabase RLS" },
        subtitle: { en: "Shared couple DB", id: "DB ruang bersama", ja: "共有DB分離" },
        detail: {
          en: "PostgreSQL Row-Level Security isolates each couple's ledger, shared goals, installments, and monthly budgets.",
          id: "Aturan PostgreSQL Row-Level Security memisahkan transaksi, target celengan, cicilan, dan anggaran tiap pasangan.",
          ja: "PostgreSQLのRLSでカップルごとの収支・貯金目標・分割払い・予算を安全に分離します。",
        },
      },
      {
        id: "ci-apk",
        col: 3,
        row: 1,
        layer: "OUTPUT",
        tone: "slate",
        title: { en: "Ledger & APK CI", id: "Laporan & APK CI", ja: "帳簿・APK配信" },
        subtitle: { en: "A4 PDF & Telegram", id: "PDF A4 & Telegram", ja: "A4出力・Telegram" },
        detail: {
          en: "Exports A4 monthly summaries/CSV and ships automatic GitHub Actions Android APK builds directly to Telegram.",
          id: "Bisa ekspor laporan bulanan A4/CSV, dan APK Android hasil build GitHub Actions langsung dikirim ke Telegram.",
          ja: "A4月次レポート・CSV出力と、GitHub ActionsからTelegramへのAPK自動送信に対応します。",
        },
      },
    ],
    edges: [
      { from: "capture", to: "vision", label: { en: "Primary", id: "Utama", ja: "優先" } },
      { from: "capture", to: "tesseract", label: { en: "Fallback", id: "Cadangan", ja: "予備" }, dashed: true },
      { from: "vision", to: "supabase" },
      { from: "tesseract", to: "supabase" },
      { from: "supabase", to: "ci-apk" },
    ],
  },
  {
    id: "arisu-ai",
    shortLabel: "Arisu Auto",
    badge: { en: "MCP · Agent Tooling", id: "MCP · Otomasi Agent", ja: "MCP・自動化ツール" },
    title: { en: "Arisu Automation", id: "Arisu Automation", ja: "Arisu Automation" },
    summary: {
      en: "A host agent drives Windows UIA, Chrome CDP, and zero-credit web extraction through MCP, orchestrated by arisu-flow YAML workflows.",
      id: "Agen utama menggerakkan Windows UIA, Chrome CDP, dan Arisu Lens lewat MCP, lalu dirangkai lewat workflow YAML arisu-flow.",
      ja: "ホストエージェントからMCP経由でWindows操作・Chrome CDP・Web抽出を呼び出し、arisu-flowで自動化します。",
    },
    accent: "#ffb86b",
    caseStudyHref: (locale) => `/${locale}/work/arisu-ai`,
    repoUrl: "https://github.com/caerdfasgrae/arisu-computer-use",
    nodes: [
      {
        id: "agent",
        col: 0,
        row: 1,
        layer: "HOST",
        tone: "slate",
        title: { en: "Host AI Agent", id: "Agen AI Utama", ja: "ホストAI" },
        subtitle: { en: "MCP stdio client", id: "Klien MCP stdio", ja: "MCPクライアント" },
        detail: {
          en: "Any MCP-compatible desktop coding client sends structured tool calls locally with human takeover guardrails.",
          id: "Klien AI yang mendukung MCP mengirim perintah terstruktur secara lokal lengkap dengan pagar pengaman.",
          ja: "MCP対応クライアントから構造化ツール呼び出しをローカル送信し、手動介入で即停止できます。",
        },
      },
      {
        id: "cua",
        col: 1,
        row: 0,
        layer: "MCP",
        tone: "matcha",
        title: { en: "computer-use", id: "computer-use", ja: "computer-use" },
        subtitle: { en: "Win32 UIA & CDP", id: "Win32 UIA & CDP", ja: "UIA・Chrome CDP" },
        detail: {
          en: "Automates Windows accessibility trees and isolated Chrome CDP sessions without invasive kernel hooks.",
          id: "Mengendalikan aplikasi Windows lewat UI tree dan Chrome CDP terisolasi tanpa mengubah sistem inti.",
          ja: "Windows UIツリーと分離Chrome CDPを制御し、安全にデスクトップ操作を自動化します。",
        },
      },
      {
        id: "lens",
        col: 1,
        row: 2,
        layer: "EXTRACT",
        tone: "matcha",
        title: { en: "Arisu Lens v3", id: "Arisu Lens v3", ja: "Arisu Lens v3" },
        subtitle: { en: "Zero-credit reader", id: "Baca web gratis", ja: "課金ゼロ抽出" },
        detail: {
          en: "Extracts clean markdown from web pages, YouTube transcripts, and GitHub repos locally without burning API credits.",
          id: "Membaca isi halaman web, transkrip YouTube, dan repo GitHub lokal tanpa boros kredit API.",
          ja: "Web記事・YouTube字幕・GitHubをAPI課金なしでクリーンに抽出します。",
        },
      },
      {
        id: "flow",
        col: 2,
        row: 1,
        layer: "DAG",
        tone: "amber",
        title: { en: "arisu-flow", id: "arisu-flow", ja: "arisu-flow" },
        subtitle: { en: "YAML + Web Studio", id: "YAML + Web Studio", ja: "YAMLワークフロー" },
        detail: {
          en: "Runs multi-step .flow.yaml pipelines with universal mcp.call bridging, optional BYOK LLM steps, and a local Web Studio UI.",
          id: "Menjalankan alur .flow.yaml bertahap lewat mcp.call, langkah LLM BYOK opsional, dan Web Studio lokal.",
          ja: "宣言的.flow.yamlでMCP呼び出しを連結し、ローカルWeb Studioで可視化・実行します。",
        },
      },
      {
        id: "outputs",
        col: 3,
        row: 1,
        layer: "OUTPUT",
        tone: "matcha",
        title: { en: "Actions & Alerts", id: "Aksi & Notifikasi", ja: "通知・連携" },
        subtitle: { en: "Desktop / Telegram", id: "Desktop / Telegram", ja: "PC・Telegram" },
        detail: {
          en: "Delivers safe desktop actions, Telegram alerts, HTML digests, and campus deadline reminders.",
          id: "Mengirim hasil ke aksi desktop aman, notifikasi Telegram, ringkasan HTML, dan pengingat jadwal kuliah.",
          ja: "安全なPC操作やTelegram通知、HTMLサマリー、課題リマインダーへ配信します。",
        },
      },
    ],
    edges: [
      { from: "agent", to: "cua", label: { en: "stdio", id: "stdio", ja: "stdio" } },
      { from: "agent", to: "lens", label: { en: "read", id: "baca", ja: "抽出" } },
      { from: "cua", to: "flow" },
      { from: "lens", to: "flow" },
      { from: "flow", to: "outputs" },
    ],
  },
  {
    id: "arisu-watch",
    shortLabel: "Arisu Watch",
    badge: { en: "Zepp OS · BLE (WIP)", id: "Zepp OS · BLE (WIP)", ja: "Zepp OS・BLE (試作)" },
    title: { en: "Arisu Watch (Amazfit Bip Max)", id: "Arisu Watch (Amazfit Bip Max)", ja: "Arisu Watch (Amazfit Bip Max)" },
    summary: {
      en: "Custom watchface and experimental voice bridge connecting an Amazfit Bip Max over BLE to Gemini TTS replies (mic pipeline still WIP).",
      id: "Watchface buatan sendiri dan eksperimen asisten suara BLE dari Amazfit Bip Max ke Gemini TTS (jalur mic masih dikerjakan).",
      ja: "カスタム文字盤とAmazfit Bip MaxのBLE音声ブリッジ試作（マイク転送パイプラインは継続改修中）。",
    },
    accent: "#6ea8fe",
    repoUrl: "https://github.com/caerdfasgrae/arisu-computer-use",
    nodes: [
      {
        id: "watch-ui",
        col: 0,
        row: 1,
        layer: "WATCH",
        tone: "matcha",
        title: { en: "Bip Max UI", id: "Layar Bip Max", ja: "Bip Max画面" },
        subtitle: { en: "Awake / Sleepy face", id: "Mode Awake / Sleepy", ja: "Awake / Sleepy" },
        detail: {
          en: "Custom Zepp OS watchface displaying live time, date, steps, heart rate, battery, and quick Arisu voice controls.",
          id: "Watchface Zepp OS dengan jam live, tanggal, langkah, detak jantung, baterai, dan tombol cepat Arisu.",
          ja: "現地時刻・日付・歩数・心拍・電池とArisu音声操作ボタンを備えたZepp OS文字盤です。",
        },
      },
      {
        id: "ble",
        col: 1,
        row: 1,
        layer: "BRIDGE",
        tone: "amber",
        title: { en: "BLE Side Service", id: "Side Service BLE", ja: "BLE中継サービス" },
        subtitle: { en: "TransferFile queue", id: "Antrean TransferFile", ja: "BLE転送制御" },
        detail: {
          en: "Transfers payloads between watch and phone over Bluetooth LE. Currently stabilizing race conditions and small storage limits.",
          id: "Menghubungkan jam dan HP lewat Bluetooth LE. Saat ini masih dirapikan agar antrean file stabil di memori jam yang terbatas.",
          ja: "腕時計とスマホ間をBLEで中継。容量制約と転送競合の安定化を継続中です。",
        },
      },
      {
        id: "tts-server",
        col: 2,
        row: 0,
        layer: "VOICE",
        tone: "matcha",
        title: { en: "Gemini TTS", id: "Gemini TTS", ja: "Gemini TTS" },
        subtitle: { en: "Achernar 24kHz", id: "Achernar 24kHz", ja: "Achernar音声" },
        detail: {
          en: "Synthesizes warm Indonesian replies with Gemini Direct TTS (Achernar voice) encoded to compact mono MP3 via ffmpeg.",
          id: "Membuat balasan suara Bahasa Indonesia memakai Gemini Direct TTS (Achernar) lalu dikompres ke MP3 mono ringan.",
          ja: "Gemini Direct TTS（Achernar）で応答音声を生成し、ffmpegで軽量MP3へ変換します。",
        },
      },
      {
        id: "opus-mic",
        col: 2,
        row: 2,
        layer: "WIP",
        tone: "amber",
        title: { en: "Raw Opus Mic", id: "Uji Mic Opus", ja: "マイク検証" },
        subtitle: { en: "Early R&D (WIP)", id: "Riset awal (WIP)", ja: "開発中 (WIP)" },
        detail: {
          en: "Testing push-to-talk audio recording on the wrist before routing speech transcripts back into local Arisu workflows.",
          id: "Eksperimen rekam suara push-to-talk langsung dari jam sebelum dihubungkan kembali ke alur Arisu lokal.",
          ja: "手首でのPTT音声録音を検証中で、今後ローカルArisuワークフローへ連携予定です。",
        },
      },
      {
        id: "speaker",
        col: 3,
        row: 1,
        layer: "OUTPUT",
        tone: "slate",
        title: { en: "Wrist Audio", id: "Audio di Jam", ja: "音声再生" },
        subtitle: { en: "Playback & status", id: "Balasan & status", ja: "再生・通知" },
        detail: {
          en: "Plays short Arisu voice responses and updates companion status feedback directly on the watch screen.",
          id: "Memutar balasan suara singkat dari Arisu dan menampilkan status koneksi langsung di layar jam.",
          ja: "短いArisu音声の再生と接続状態の表示を腕時計上で完結させます。",
        },
      },
    ],
    edges: [
      { from: "watch-ui", to: "ble", label: { en: "BLE", id: "BLE", ja: "BLE" } },
      { from: "ble", to: "tts-server", label: { en: "TTS", id: "TTS", ja: "TTS" } },
      { from: "ble", to: "opus-mic", label: { en: "WIP", id: "WIP", ja: "試作" }, dashed: true },
      { from: "tts-server", to: "speaker" },
      { from: "opus-mic", to: "speaker", dashed: true },
    ],
  },
  {
    id: "pedas-2026",
    shortLabel: "PeDaS 2026",
    badge: { en: "#1 National · Data", id: "Juara 1 Nasional · Data", ja: "全国1位・データ分析" },
    title: { en: "PeDaS 2026 (#1 National)", id: "PeDaS 2026 (Juara 1 Nasional)", ja: "PeDaS 2026 (全国1位)" },
    summary: {
      en: "End-to-end competitive data pipeline built for APTIKOMFEST × PANDI PeDaS 2026, from raw ingestion to validated ensemble submission.",
      id: "Alur data kompetisi untuk APTIKOMFEST × PANDI PeDaS 2026, mulai dari olah data mentah sampai validasi ensemble dan submission Juara 1.",
      ja: "APTIKOMFEST × PANDI PeDaS 2026 向けに構築したデータ前処理・検証・アンサンブル提出パイプライン。",
    },
    accent: "#e8b468",
    repoUrl: "https://github.com/caerdfasgrae/PEDAS-2026",
    nodes: [
      {
        id: "ingest",
        col: 0,
        row: 1,
        layer: "DATA",
        tone: "slate",
        title: { en: "Raw Ingestion", id: "Data Mentah", ja: "データ読込" },
        subtitle: { en: "Clean & audit", id: "Bersihkan & cek", ja: "監査・整形" },
        detail: {
          en: "Loads competition datasets, checks missingness, leakage risks, and class/distribution imbalances before modeling.",
          id: "Memuat dataset kompetisi lalu memeriksa nilai kosong, potensi kebocoran data, dan sebaran kelas sejak awal.",
          ja: "データ欠損・リーク可能性・分布の偏りをモデル構築前に確認します。",
        },
      },
      {
        id: "features",
        col: 1,
        row: 1,
        layer: "FEATURES",
        tone: "matcha",
        title: { en: "Features & CV", id: "Fitur & Validasi", ja: "特徴量・CV" },
        subtitle: { en: "TF-IDF · Fold-isolated", id: "TF-IDF · Tanpa bocor", ja: "TF-IDF・リーク防止" },
        detail: {
          en: "Builds TF-IDF character patterns and domain features separately inside each validation fold so training data never leaks.",
          id: "Menghitung pola huruf TF-IDF dan fitur domain secara terpisah di tiap fold validasi agar data latih tidak bocor.",
          ja: "TF-IDF文字パターンとドメイン特徴量を各fold内で分けて計算し、学習データのリークを防ぎます。",
        },
      },
      {
        id: "ensemble",
        col: 2,
        row: 1,
        layer: "MODEL",
        tone: "amber",
        title: { en: "Combined Model", id: "Model Gabungan", ja: "統合モデル" },
        subtitle: { en: "LinearSVC + LightGBM", id: "LinearSVC + LightGBM", ja: "LinearSVC + LightGBM" },
        detail: {
          en: "Combines LinearSVC and LightGBM predictions (plus CatBoost in full experiments) to catch suspicious domains more reliably.",
          id: "Menggabungkan prediksi LinearSVC dan LightGBM (plus CatBoost di eksperimen penuh) agar deteksi domain mencurigakan lebih akurat.",
          ja: "LinearSVCとLightGBMの予測を組み合わせ（全体実験ではCatBoostも比較）、不審ドメインの判定精度を高めます。",
        },
      },
      {
        id: "result",
        col: 3,
        row: 1,
        layer: "RESULT",
        tone: "matcha",
        title: { en: "#1 Submission", id: "Juara 1 Nasional", ja: "全国1位提出" },
        subtitle: { en: "APTIKOMFEST × PANDI", id: "APTIKOMFEST × PANDI", ja: "APTIKOMFEST × PANDI" },
        detail: {
          en: "Sanity-checked final predictions and reproducible notebooks earning 1st Place National at PeDaS 2026.",
          id: "Prediksi akhir dicek ulang lengkap dengan notebook yang rapi dan berhasil meraih Juara 1 Nasional PeDaS 2026.",
          ja: "最終検証済み予測と再現可能なノートブックでPeDaS 2026全国1位を獲得しました。",
        },
      },
    ],
    edges: [
      { from: "ingest", to: "features", label: { en: "Audit", id: "Cek", ja: "監査" } },
      { from: "features", to: "ensemble", label: { en: "OOF CV", id: "OOF CV", ja: "OOF CV" } },
      { from: "ensemble", to: "result", label: { en: "Verify", id: "Verif", ja: "検証" } },
    ],
  },
  {
    id: "changhong-ar",
    shortLabel: "Changhong AR",
    badge: { en: "Unity · ARCore Markerless", id: "Unity · ARCore Markerless", ja: "Unity・ARCore マーカーレス" },
    title: { en: "Changhong AR Showcase", id: "Changhong AR", ja: "Changhong AR" },
    summary: {
      en: "Markerless Android AR app built with Unity, AR Foundation, ARCore, and Blender so users and retail staff can place 3D TV, AC, and fridge units directly on real surfaces.",
      id: "Aplikasi AR markerless Android memakai Unity, AR Foundation, ARCore, dan Blender agar staf ritel dan calon pembeli bisa menempatkan model 3D TV, AC, dan kulkas langsung di ruang nyata.",
      ja: "Unity・AR Foundation・ARCore・Blenderで制作したAndroid向けマーカーレスARアプリ。実空間にTV・AC・冷蔵庫の3Dモデルを直接配置できます。",
    },
    accent: "#8ec18d",
    nodes: [
      {
        id: "camera",
        col: 0,
        row: 1,
        layer: "INPUT",
        tone: "slate",
        title: { en: "Android Camera", id: "Kamera Android", ja: "Androidカメラ" },
        subtitle: { en: "Markerless feed", id: "Tanpa marker cetak", ja: "マーカー不要" },
        detail: {
          en: "Uses the Android camera and motion sensors directly—no printed image markers needed on the sales floor.",
          id: "Memakai kamera dan sensor gerak HP Android langsung tanpa perlu mencetak marker khusus di toko.",
          ja: "印刷マーカーを使わず、Androidカメラとモーションセンサーで実空間を直接スキャンします。",
        },
      },
      {
        id: "arcore",
        col: 1,
        row: 1,
        layer: "TRACK",
        tone: "matcha",
        title: { en: "ARCore Planes", id: "Deteksi Bidang ARCore", ja: "ARCore 平面検出" },
        subtitle: { en: "Horizontal & vertical", id: "Datar & dinding", ja: "水平・垂直面対応" },
        detail: {
          en: "AR Foundation + ARCore detect flat planes and enforce surface rules: TV and AC place on horizontal or vertical surfaces, while refrigerators lock to horizontal floors/tables.",
          id: "AR Foundation + ARCore mendeteksi bidang nyata dengan aturan produk: TV dan AC bisa ditempel di bidang horizontal atau vertikal, sedangkan kulkas khusus bidang horizontal.",
          ja: "AR FoundationとARCoreで平面を検出し、TV・ACは水平/垂直面の両方、冷蔵庫は床や机の水平面のみに配置できるよう制御します。",
        },
      },
      {
        id: "overlay",
        col: 2,
        row: 1,
        layer: "3D UI",
        tone: "amber",
        title: { en: "Blender 3D Prefabs", id: "Prefab 3D Blender", ja: "Blender 3Dプレハブ" },
        subtitle: { en: "Rotate, scale & specs", id: "Putar, skala & spek", ja: "回転・拡縮・仕様" },
        detail: {
          en: "Loads custom Blender 3D TV, AC, and refrigerator prefabs with interactive rotation, scaling, and concise product spec cards.",
          id: "Menampilkan prefab 3D TV, AC, dan kulkas buatan sendiri di Blender lengkap dengan kontrol rotasi, ubah skala, dan kartu spesifikasi ringkas.",
          ja: "Blenderで制作したTV・AC・冷蔵庫の3Dプレハブを表示し、回転・サイズ変更・仕様確認を直感的に操作できます。",
        },
      },
      {
        id: "training",
        col: 3,
        row: 1,
        layer: "OUTPUT",
        tone: "matcha",
        title: { en: "Promo & Training", id: "Promosi & Pelatihan", ja: "販促・研修活用" },
        subtitle: { en: "Interactive 3D demo", id: "Demo 3D praktis", ja: "店頭デモ活用" },
        detail: {
          en: "Helps promoters and customers visualize real appliance proportions and key specs right on-site.",
          id: "Membantu promotor dan pelanggan membayangkan bentuk serta keunggulan produk langsung di lokasi tanpa brosur tebal.",
          ja: "店頭スタッフや顧客が実空間で家電のサイズ感や特徴を分かりやすく確認できます。",
        },
      },
    ],
    edges: [
      { from: "camera", to: "arcore", label: { en: "Sensors", id: "Sensor", ja: "映像" } },
      { from: "arcore", to: "overlay", label: { en: "Planes", id: "Bidang", ja: "平面" } },
      { from: "overlay", to: "training", label: { en: "Demo", id: "Demo", ja: "説明" } },
    ],
  },
  {
    id: "springboot-api",
    shortLabel: "Spring Boot",
    badge: { en: "Java · Backend Practice", id: "Java · Latihan Backend", ja: "Java・バックエンド" },
    title: { en: "Spring Boot Student API", id: "Spring Boot Student API", ja: "Spring Boot 学生管理API" },
    summary: {
      en: "Backend practice project with JWT + Google OAuth2 login, Admin/Student role checks, soft delete, CSV/Excel import-export, and 20+ tests.",
      id: "Proyek latihan backend Java dengan login JWT + Google OAuth2, cek role Admin/Mahasiswa, soft delete, impor/ekspor CSV & Excel, serta 20+ test.",
      ja: "JWT・Google OAuth2ログイン、管理者/学生権限チェック、論理削除、CSV/Excel入出力、20件以上のテストを備えたJavaバックエンドです。",
    },
    accent: "#7fa67e",
    nodes: [
      {
        id: "client",
        col: 0,
        row: 1,
        layer: "INPUT",
        tone: "slate",
        title: { en: "Web / REST Client", id: "Klien Web / REST", ja: "Web・RESTクライアント" },
        subtitle: { en: "JWT or Google login", id: "Login JWT / Google", ja: "JWT・Google認証" },
        detail: {
          en: "Sends requests carrying a JWT token after signing in with email/password or Google OAuth2.",
          id: "Mengirim permintaan dengan token JWT setelah login memakai email/password atau Google OAuth2.",
          ja: "メール/パスワードまたはGoogle OAuth2でログイン後、JWTトークン付きでリクエストを送ります。",
        },
      },
      {
        id: "security",
        col: 1,
        row: 1,
        layer: "SECURITY",
        tone: "amber",
        title: { en: "Spring Security", id: "Spring Security", ja: "Spring Security" },
        subtitle: { en: "ADMIN vs STUDENT", id: "Cek role pengguna", ja: "権限チェック" },
        detail: {
          en: "Checks the user's role before entering admin routes like deleting students or importing Excel sheets.",
          id: "Memastikan role pengguna sebelum membuka akses admin seperti hapus data atau impor file Excel.",
          ja: "削除やExcel取り込みなどの管理者用エンドポイントに入る前にロールを確認します。",
        },
      },
      {
        id: "service",
        col: 2,
        row: 1,
        layer: "LOGIC",
        tone: "matcha",
        title: { en: "Service & Soft Delete", id: "Logika & Soft Delete", ja: "業務処理・論理削除" },
        subtitle: { en: "Keep record history", id: "Riwayat tetap aman", ja: "履歴を残す設計" },
        detail: {
          en: "Validates CSV/Excel rows, records created/updated timestamps automatically, and marks deleted students inactive instead of erasing them.",
          id: "Memvalidasi baris CSV/Excel, mencatat waktu buat/ubah otomatis, dan menandai data tidak aktif tanpa menghapus baris MySQL.",
          ja: "CSV/Excelの検証や作成更新日時の自動記録を行い、削除時は行を消さずに論理削除フラグを更新します。",
        },
      },
      {
        id: "mysql",
        col: 3,
        row: 1,
        layer: "DATA & QA",
        tone: "matcha",
        title: { en: "MySQL & 20+ Tests", id: "MySQL & 20+ Test", ja: "MySQL・20+テスト" },
        subtitle: { en: "JPA + WebMvc tests", id: "JPA + WebMvc test", ja: "JPA・WebMvc確認" },
        detail: {
          en: "Saves student records cleanly in MySQL through JPA and verifies key endpoints with 20+ unit and WebMvc tests.",
          id: "Menyimpan data mahasiswa di MySQL lewat JPA dan mengecek endpoint penting dengan 20+ unit & WebMvc test.",
          ja: "JPA経由でMySQLに保存し、20件以上の単体・WebMvcテストで主要APIを確認しています。",
        },
      },
    ],
    edges: [
      { from: "client", to: "security", label: { en: "JWT", id: "JWT", ja: "JWT" } },
      { from: "security", to: "service", label: { en: "Allow", id: "Lolos", ja: "許可" } },
      { from: "service", to: "mysql", label: { en: "JPA", id: "JPA", ja: "JPA" } },
    ],
  },
  {
    id: "gdrive-switch",
    shortLabel: "Drive Switch",
    badge: { en: "Windows CLI · Utility", id: "Utilitas Windows", ja: "Windowsツール" },
    title: { en: "OneDrive → Google Drive Switch", id: "OneDrive → Google Drive Switch", ja: "OneDrive → Google Drive Switch" },
    summary: {
      en: "Small safety-first Windows utility that migrates folders out of OneDrive into Google Drive while protecting Office AutoSave.",
      id: "Skrip utilitas Windows untuk memindahkan folder dari OneDrive ke Google Drive dengan aman tanpa merusak file Office AutoSave.",
      ja: "Office自動保存を守りながらOneDriveのフォルダをGoogle Driveへ安全に移行するWindowsツールです。",
    },
    accent: "#a3bda2",
    repoUrl: "https://github.com/caerdfasgrae/gdrive-onedrive-switch",
    nodes: [
      {
        id: "scan",
        col: 0,
        row: 1,
        layer: "SCAN",
        tone: "slate",
        title: { en: "Folder Scan", id: "Pindai Folder", ja: "フォルダ走査" },
        subtitle: { en: "Detect active paths", id: "Cek path aktif", ja: "パス検出" },
        detail: {
          en: "Maps Windows Desktop/Documents redirection paths and flags files currently synced only in OneDrive cloud.",
          id: "Memetakan folder Desktop/Documents Windows dan menandai file yang masih tersimpan di cloud OneDrive saja.",
          ja: "WindowsのDesktop/Documents参照先を確認し、クラウド専用ファイルを検出します。",
        },
      },
      {
        id: "guard",
        col: 1,
        row: 1,
        layer: "SAFETY",
        tone: "amber",
        title: { en: "AutoSave Guard", id: "Cek AutoSave", ja: "自動保存保護" },
        subtitle: { en: "Protect Office files", id: "Amankan file Office", ja: "Office保護" },
        detail: {
          en: "Warns before touching active Office documents so AutoSave links do not break or lose recent edits.",
          id: "Memberi peringatan sebelum memindahkan dokumen Office aktif agar tautan AutoSave tidak putus.",
          ja: "編集中のOffice文書を事前通知し、自動保存リンク切れや変更消失を防ぎます。",
        },
      },
      {
        id: "copy",
        col: 2,
        row: 1,
        layer: "SYNC",
        tone: "matcha",
        title: { en: "Verify & Copy", id: "Salin & Verifikasi", ja: "コピー検証" },
        subtitle: { en: "Integrity check", id: "Cek jumlah & ukuran", ja: "整合性チェック" },
        detail: {
          en: "Copies data into the Google Drive target and verifies counts/sizes before suggesting cleanup.",
          id: "Menyalin file ke folder Google Drive tujuan lalu memastikan jumlah dan ukurannya cocok sebelum dirapikan.",
          ja: "Google Drive側へコピー後、ファイル数とサイズを照合してから整理を案内します。",
        },
      },
      {
        id: "clean",
        col: 3,
        row: 1,
        layer: "OUTPUT",
        tone: "matcha",
        title: { en: "Clean Drive", id: "Drive Siap Pakai", ja: "移行完了" },
        subtitle: { en: "Zero lost files", id: "Aman tanpa hilang", ja: "消失ゼロ" },
        detail: {
          en: "Leaves Windows cleanly synced to Google Drive with a clear audit summary log.",
          id: "Windows kembali tersinkron rapi ke Google Drive lengkap dengan ringkasan log perpindahan.",
          ja: "明確な確認ログを残し、Google Driveへすっきりと同期を切り替えられます。",
        },
      },
    ],
    edges: [
      { from: "scan", to: "guard", label: { en: "Check", id: "Cek", ja: "確認" } },
      { from: "guard", to: "copy", label: { en: "Safe", id: "Aman", ja: "安全" } },
      { from: "copy", to: "clean", label: { en: "Match", id: "Cocok", ja: "一致" } },
    ],
  },
];

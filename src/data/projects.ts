import type { CaseStudy } from "./projects.types";

export const CASE_STUDIES: readonly CaseStudy[] = [
  {
    slug: "celengankita",
    indexNumber: "01",
    category: "fullstack",
    year: "2026",
    repoEvidenceKey: "celengankita",
    repoUrl: "https://github.com/caerdfasgrae/CelenganKita",
    title: {
      en: "CelenganKita",
      ja: "CelenganKita（共有家計PWA・Androidアプリ）",
      id: "CelenganKita",
    },
    tagline: {
      en: "Dual-Platform Shared Finance PWA & Android Capacitor APK",
      ja: "カップル向け共有家計管理PWA・Capacitor Androidアプリ",
      id: "Aplikasi Keuangan Berdua PWA & APK Android Capacitor",
    },
    summary: {
      en: "Production-hardened personal and shared finance app combining client-side receipt compression, Gemini Vision Lite OCR with automatic Tesseract fallback, PostgreSQL RLS multi-tenant isolation, and automated Telegram APK delivery.",
      ja: "クライアント側でのレシート圧縮、Gemini Vision Lite＋Tesseract自動フォールバックOCR、PostgreSQL RLSによる空間分離、Telegram経由のAPK自動配信まで一貫実装した共有家計アプリ。",
      id: "Aplikasi keuangan pasangan siap produksi dengan kompresi struk di perangkat, OCR Gemini Vision Lite + fallback Tesseract otomatis, isolasi multi-tenant PostgreSQL RLS, serta pengiriman APK otomatis ke Telegram.",
    },
    highlightMetric: {
      value: "85 / 85",
      label: {
        en: "Passing automated tests",
        ja: "自動テスト全件通過",
        id: "Uji otomatis lulus",
      },
    },
    stack: [
      "Next.js 15",
      "TypeScript",
      "Supabase RLS",
      "Capacitor Android",
      "Gemini Vision Lite",
      "Tesseract.js",
    ],
    context: {
      en: "Couples sharing daily expenses struggle with fragmented chat logs, slow receipt entry on weak mobile networks, and third-party apps that lock basic shared features behind paywalls. CelenganKita solves this as a mobile-first PWA and native-wrapped Android APK built around zero-friction capture and strict data isolation.",
      ja: "共同で家計を管理するパートナーは、チャットへの記録散逸、不安定な回線下でのレシート入力遅延、およびプライバシー懸念に直面します。CelenganKitaはゼロフリクションな記録体験と厳格なデータ分離を両立するPWA兼Androidアプリとして設計しました。",
      id: "Pasangan yang mengelola kas bersama sering kerepotan mencatat belanja harian secara cepat di jaringan mobile yang tidak stabil. CelenganKita dirancang sebagai PWA mobile-first sekaligus APK Android dengan pencatatan cepat dan isolasi data ketat.",
    },
    constraints: {
      en: [
        "Strict PostgreSQL Row-Level Security (RLS) isolating every shared space_id at the database boundary.",
        "OCR enrichment capped at a 10s model timeout and 14s client deadline before falling back to local Tesseract.js.",
        "Zero-lag mobile navigation using parallel Promise.all data loaders, optimistic UI, and WCAG 2.2 AAA button contrast (8.80:1).",
      ],
      ja: [
        "PostgreSQL RLSによりすべての共有space_idをデータベース層で完全に分離。",
        "AI OCRは1試行10秒・クライアント上限14秒で強制タイムアウトし、ローカルTesseract.jsへ自動切替。",
        "Promise.all並列取得、楽観的UI更新、およびWCAG 2.2 AAA（8.80:1）の主要ボタンコントラストを徹底。",
      ],
      id: [
        "Isolasi mutlak tiap ruang kas (space_id) ditegakkan langsung di lapisan PostgreSQL Row-Level Security (RLS).",
        "Batas keras OCR AI 10 detik per percobaan / 14 detik di klien agar otomatis berpindah ke Tesseract lokal tanpa membuat pengguna menunggu.",
        "Navigasi tanpa jeda lewat Promise.all paralel, optimistic UI, dan kontras tombol utama WCAG 2.2 AAA (8,80:1).",
      ],
    },
    architecture: {
      nodes: [
        {
          id: "capture",
          x: 30,
          y: 86,
          layer: "CLIENT",
          title: {
            en: "PWA & Android Bridge",
            ja: "PWA・Androidブリッジ",
            id: "PWA & Bridge Android",
          },
          subtitle: {
            en: "Canvas compression <= 15MB",
            ja: "Canvas圧縮・通知フィルタ",
            id: "Kompresi Canvas <= 15MB",
          },
          mechanism: {
            en: "Compresses multi-photo receipts on-device via HTML Canvas and filters native Android banking notifications via Capacitor bridge whitelists.",
            ja: "複数枚のレシート画像を端末側Canvasで圧縮し、Capacitorネイティブ連携により金融通知のみをホワイトリスト抽出します。",
            id: "Mengompresi foto struk panjang langsung di perangkat lewat HTML Canvas serta menyaring notifikasi transaksi Android dengan whitelist native.",
          },
          tradeoff: {
            en: "Keeps raw image bandwidth tiny and eliminates promo notification spam without sending notification text to third-party servers.",
            ja: "通信量を最小化しつつプロモ通知の誤検知を排除し、不要な通知データを外部へ送信しません。",
            id: "Menghemat kuota unggah dan mencegah spam notifikasi promo tanpa bergantung pada layanan pihak ketiga.",
          },
        },
        {
          id: "ocr-ai",
          x: 215,
          y: 26,
          layer: "AI ROUTE",
          title: {
            en: "Gemini Vision Lite",
            ja: "Gemini Vision Lite",
            id: "Gemini Vision Lite",
          },
          subtitle: {
            en: "10s hard timeout · 1 retry",
            ja: "10秒制限・1回リトライ",
            id: "Batas 10 dtk · 1 retry",
          },
          mechanism: {
            en: "Benchmarked lite vision models return structured merchant, date, and IDR line items in 1-5 seconds with explicit user privacy disclosure.",
            ja: "ベンチマーク検証済みの軽量Visionモデルを採用し、店舗名・日付・金額を1〜5秒で構造化抽出します。",
            id: "Model vision seri lite hasil benchmark mengekstrak nama toko, tanggal, dan nominal rupiah dalam 1-5 detik disertai keterbukaan privasi UI.",
          },
          tradeoff: {
            en: "Avoids 503 high-demand stalls observed on heavier flash models by bounding retries to 1 and surfacing a manual local-fallback button at 6s.",
            ja: "上位モデルの503遅延を回避するためリトライを1回に制限し、6秒時点でローカル処理への切替ボタンを表示します。",
            id: "Menghindari macet 503 dari model besar dengan membatasi retry ke 1 kali dan memunculkan tombol baca lokal pada detik ke-6.",
          },
        },
        {
          id: "ocr-local",
          x: 215,
          y: 148,
          layer: "FALLBACK",
          title: {
            en: "Tesseract.js On-Device",
            ja: "Tesseract.js 端末処理",
            id: "Tesseract.js Lokal",
          },
          subtitle: {
            en: "14s client deadline fallback",
            ja: "14秒上限の自動切替",
            id: "Fallback batas 14 detik",
          },
          mechanism: {
            en: "Lazy-loaded WebAssembly OCR runs Indonesian + English traineddata directly inside the browser whenever the AI route times out or is offline.",
            ja: "AI経路がタイムアウトまたはオフラインの場合、遅延ロードされたWebAssembly版OCRが端末内で処理を継続します。",
            id: "OCR WebAssembly yang di-lazy-load memproses model bahasa Indonesia + Inggris di browser saat rute AI timeout atau offline.",
          },
          tradeoff: {
            en: "Preserves 0-cost offline reliability and keeps the initial JS bundle fast by loading OCR chunks strictly on demand.",
            ja: "サーバーコストゼロで可用性を担保しつつ、遅延ロードにより初回ページ表示の軽量性を維持します。",
            id: "Menjamin keandalan nol biaya server sambil menjaga ukuran bundle awal tetap ringan.",
          },
        },
        {
          id: "rls-db",
          x: 410,
          y: 86,
          layer: "DATA",
          title: {
            en: "Supabase PostgreSQL RLS",
            ja: "Supabase PostgreSQL RLS",
            id: "Supabase PostgreSQL RLS",
          },
          subtitle: {
            en: "Budgets, Savings, CSV/PDF",
            ja: "予算・貯金目標・CSV/PDF",
            id: "Pagu, Celengan, CSV/PDF",
          },
          mechanism: {
            en: "Batches 10 dashboard queries in a single Promise.all round-trip; enforces space_id isolation across transactions, installments, budgets, and savings goals.",
            ja: "10系統のダッシュボードクエリをPromise.allで並列実行し、取引・分割払い・予算・目標貯金をspace_id単位で隔離します。",
            id: "Menjalankan 10 query dasbor paralel dalam 1 batch Promise.all dengan kebijakan RLS terisolasi per space_id.",
          },
          tradeoff: {
            en: "Replaces legacy static service keys with rotated asymmetric signing JWTs and enforces formula-injection sanitization on CSV exports.",
            ja: "旧来の固定キーを廃止して署名JWTへ移行し、CSV出力時の数式インジェクション対策も実装しています。",
            id: "Mengganti kunci legacy dengan signed service JWT terotasi serta sanitasi formula injection pada ekspor CSV.",
          },
        },
        {
          id: "ops-ci",
          x: 590,
          y: 86,
          layer: "OPS / CI",
          title: {
            en: "GitHub Actions & Delivery",
            ja: "GitHub Actions自動配信",
            id: "GitHub Actions & APK CI",
          },
          subtitle: {
            en: "Direct Telegram APK + Alerts",
            ja: "APK直送・監視アラート",
            id: "APK Telegram + Keepalive",
          },
          mechanism: {
            en: "Compiles Capacitor Android APKs automatically, uploads build artifacts straight to Telegram, and runs 2-day Supabase keepalive + finance digest crons.",
            ja: "Capacitor Android APKを自動ビルドしてTelegramへ直接配信し、2日毎のDB疎通監視と定期ダイジェストを実行します。",
            id: "Membangun APK Capacitor otomatis, mengirim berkas .apk langsung ke Telegram, serta menjalankan cron keepalive & digest rutin.",
          },
          tradeoff: {
            en: "Skips Vercel rebuilds on docs/sync commits via ignoreCommand and falls back to GitHub Release links if APK exceeds 48MB.",
            ja: "ドキュメント更新時はVercel再ビルドをスキップし、APKが48MBを超える場合はReleaseリンクへ自動フォールバックします。",
            id: "Melewati build Vercel pada commit markdown/sync dan otomatis fallback ke tautan Release bila ukuran APK melewati 48MB.",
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
    benchmarks: [
      {
        metric: {
          en: "Automated Contract & Accounting Tests",
          ja: "自動テスト通過率（会計・セキュリティ不変条件）",
          id: "Suite Uji Otomatis & Invarian Akuntansi",
        },
        value: "85 / 85 PASS",
        note: {
          en: "Savings, installments, OCR, API hardening, budgets & CSV export",
          ja: "貯金・分割払い・OCR・API保護・予算・CSV出力を網羅",
          id: "Tabungan, cicilan, OCR, keamanan API, pagu & ekspor CSV",
        },
        barPercent: 100,
      },
      {
        metric: {
          en: "Primary CTA WCAG Contrast (design-forge)",
          ja: "主要CTAコントラスト比（design-forge監査後）",
          id: "Kontras Tombol Utama WCAG (pasca design-forge)",
        },
        value: "2.80:1 -> 8.80:1",
        note: {
          en: "Upgraded from WCAG fail to AAA; 93 UI files audited (P0=0, P1=0, P2=0)",
          ja: "不合格からWCAG AAAへ改善（全93UIファイル P0/P1/P2=0）",
          id: "Naik dari gagal ke WCAG AAA pada 93 file UI (P0=0, P1=0, P2=0)",
        },
        barPercent: 94,
      },
      {
        metric: {
          en: "AI OCR Response Latency (Lite vs Heavy Flash)",
          ja: "AI OCR応答速度（Liteモデル最適化）",
          id: "Latensi OCR AI (Model Lite vs Flash Besar)",
        },
        value: "1–5s (14s cap)",
        note: {
          en: "Eliminated 50s+ 503 stalls via benchmarked lite vision routing",
          ja: "ベンチマークに基づき軽量モデルへ切替え50秒超の滞留を解消",
          id: "Menghilangkan jeda >50 detik lewat model lite teruji benchmark",
        },
        barPercent: 88,
      },
    ],
  },
  {
    slug: "tifis-id",
    indexNumber: "02",
    category: "ai",
    year: "2026",
    repoEvidenceKey: "tifis-id",
    repoUrl: "https://github.com/caerdfasgrae/PEDAS-2026",
    title: {
      en: "TIFIS-ID — PeDaS 2026 National Winner",
      ja: "TIFIS-ID（PeDaS 2026 全国第1位MLモデル）",
      id: "TIFIS-ID — Juara 1 Nasional PeDaS 2026",
    },
    tagline: {
      en: "9-Class .id Domain Threat Detection Pipeline (APTIKOM Fest x PANDI)",
      ja: "PANDI .idドメイン9分類サイバー脅威検知アンサンブルパイプライン",
      id: "Pipeline Klasifikasi 9 Ancaman Domain .id (APTIKOM Fest x PANDI)",
    },
    summary: {
      en: "National 1st Place & DKI Jakarta 1st Place winning machine learning pipeline detecting phishing, online gambling, malware, and brand abuse across 8,400 official PANDI .id domains using a zero-leakage 4-model probabilistic ensemble.",
      ja: "PANDI公式8,400件の.idドメインからフィッシング・違法サイト・マルウェア等9種を検知し、全国第1位およびジャカルタ第1位を獲得したゼロリーク4モデルアンサンブル。",
      id: "Pipeline machine learning peraih Juara 1 Nasional & Juara 1 DKI Jakarta untuk mendeteksi phishing, judi online, malware, dan penyalahgunaan merek pada 8.400 domain resmi PANDI.",
    },
    highlightMetric: {
      value: "0.9840",
      label: {
        en: "Official LB Macro-F1 (1st National)",
        ja: "公式LB Macro-F1（全国第1位）",
        id: "Macro-F1 Resmi (Juara 1 Nasional)",
      },
    },
    stack: [
      "Python",
      "LightGBM",
      "CatBoost",
      "Calibrated LinearSVC",
      "Scikit-Learn",
      "Explainable AI",
    ],
    context: {
      en: "As Indonesia's .id registry operator, PANDI faces an operational dilemma: overly aggressive blocking causes false positives on legitimate businesses, while permissive thresholds let banking phishing and APK malware slip through cheap SLDs (.my.id, .biz.id). TIFIS-ID balances both risks with calibrated probabilities and transparent feature reasoning.",
      ja: ".idドメイン管理団体PANDIでは、誤検知による正規サイト遮断と、安価なSLDを悪用したフィッシング見逃しの両立が課題でした。TIFIS-IDは確率較正と説明可能な特徴量設計によりこのトレードオフを解決しました。",
      id: "Sebagai pengelola registri domain .id, PANDI menghadapi dilema nyata antara risiko false positive (salah blokir bisnis sah) dan false negative (lolosnya phishing perbankan dan malware APK di SLD murah seperti .my.id). TIFIS-ID menyeimbangkan keduanya lewat kalibrasi probabilitas dan fitur yang dapat dijelaskan.",
    },
    constraints: {
      en: [
        "Strict zero-leakage 5-fold cross-validation across 8,400 official PANDI records with extreme class imbalance.",
        "Reproducible end-to-end execution inside a single self-contained notebook in ~132.5s (under the 300s compute window).",
        "Byte-for-byte deterministic submission verification (MD5 d2a848fced04cbbfad9da43657fba465).",
      ],
      ja: [
        "極端なクラス不均衡を含むPANDI公式8,400件に対し、リークを完全に防いだ5分割交差検証を実施。",
        "単一Colabノートブックで約132.5秒（300秒上限内）にて再現可能な自己完結パイプラインを構築。",
        "提出CSVのバイト単位完全再現性をMD5ハッシュで検証済み。",
      ],
      id: [
        "Validasi silang 5-fold zero-leakage pada 8.400 data resmi PANDI dengan ketimpangan kelas ekstrem.",
        "Eksekusi penuh 1-klik di satu notebook mandiri dalam ~132,5 detik (di bawah batas komputasi 300 detik).",
        "Verifikasi reproduktibilitas submisi byte-for-byte dengan sidik jari MD5 teraudit.",
      ],
    },
    architecture: {
      nodes: [
        {
          id: "ingest",
          x: 30,
          y: 86,
          layer: "FEATURES",
          title: {
            en: "Lexical & Temporal Signals",
            ja: "語彙・時系列特徴量",
            id: "Fitur Leksikal & Temporal",
          },
          subtitle: {
            en: "8,400 PANDI rows · 56 features",
            ja: "8,400件・56構造特徴量",
            id: "8.400 data · 56 fitur",
          },
          mechanism: {
            en: "Extracts 56 tabular signals (domain entropy, SLD structure, registrar age patterns, brand similarity) alongside 15,000 sub-word character n-grams.",
            ja: "ドメイン長・エントロピー・レジストラ傾向など56の表形式特徴量と、15,000次元のサブワードn-gramを並行抽出します。",
            id: "Mengekstrak 56 fitur tabular (entropi domain, struktur SLD, pola registrar, kemiripan merek) bersama 15.000 fitur n-gram sub-kata.",
          },
          tradeoff: {
            en: "All vectorizers and encoders fit strictly inside each CV fold to guarantee zero train-validation leakage.",
            ja: "すべてのベクトライザを各CVフォールド内のみで学習し、データリークを構造的に排除します。",
            id: "Seluruh vectorizer dan encoder hanya di-fit di dalam setiap fold CV guna mencegah kebocoran data.",
          },
        },
        {
          id: "linear",
          x: 215,
          y: 26,
          layer: "SPARSE TEXT",
          title: {
            en: "LinearSVC + LogReg",
            ja: "LinearSVC + ロジスティック回帰",
            id: "LinearSVC + LogReg",
          },
          subtitle: {
            en: "20% + 15% blend weight",
            ja: "重み 20% + 15%",
            id: "Bobot 20% + 15%",
          },
          mechanism: {
            en: "Calibrated LinearSVC (20%) and LogisticRegression (15%) excel at separating high-dimensional character n-grams across typosquatting domains.",
            ja: "確率較正済みLinearSVC（20%）とLogisticRegression（15%）が高次元テキスト空間でタイポスクワッティングを高精度に分離します。",
            id: "Calibrated LinearSVC (20%) dan LogisticRegression (15%) unggul memisahkan pola teks n-gram berdimensi tinggi pada domain tiruan.",
          },
          tradeoff: {
            en: "Platt/sigmoid calibration aligns linear margin scores onto the same probability scale as tree ensembles.",
            ja: "確率較正を挟むことで、決定木系モデルと破綻なく確率ブレンドできるスケールへ統一します。",
            id: "Kalibrasi probabilitas menyetarakan skor margin linear agar bisa digabung mulus dengan model pohon keputusan.",
          },
        },
        {
          id: "trees",
          x: 215,
          y: 148,
          layer: "TABULAR GBDT",
          title: {
            en: "LightGBM + CatBoost",
            ja: "LightGBM + CatBoost",
            id: "LightGBM + CatBoost",
          },
          subtitle: {
            en: "45% (5-seed) + 20% weight",
            ja: "重み 45%（5シード）+ 20%",
            id: "Bobot 45% (5-seed) + 20%",
          },
          mechanism: {
            en: "5-seed bagged LightGBM (45%) and CatBoost (20%) capture non-linear interactions between domain lifecycle timing, registrar clusters, and token counts.",
            ja: "5シードバギングLightGBM（45%）とCatBoost（20%）が、ドメイン経過日数やレジストラ群の非線形相互作用を捉えます。",
            id: "LightGBM 5-seed bagging (45%) dan CatBoost (20%) menangkap interaksi non-linear antara pola usia domain, registrar, dan statistik leksikal.",
          },
          tradeoff: {
            en: "Multi-seed bagging cuts variance on rare classes while keeping full notebook runtime near two minutes.",
            ja: "マルチシード化で希少クラスの分散を抑えつつ、全体実行時間を約2分強に収めています。",
            id: "Bagging 5-seed menekan varians kelas minoritas sembari menjaga total eksekusi tetap sekitar 2 menit.",
          },
        },
        {
          id: "blender",
          x: 410,
          y: 86,
          layer: "ENSEMBLE",
          title: {
            en: "Probabilistic Blender",
            ja: "確率ブレンダー＋重み最適化",
            id: "Probabilistic Blender",
          },
          subtitle: {
            en: "Out-of-fold opt_w multipliers",
            ja: "OOF最適クラス乗数",
            id: "Pengali kelas OOF opt_w",
          },
          mechanism: {
            en: "Combines calibrated class probabilities across all 4 diverse learners and applies out-of-fold tuned class multipliers to optimize Macro-F1.",
            ja: "異種4モデルの較正確率を統合し、Out-of-Foldで最適化したクラス乗数によりMacro-F1を最大化します。",
            id: "Menggabungkan probabilitas terkalibrasi dari 4 arsitektur berbeda lalu menerapkan pengali kelas hasil optimasi OOF untuk Macro-F1.",
          },
          tradeoff: {
            en: "Every weight change is gated strictly by local 5-fold CV gain (+0.0207 over single-family models) rather than leaderboard guessing.",
            ja: "重み調整はLB当て推量ではなくローカル5-Fold CVの改善幅（単体比+2.07%）のみで採否判定しました。",
            id: "Setiap perubahan bobot diuji ketat pada Local CV 5-fold (+2,07% di atas model tunggal), bukan menebak leaderboard.",
          },
        },
        {
          id: "guard",
          x: 590,
          y: 86,
          layer: "SAFETY",
          title: {
            en: "Singleton Guard & XAI",
            ja: "希少クラス保護・説明性",
            id: "Penjaga Kelas Langka & XAI",
          },
          subtitle: {
            en: "Zero speculative FP noise",
            ja: "誤検知抑制＋根拠提示",
            id: "Cegah False Positive spekulatif",
          },
          mechanism: {
            en: "Applies structural-temporal envelope verification for ultra-rare threat classes and outputs human-auditable threat rationale for registry analysts.",
            ja: "極端に稀な脅威クラスに対して構造・時系列ガードを適用し、審査員・運用者が追える根拠を出力します。",
            id: "Menerapkan verifikasi struktural-temporal pada kelas ancaman sangat langka dan menghasilkan alasan klasifikasi yang mudah diaudit.",
          },
          tradeoff: {
            en: "Eliminated speculative singleton false positives between Submission 1 (0.666) and Submission 3 (0.984).",
            ja: "第1回提出（0.666）から最終提出（0.984）にかけて投機的な誤分類を段階的に排除しました。",
            id: "Menghilangkan false positive spekulatif antara Submisi 1 (0,666) menuju Submisi 3 (0,984).",
          },
        },
      ],
      edges: [
        { from: "ingest", to: "linear", label: "15k N-Gram" },
        { from: "ingest", to: "trees", label: "56 Tabular" },
        { from: "linear", to: "blender" },
        { from: "trees", to: "blender" },
        { from: "blender", to: "guard" },
      ],
    },
    benchmarks: [
      {
        metric: {
          en: "Submission 1 — Initial 9-Class Baseline",
          ja: "提出1 — 初期9クラスベースライン",
          id: "Submisi 1 — Baseline Awal 9 Kelas",
        },
        value: "0.666037",
        note: {
          en: "Exposed speculative false positives on singleton minority classes",
          ja: "希少クラスでの過剰な誤検知ボトルネックを特定",
          id: "Mengungkap celah false positive pada kelas minoritas singleton",
        },
        barPercent: 67,
      },
      {
        metric: {
          en: "Submission 2 — Precision-Pruned 6 Major Classes",
          ja: "提出2 — 誤検知排除・主要6クラス最適化",
          id: "Submisi 2 — Pemangkasan Presisi 6 Kelas Mayor",
        },
        value: "0.809849 (+0.1438)",
        note: {
          en: "Eliminated unverified singleton predictions via CV error audit",
          ja: "フォレンジック誤差監査で不確実な予測を整理",
          id: "Menghapus prediksi singleton spekulatif hasil audit error CV",
        },
        barPercent: 81,
      },
      {
        metric: {
          en: "Submission 3 — Final 4-Model Ensemble + Guard",
          ja: "提出3 — 最終4モデルアンサンブル＋構造ガード",
          id: "Submisi 3 — Ensemble 4-Model Final + Guard",
        },
        value: "0.984004 (+0.1742)",
        note: {
          en: "132.5s deterministic Colab runtime · 1st Place National & DKI Jakarta",
          ja: "Colab 132.5秒再現・PeDaS 2026 全国第1位＆ジャカルタ第1位",
          id: "Reproduksi Colab 132,5 dtk · Juara 1 Nasional & DKI Jakarta",
        },
        barPercent: 98,
      },
    ],
  },
  {
    slug: "arisu-ai-kit",
    indexNumber: "03",
    category: "tooling",
    year: "2026",
    repoEvidenceKey: "arisu-ai-kit",
    repoUrl: "https://github.com/caerdfasgrae/arisu-ai-kit",
    title: {
      en: "Arisu AI Engineering Kit",
      ja: "Arisu AI 開発支援・自動化キット",
      id: "Arisu AI Engineering Kit",
    },
    tagline: {
      en: "Deterministic UI Quality Gates, Local CUA MCP, VRM 3D & Evidence Sync",
      ja: "静的UI品質ゲート・ローカルCUA MCP・VRM 3D・実績自動同期基盤",
      id: "Gerbang Kualitas UI Deterministik, CUA MCP Lokal, VRM 3D & Evidence Sync",
    },
    summary: {
      en: "Personal engineering automation monorepo uniting design-forge (zero-dependency Python WCAG/anti-slop static auditor), Windows desktop CUA MCP server, GTX 1050-budgeted VRM 3D viewer, Edlink deadline watcher, and the privacy-safe manifest powering this portfolio.",
      ja: "依存ゼロのUI静的監査ツールdesign-forge、Windows向けCUA MCPサーバー、省VRAM VRM 3Dビューア、大学課題監視、そして本サイトの実績自動同期パイプラインを統合した開発基盤。",
      id: "Monorepo perkakas rekayasa pribadi yang menyatukan design-forge (auditor statis anti-slop & WCAG tanpa dependensi), server MCP kontrol desktop Windows, viewer 3D VRM hemat GPU, pemantau Edlink, dan pengekspor bukti portofolio ini.",
    },
    highlightMetric: {
      value: "P0 = 0",
      label: {
        en: "design-forge static gate verified",
        ja: "design-forge 静的監査P0ゼロ達成",
        id: "Audit statis design-forge P0=0",
      },
    },
    stack: [
      "Python 3.13",
      "MCP Server",
      "WCAG Static AST",
      "Three.js / VRM 1.0",
      "GitHub Actions",
      "SMTP / Telegram",
    ],
    context: {
      en: "AI coding workflows frequently drift into repetitive visual clichés, broken accessibility contrast, bloated UI files, and silent regression. Arisu AI Kit replaces subjective prompting with deterministic local scripts, strict privacy redaction guards, and reproducible hardware-aware tools.",
      ja: "AI支援開発では視覚的マンネリ、コントラスト不足、巨大コンポーネント化、および静かな退行が起きがちです。Arisu AI Kitは主観的な指示に頼らず、決定論的な静的検証と厳格なプライバシー保護スクリプトで品質を担保します。",
      id: "Alur kerja coding berbasis AI sering jatuh pada desain klise, kontras aksesibilitas yang gagal, dan file UI membengkak. Arisu AI Kit mengganti penilaian subjektif dengan skrip auditor deterministik lokal dan pagar privasi otomatis.",
    },
    constraints: {
      en: [
        "design_gate.py runs with zero third-party Python dependencies and catches WCAG contrast, GPU motion hazards, and 3D disposal leaks.",
        "export_public_manifest.py blocks publication automatically if any phone number, Windows user path, secret key, or NDA string appears.",
        "VRM 3D viewer strictly isolated from the desktop HUD and budgeted for a local GTX 1050 2 GB GPU.",
      ],
      ja: [
        "design_gate.pyは外部Python依存ゼロで動作し、コントラスト・非GPUアニメ・3Dメモリリークを検出。",
        "export_public_manifest.pyは電話番号・ローカルパス・秘密鍵・NDA語句を検知すると即座に出力を停止。",
        "VRM 3DビューアはデスクトップHUDと完全分離し、GTX 1050 2GB環境で動作する予算設計を厳守。",
      ],
      id: [
        "design_gate.py berjalan tanpa dependensi Python eksternal untuk menangkap pelanggaran kontras, animasi non-GPU, dan kebocoran memori 3D.",
        "export_public_manifest.py otomatis menggagalkan ekspor jika mendeteksi nomor HP, path lokal Windows, token rahasia, atau istilah NDA.",
        "Viewer 3D VRM diisolasi penuh dari HUD desktop dan dibatasi agar tetap lancar pada GPU lokal GTX 1050 2 GB.",
      ],
    },
    architecture: {
      nodes: [
        {
          id: "design-forge",
          x: 30,
          y: 86,
          layer: "QUALITY",
          title: {
            en: "design-forge Gate",
            ja: "design-forge 品質ゲート",
            id: "Gerbang design-forge",
          },
          subtitle: {
            en: "design_gate.py + WCAG math",
            ja: "静的監査・WCAG計算",
            id: "design_gate.py + WCAG",
          },
          mechanism: {
            en: "Scans TSX/CSS trees for unmotivated gradients, layout-thrashing animations, missing prefers-reduced-motion, >300-line UI files, and contrast failures.",
            ja: "TSX/CSSを静的走査し、不要な装飾、レイアウト再計算アニメ、reduced-motion欠落、300行超えコンポーネントを自動検出します。",
            id: "Memindai file TSX/CSS untuk mendeteksi dekorasi tanpa tujuan, animasi berat layout, absennya reduced-motion, file >300 baris, dan kontras gagal.",
          },
          tradeoff: {
            en: "Zero-dependency standard-library Python makes it portable across local PCs, CI pipelines, and future open-source CLI packaging.",
            ja: "Python標準ライブラリのみで完結しているため、ローカルPC・CI・将来のOSS公開へそのまま展開できます。",
            id: "Hanya memakai pustaka standar Python sehingga portabel di PC lokal, CI, maupun rilis open-source mendatang.",
          },
        },
        {
          id: "cua-mcp",
          x: 215,
          y: 26,
          layer: "DESKTOP",
          title: {
            en: "Arisu CUA MCP",
            ja: "Arisu CUA MCPサーバー",
            id: "Server MCP CUA Lokal",
          },
          subtitle: {
            en: "Structured UI tree + PySide6",
            ja: "UIツリー検査・ローカル制御",
            id: "Inspeksi UI Tree Windows",
          },
          mechanism: {
            en: "Exposes safe Windows desktop inspection, window management, and verification tools over Model Context Protocol with full pytest coverage.",
            ja: "WindowsデスクトップのUIツリー解析・ウィンドウ制御・検証ツールをMCP越しに安全に提供します。",
            id: "Menyediakan inspeksi UI tree Windows, pengelolaan jendela, dan verifikasi langkah melalui Model Context Protocol beserta uji pytest.",
          },
          tradeoff: {
            en: "Prefers accessibility UI-tree inspection over blind coordinate clicking to reduce brittle desktop automation.",
            ja: "座標決め打ちクリックではなくUIツリー参照を優先することで、自動化の脆さを抑えています。",
            id: "Mengutamakan pembacaan UI tree dibanding klik koordinat buta agar otomasi desktop jauh lebih tahan perubahan layar.",
          },
        },
        {
          id: "vrm-3d",
          x: 215,
          y: 148,
          layer: "3D STUDIO",
          title: {
            en: "Arisu 3D VRM Viewer",
            ja: "Arisu 3D VRMビューア",
            id: "Viewer 3D VRM Arisu",
          },
          subtitle: {
            en: "VRM 1.0 · 24 Spring Bones",
            ja: "VRM 1.0・GTX 1050最適化",
            id: "VRM 1.0 · Hemat GTX 1050",
          },
          mechanism: {
            en: "Renders native VRoid VRM 1.0 models (24 spring bones, 57 blendshape morphs) via @pixiv/three-vrm with strict local VRAM budgets.",
            ja: "@pixiv/three-vrmでVRM 1.0モデル（24スプリングボーン・57モーフ）をローカル環境で軽量描画します。",
            id: "Merender model VRM 1.0 (24 spring bones, 57 morph ekspresi) melalui @pixiv/three-vrm dengan anggaran memori GPU yang ketat.",
          },
          tradeoff: {
            en: "Kept strictly isolated from the 2D HUD until likeness and frame-time gates pass on 2 GB VRAM hardware.",
            ja: "2GB VRAM機での描画性能と品質ゲートを通過するまで2D HUDから分離し、既存機能への回帰を防いでいます。",
            id: "Diisolasi penuh dari HUD 2D hingga lulus uji kemiripan dan performa frame-time pada kartu grafis 2 GB.",
          },
        },
        {
          id: "watchers",
          x: 410,
          y: 86,
          layer: "AUTOMATION",
          title: {
            en: "Edlink & Ops Digest",
            ja: "Edlink監視・運用ダイジェスト",
            id: "Watcher Edlink & Ops Digest",
          },
          subtitle: {
            en: "HTML Email + Telegram alerts",
            ja: "HTMLメール・Telegram通知",
            id: "Email HTML + Notifikasi",
          },
          mechanism: {
            en: "Tracks university assignment deadlines and weekly repository health, delivering concise digests while keeping final human-in-the-loop control.",
            ja: "大学の課題締切やリポジトリ稼働状況を定期集約し、最終判断は人間が行うHITL設計で通知します。",
            id: "Memantau tenggat tugas kampus dan kesehatan repositori mingguan, mengirim ringkasan rapi dengan prinsip human-in-the-loop.",
          },
          tradeoff: {
            en: "Separates read-only monitoring from write/submission actions so automation never acts without explicit user approval.",
            ja: "読み取り監視と提出操作を明確に分離し、人間の承認なしに外部送信が起きない設計にしています。",
            id: "Memisahkan pemantauan baca-saja dari aksi kirim/submit agar tidak pernah berjalan tanpa persetujuan pengguna.",
          },
        },
        {
          id: "evidence",
          x: 590,
          y: 86,
          layer: "PORTFOLIO SYNC",
          title: {
            en: "Public Evidence Exporter",
            ja: "公開実績エクスポータ",
            id: "Pengekspor Bukti Publik",
          },
          subtitle: {
            en: "Allowlist + PII/NDA guard",
            ja: "許可リスト・PII自動検査",
            id: "Allowlist + Pagar PII/NDA",
          },
          mechanism: {
            en: "Aggregates verified author-filtered Git commits and official certificate records into the sanitized JSON snapshot read by this website.",
            ja: "本人コミット履歴と公式証明書記録を集計し、本ポートフォリオが読み込むサニタイズ済みJSONを生成します。",
            id: "Mengumpulkan commit Git terverifikasi milik penulis dan daftar sertifikat resmi menjadi snapshot JSON bersih yang dibaca situs ini.",
          },
          tradeoff: {
            en: "Fails with exit code 2 if any regex detects private contact data, Windows paths, or client NDA keywords.",
            ja: "個人情報やローカルパス、機密語句を正規表現で検知した場合は終了コード2で即座にブロックします。",
            id: "Langsung berhenti dengan exit code 2 bila pola regex menemukan kontak pribadi, path lokal, atau istilah NDA.",
          },
        },
      ],
      edges: [
        { from: "design-forge", to: "cua-mcp" },
        { from: "design-forge", to: "vrm-3d" },
        { from: "cua-mcp", to: "watchers" },
        { from: "vrm-3d", to: "watchers" },
        { from: "watchers", to: "evidence" },
      ],
    },
    benchmarks: [
      {
        metric: {
          en: "design_gate.py Unit Test Suite",
          ja: "design_gate.py 単体テスト",
          id: "Unit Test design_gate.py",
        },
        value: "6 / 6 PASS",
        note: {
          en: "Verifies slop rules, motion hazards, 3D disposal checks, and strict copy flags",
          ja: "装飾過多・アニメ負荷・3D解放漏れ・文章規約の検出を自動検証",
          id: "Memverifikasi deteksi slop, bahaya gerak, disposal 3D, dan aturan teks",
        },
        barPercent: 100,
      },
      {
        metric: {
          en: "Evidence Snapshot Privacy Guard",
          ja: "公開実績マニフェストPII/NDA検査",
          id: "Pagar Privasi & NDA Evidence Snapshot",
        },
        value: "0 Violations",
        note: {
          en: "Verified across 188 Abyan-authored commits and 5 official PDF certificates",
          ja: "188件の検証済コミットと5件の公式証明書PDFを自動監査",
          id: "Teraudit pada 188 commit terverifikasi dan 5 sertifikat PDF resmi",
        },
        barPercent: 100,
      },
    ],
  },
  {
    slug: "enterprise-chohyou",
    indexNumber: "04",
    category: "fullstack",
    year: "2025–2026",
    repoEvidenceKey: "rhema-hanzi-learn",
    repoUrl: "https://github.com/caerdfasgrae/Rhema-Hanzi-Learn",
    title: {
      en: "Enterprise Chohyou & Mobile Language Apps",
      ja: "業務系帳票（Java/POI）＆語学学習アプリ群",
      id: "Sistem Pelaporan Chohyou & Aplikasi Bahasa",
    },
    tagline: {
      en: "Java 21 / Spring Boot Reporting Discipline + Flutter & Web Learning Systems",
      ja: "Java 21・Spring Bootゼロ欠陥帳票設計＋Flutter/Web語学学習アプリ",
      id: "Disiplin Pelaporan Enterprise Java 21/Spring Boot + Aplikasi Belajar Bahasa",
    },
    summary: {
      en: "Combines NDA-safe architectural highlights from enterprise municipal Excel report generation (Java 21, Spring Boot, Apache POI, SVN Hou-Ren-So) with personal mobile language apps (NihongoStep in Flutter/SQLite and Rhema-Hanzi-Learn).",
      ja: "日系自治体向け業務システムでのJava 21・Spring Boot・Apache POI帳票開発の品質規律（NDA準拠で一般化）と、個人開発の語学学習アプリ（NihongoStep・Rhema-Hanzi-Learn）の設計記録。",
      id: "Memadukan rangkuman arsitektur pelaporan Excel enterprise yang patuh NDA (Java 21, Spring Boot, Apache POI, SVN Hou-Ren-So) dengan aplikasi pembelajaran bahasa pribadi (NihongoStep Flutter/SQLite dan Rhema-Hanzi-Learn).",
    },
    highlightMetric: {
      value: "0-Defect",
      label: {
        en: "Japanese enterprise layout audits",
        ja: "日系帳票仕様チェック準拠",
        id: "Standar audit tata letak Jepang",
      },
    },
    stack: [
      "Java 21",
      "Spring Boot",
      "Apache POI",
      "Apache SVN",
      "Flutter / Dart",
      "SQLite",
    ],
    context: {
      en: "Japanese municipal reporting (Chohyou) demands exact cell coordinate fidelity, multi-page print pagination, and strict pre-commit traceability under Hou-Ren-So. Outside enterprise work, the same structured design mindset powers offline-first Japanese and Hanzi study applications.",
      ja: "日本の業務帳票（Chohyou）開発では、セル座標・改ページ制御・仕様書との完全一致、そして報連相に基づくコミット前検証が求められます。この規律を個人開発の語学学習アプリ設計にも活かしています。",
      id: "Pelaporan pemerintahan Jepang (Chohyou) menuntut ketepatan koordinat sel, paginasi cetak multi-halaman, dan keterlacakan verifikasi pra-commit sesuai budaya Hou-Ren-So. Pola pikir terstruktur yang sama diterapkan pada aplikasi belajar bahasa offline-first.",
    },
    constraints: {
      en: [
        "All enterprise examples strictly generalized to respect client confidentiality and NDA boundaries.",
        "Deterministic cell styling, pagination breaks, and zero-defect unit test assertions on Apache POI workbooks.",
        "Offline-first SQLite study persistence in NihongoStep so learners can drill grammar and quizzes without network access.",
      ],
      ja: [
        "業務案件の記載は秘密保持（NDA）を厳守し、一般的な技術構成と品質プロセスのみを掲載。",
        "Apache POIによる帳票生成でセル書式・改ページ・単体テストの完全一致を検証。",
        "NihongoStepではSQLiteを用いたオフライン学習履歴管理により通信環境を問わず反復学習を実現。",
      ],
      id: [
        "Seluruh contoh enterprise digeneralisasi secara ketat guna menghormati kerahasiaan klien dan NDA.",
        "Pengujian unit deterministik untuk gaya sel, pemotongan halaman, dan spesifikasi template pada workbook Apache POI.",
        "Penyimpanan SQLite offline-first di NihongoStep agar latihan tata bahasa dan kuis tetap berjalan tanpa koneksi internet.",
      ],
    },
    architecture: {
      nodes: [
        {
          id: "spec",
          x: 40,
          y: 86,
          layer: "SPEC",
          title: {
            en: "Chohyou Spec Matrix",
            ja: "帳票レイアウト仕様書",
            id: "Spesifikasi Tata Letak",
          },
          subtitle: {
            en: "Cell rules & pagination",
            ja: "セル座標・改ページ定義",
            id: "Aturan sel & paginasi",
          },
          mechanism: {
            en: "Maps formal Japanese Excel specification sheets (field lengths, wrapping, page headers, fiscal formatting) into explicit Java test cases before coding.",
            ja: "日本語の帳票仕様書（桁数・折り返し・ヘッダ・和暦/数値書式）を実装前にテストケースへ落とし込みます。",
            id: "Memetakan lembar spesifikasi Excel Jepang (panjang bidang, pembungkusan teks, header halaman) ke kasus uji Java sebelum implementasi.",
          },
          tradeoff: {
            en: "Front-loads requirement clarification via Hou-Ren-So to eliminate late-stage layout rework.",
            ja: "報連相による事前確認を徹底し、後工程でのレイアウト手戻りを防ぎます。",
            id: "Memastikan klarifikasi sejak awal lewat Hou-Ren-So untuk menghindari revisi tata letak di tahap akhir.",
          },
        },
        {
          id: "spring",
          x: 235,
          y: 86,
          layer: "SERVICE",
          title: {
            en: "Java 21 / Spring Boot",
            ja: "Java 21・Spring Boot層",
            id: "Layanan Java 21 / Spring",
          },
          subtitle: {
            en: "DTO validation & aggregation",
            ja: "データ集計・業務ロジック",
            id: "Validasi DTO & agregasi",
          },
          mechanism: {
            en: "Separates database query aggregation and business calculations cleanly from workbook rendering so logic remains fast to unit-test.",
            ja: "DB集計および業務計算を帳票描画処理から分離し、単体テストしやすいサービス層を維持します。",
            id: "Memisahkan agregasi data dan kalkulasi bisnis dari proses render workbook agar mudah diuji unit secara terisolasi.",
          },
          tradeoff: {
            en: "Prevents bloated controller classes and makes edge-case numeric rounding easy to verify.",
            ja: "コントローラ肥大化を防ぎ、端数処理などの境界条件を確実に検証できます。",
            id: "Mencegah pembengkakan kelas controller dan memudahkan verifikasi pembulatan kasus tepi.",
          },
        },
        {
          id: "poi",
          x: 430,
          y: 86,
          layer: "RENDERER",
          title: {
            en: "Apache POI Engine",
            ja: "Apache POI 帳票エンジン",
            id: "Mesin Apache POI",
          },
          subtitle: {
            en: "Template-driven .xlsx output",
            ja: "テンプレート駆動Excel出力",
            id: "Keluaran .xlsx berbasis template",
          },
          mechanism: {
            en: "Populates structured Excel templates dynamically while preserving print areas, border styles, and multi-row overflow pagination.",
            ja: "印刷範囲・罫線スタイル・複数行折り返しを保ったまま、Excelテンプレートへ動的にデータを流し込みます。",
            id: "Mengisi template Excel terstruktur secara dinamis dengan tetap menjaga area cetak, garis tepi, dan paginasi baris panjang.",
          },
          tradeoff: {
            en: "Reuses style objects across rows to prevent Excel cell-style ceiling errors on large reports.",
            ja: "セルスタイルオブジェクトを再利用し、大規模出力時のExcelスタイル上限エラーを防ぎます。",
            id: "Menggunakan ulang objek gaya sel antar baris agar tidak menabrak batas gaya sel Excel pada laporan besar.",
          },
        },
        {
          id: "qa-svn",
          x: 610,
          y: 86,
          layer: "QA / SVN",
          title: {
            en: "Hou-Ren-So QA Gate",
            ja: "報連相QA・SVN同期ゲート",
            id: "Gerbang QA & SVN",
          },
          subtitle: {
            en: "Pre-commit diff & checklist",
            ja: "コミット前検証レポート",
            id: "Audit diff & laporan pra-commit",
          },
          mechanism: {
            en: "Combines multi-developer SVN conflict checks, automated coding-rule audits, and formal bilingual Pre-Commit Verification Reports before sign-off.",
            ja: "SVN競合確認、規約チェック自動化、および日英併記のコミット前検証レポートを経て承認を得ます。",
            id: "Menggabungkan pemeriksaan konflik SVN lintas pengembang, audit aturan kode otomatis, dan laporan verifikasi pra-commit formal sebelum disetujui.",
          },
          tradeoff: {
            en: "Creates an auditable paper trail that accelerates senior engineer review cycles.",
            ja: "シニアエンジニアのレビュー時間を短縮し、追跡可能な品質証跡を残します。",
            id: "Menghasilkan jejak audit yang jelas sehingga mempercepat siklus peninjauan oleh senior engineer.",
          },
        },
      ],
      edges: [
        { from: "spec", to: "spring" },
        { from: "spring", to: "poi" },
        { from: "poi", to: "qa-svn" },
      ],
    },
    benchmarks: [
      {
        metric: {
          en: "Enterprise Report Audit Standard",
          ja: "業務帳票レイアウト監査基準",
          id: "Standar Audit Laporan Enterprise",
        },
        value: "Zero-Defect",
        note: {
          en: "Verified via unit tests, visual print inspection, and bilingual QA reports",
          ja: "単体テスト・印刷プレビュー確認・日英QAレポートによる検証",
          id: "Diverifikasi lewat unit test, inspeksi cetak, dan laporan QA dwibahasa",
        },
        barPercent: 100,
      },
      {
        metric: {
          en: "Language Learning Side Projects",
          ja: "語学学習モバイル・Webアプリ開発",
          id: "Proyek Aplikasi Belajar Bahasa",
        },
        value: "2 Shipped Apps",
        note: {
          en: "NihongoStep (Flutter/SQLite) + Rhema-Hanzi-Learn (11 verified commits)",
          ja: "NihongoStep（Flutter/SQLite）＋ Rhema-Hanzi-Learn（11検証済コミット）",
          id: "NihongoStep (Flutter/SQLite) + Rhema-Hanzi-Learn (11 commit terverifikasi)",
        },
        barPercent: 85,
      },
    ],
  },
] as const;

export function getCaseStudyBySlug(slug: string): CaseStudy | undefined {
  return CASE_STUDIES.find((item) => item.slug === slug);
}

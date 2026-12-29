import type { Locale } from "@/i18n/types";

export interface EngineeringNote {
  id: string;
  code: string;
  project: string;
  href?: string;
  external?: boolean;
  title: Record<Locale, string>;
  context: Record<Locale, string>;
  decision: Record<Locale, string>;
  tradeoff: Record<Locale, string>;
}

export const ENGINEERING_NOTES: readonly EngineeringNote[] = [
  {
    id: "hybrid-receipt-ocr",
    code: "ADR-01",
    project: "CelenganKita",
    href: "/work/celengankita#architecture",
    title: {
      en: "Hybrid Receipt OCR: Cloud Vision with Lazy Tesseract.js WASM Fallback",
      id: "OCR Struk Hibrida: Cloud Vision dengan Cadangan Lazy Tesseract.js WASM",
      ja: "ハイブリッドレシートOCR：クラウドVisionと遅延ロードTesseract.js WASM",
    },
    context: {
      en: "Grocery stores and cafes often have weak indoor mobile signal, so relying only on a cloud Vision API leaves users stuck on a loading spinner.",
      id: "Sinyal HP di minimarket atau kafe sering tidak stabil, sehingga mengandalkan Cloud Vision saja membuat pengguna macet di layar loading.",
      ja: "店舗内はモバイル回線が不安定になりやすく、クラウドVisionだけに依存すると読み込み画面で止まってしまいます。",
    },
    decision: {
      en: "Compress photos on-device via HTML Canvas, send them to Cloud Vision with a strict response timeout, and dynamically import Tesseract.js WebAssembly only when the cloud route times out or the phone is offline.",
      id: "Foto dikompresi dulu di HP lewat HTML Canvas, dikirim ke Cloud Vision dengan batas waktu ketat, lalu Tesseract.js WebAssembly hanya dimuat dinamis saat rute cloud timeout atau perangkat offline.",
      ja: "端末側Canvasで画像を圧縮してから厳格なタイムアウト付きでクラウドVisionへ送り、タイムアウト時やオフライン時のみTesseract.js WASMを動的インポートして引き継ぎます。",
    },
    tradeoff: {
      en: "First-page bundle stays fast on mid-range Android phones, while on-device fallback trades slightly slower extraction for guaranteed offline usability.",
      id: "Ukuran muat awal tetap ringan di HP Android kelas menengah; saat fallback lokal aktif, proses sedikit lebih lambat tetapi tetap bisa dipakai tanpa sinyal.",
      ja: "普段使いのAndroid端末でも初回起動を軽く保てる一方、オフライン時は処理速度を少し譲って確実な動作を優先しています。",
    },
  },
  {
    id: "hybrid-uia-cdp-fastmcp",
    code: "ADR-02",
    project: "Arisu AI",
    href: "/work/arisu-ai#architecture",
    title: {
      en: "Hybrid Win32 UIA Diffing + Native Chrome CDP over FastMCP",
      id: "Hibrida Diffing Win32 UIA + Native Chrome CDP melalui FastMCP",
      ja: "FastMCP経由のWin32 UIA差分＋ネイティブChrome CDP連携",
    },
    context: {
      en: "Pure screenshot-clicking agents burn vision API tokens on every step, drift when windows move, and cannot safely yield when a human grabs the mouse.",
      id: "Agen yang hanya mengandalkan screenshot memboroskan token API vision di tiap langkah, meleset saat jendela bergeser, dan rawan bentrok saat pengguna menyentuh mouse.",
      ja: "スクリーンショット頼みのエージェントは毎回Visionトークンを消費し、ウィンドウ移動に弱く、手動操作との競合も起きがちです。",
    },
    decision: {
      en: "Route desktop controls through text-first Windows UIA tree diffs and browser actions through a persistent Native Chrome CDP WebSocket over stdio FastMCP, backed by physical keyboard/mouse takeover pause and double-Esc hard abort (<150ms).",
      id: "Kontrol desktop diarahkan lewat diffing pohon Windows UIA berbasis teks dan aksi browser lewat WebSocket Native Chrome CDP persisten di atas FastMCP stdio, lengkap dengan jeda otomatis saat input fisik terdeteksi dan hard abort double-Esc (<150ms).",
      ja: "デスクトップ操作はテキスト主体のWindows UIA差分、ブラウザ操作は常時接続Chrome CDPへFastMCP経由で振り分け、物理入力での即時一時停止とEsc連打による150ms未満の強制停止を組み込みました。",
    },
    tradeoff: {
      en: "Avoids invasive kernel hooks and zero-credit local reading works out of the box, at the cost of explicitly handling custom non-UIA canvas apps with ROI delta fallback.",
      id: "Tidak menyentuh kernel Windows dan pembacaan web berjalan tanpa kredit API, dengan konsekuensi aplikasi canvas non-UIA ditangani terpisah lewat fallback ROI delta.",
      ja: "カーネルフック不要かつクレジット消費なしで動作する代わりに、UIA非対応のカスタムCanvasアプリのみROI差分フォールバックで補完しています。",
    },
  },
  {
    id: "leak-free-domain-cv",
    code: "ADR-03",
    project: "PeDaS 2026 (#1 National)",
    href: "https://github.com/caerdfasgrae/PEDAS-2026",
    external: true,
    title: {
      en: "Leak-Free Cross-Validation for .id Domain Threat Classification",
      id: "Validasi Silang Bebas Kebocoran Data untuk Deteksi Ancaman Domain .id",
      ja: ".idドメイン脅威検知におけるリーク防止交差検証パイプライン",
    },
    context: {
      en: "Fitting target encoders, TF-IDF vectorizers, or feature scalers on the full dataset inflates validation scores while failing on unseen newly registered .id domains.",
      id: "Menghitung target encoding, TF-IDF, atau scaling di seluruh dataset membuat skor validasi tampak tinggi palsu tetapi meleset pada domain .id baru yang belum pernah dilihat.",
      ja: "データ全体に対してエンコーディングやTF-IDFを適合させると検証スコアが過大評価され、未知の新規.idドメインで精度が落ちます。",
    },
    decision: {
      en: "Isolate every lexical/statistical transformer inside each stratified cross-validation fold before ensembling LightGBM and CatBoost models with readable feature explanations.",
      id: "Mengisolasi seluruh transformator fitur leksikal dan statistik di dalam tiap fold stratified cross-validation sebelum menggabungkan ensemble LightGBM dan CatBoost beserta penjelasan fiturnya.",
      ja: "層化交差検証の各fold内に語彙・統計変換を完全に閉じ込めた上で、LightGBMとCatBoostのアンサンブルと特徴量説明を構築しました。",
    },
    tradeoff: {
      en: "Cross-validation runs slightly slower per experiment, but fold metrics faithfully track hidden leaderboard generalization.",
      id: "Proses pelatihan per eksperimen sedikit lebih lama, namun skor validasi mencerminkan performa nyata pada data uji tersembunyi.",
      ja: "実験ごとの学習時間はわずかに増えますが、検証スコアが未知テストデータの汎化性能を忠実に反映します。",
    },
  },
] as const;

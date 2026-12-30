import type { Locale } from "@/i18n";

export interface DeskPropProof {
  challenge: Record<Locale, string>;
  architecture: Record<Locale, string>;
  outcome: Record<Locale, string>;
}

export const DESK_PROP_PROOF: Record<string, DeskPropProof> = {
  DESK_MONITOR_ARISU: {
    challenge: {
      en: "Run local desktop automation and web reading with LLMs safely, without burning cloud API credits.",
      id: "Menjalankan otomasi desktop lokal dan baca web bareng LLM secara aman tanpa boros kredit API cloud.",
      ja: "クラウドAPI課金を抑えながら、LLMとローカルPC操作・Web取得を安全に連携させる。",
    },
    architecture: {
      en: "Python · FastMCP · Win32 UIA · Chrome CDP · Arisu Lens v3 · YAML workflow runner",
      id: "Python · FastMCP · Win32 UIA · Chrome CDP · Arisu Lens v3 · workflow runner YAML",
      ja: "Python · FastMCP · Win32 UIA · Chrome CDP · Arisu Lens v3 · YAMLワークフロー",
    },
    outcome: {
      en: "Two public open-source repos (arisu-computer-use & arisu-flow) used in my daily workflow.",
      id: "Dua repo open-source publik (arisu-computer-use & arisu-flow) yang saya pakai sendiri tiap hari.",
      ja: "普段の開発で実際に使っている2つの公開OSSリポジトリ（arisu-computer-use・arisu-flow）。",
    },
  },
  DESK_PHONE_CELENGAN: {
    challenge: {
      en: "Make shared couple budgeting, receipt scanning, and savings tracking quick enough to use every day.",
      id: "Membuat pencatatan keuangan berdua, scan struk, dan target tabungan cukup simpel untuk dipakai tiap hari.",
      ja: "ふたりでの家計管理・レシート読取・共同貯金を、毎日無理なく続けられる操作性にする。",
    },
    architecture: {
      en: "Next.js · TypeScript · Supabase RLS · Capacitor Android APK · Gemini Vision + Tesseract.js",
      id: "Next.js · TypeScript · Supabase RLS · Capacitor Android APK · Gemini Vision + Tesseract.js",
      ja: "Next.js · TypeScript · Supabase RLS · Capacitor Android APK · Gemini Vision + Tesseract.js",
    },
    outcome: {
      en: "Active daily app on Web PWA and Android APK; full breakdown available on the project page.",
      id: "Dipakai sehari-hari di Web PWA dan APK Android; detail arsitekturnya ada di halaman proyek.",
      ja: "Web PWAとAndroid APKで毎日稼働中。構成の詳細はプロジェクトページに掲載しています。",
    },
  },
  DESK_WATCH_AMAZFIT: {
    challenge: {
      en: "Run a custom Arisu assistant watchface and BLE voice replies inside Amazfit Zepp OS storage and transfer limits.",
      id: "Menjalankan watchface custom Arisu dan balasan suara BLE di dalam batas memori dan transfer Amazfit Zepp OS.",
      ja: "Amazfit Zepp OSの容量・BLE転送制約の中で、カスタムArisu文字盤と音声応答を安定動作させる。",
    },
    architecture: {
      en: "Zepp OS API 4 · BLE Side Service · Local bridge · Gemini TTS (Achernar) · Concept Voice & Alerts UI",
      id: "Zepp OS API 4 · BLE Side Service · Bridge lokal · Gemini TTS (Achernar) · Konsep UI Suara & Notifikasi",
      ja: "Zepp OS API 4 · BLE Side Service · ローカルブリッジ · Gemini TTS (Achernar) · 音声・通知UIコンセプト",
    },
    outcome: {
      en: "Active prototype running on my Amazfit Bip Max; BLE audio stability and watch UI are still being refined.",
      id: "Prototipe aktif di Amazfit Bip Max saya; stabilitas audio BLE dan tampilan layar kecil masih terus dibenahi.",
      ja: "Amazfit Bip Max実機で試作稼働中。BLE音声転送の安定性と小画面UIを引き続き改修しています。",
    },
  },
};

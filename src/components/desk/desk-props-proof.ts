import type { Locale } from "@/i18n";

export interface DeskPropProof {
  challenge: Record<Locale, string>;
  architecture: Record<Locale, string>;
  outcome: Record<Locale, string>;
}

export const DESK_PROP_PROOF: Record<string, DeskPropProof> = {
  DESK_MONITOR_ARISU: {
    challenge: {
      en: "Connect LLMs to local desktop actions safely with repeatable, inspectable steps.",
      id: "Menghubungkan LLM ke aksi desktop lokal secara aman dengan langkah yang terukur dan dapat diaudit.",
      ja: "LLMとローカルPC操作を安全につなぎ、再現可能かつ確認しやすい実行手順を実現する。",
    },
    architecture: {
      en: "Python · MCP Server · arisu-computer-use · arisu-flow · Guardrails & execution logs",
      id: "Python · Server MCP · arisu-computer-use · arisu-flow · Guardrail & log eksekusi",
      ja: "Python · MCPサーバー · arisu-computer-use · arisu-flow · 安全制御と実行ログ",
    },
    outcome: {
      en: "Public modular repositories powering structured desktop automation workflows.",
      id: "Repositori modular publik untuk alur kerja otomasi desktop terstruktur.",
      ja: "構造化デスクトップ自動化を支える公開モジュラーリポジトリ。",
    },
  },
  DESK_PHONE_CELENGAN: {
    challenge: {
      en: "Make shared household saving and daily expense logging calm and frictionless on mobile.",
      id: "Membuat pencatatan tabungan bersama dan pengeluaran harian terasa tenang dan cepat di ponsel.",
      ja: "共同貯金や日々の家計記録を、スマホ上で迷わず穏やかに続けられる体験にする。",
    },
    architecture: {
      en: "Next.js · TypeScript · Full-stack REST/DB · Mobile-first shared balance & budget UX",
      id: "Next.js · TypeScript · Full-stack REST/DB · UX saldo bersama & anggaran mobile-first",
      ja: "Next.js · TypeScript · フルスタック構成 · モバイル最適化された共有残高・予算UX",
    },
    outcome: {
      en: "Working private full-stack planner; walkthrough available inside the case study.",
      id: "Aplikasi perencana full-stack privat aktif; ringkasan lengkap tersedia di studi kasus.",
      ja: "稼働中の非公開フルスタックアプリ。詳細はケーススタディで確認可能。",
    },
  },
  DESK_WATCH_AMAZFIT: {
    challenge: {
      en: "Track both Jakarta (WIB) and Saitama (JST) at a glance with low-power wrist UI ideas.",
      id: "Memantau waktu Jakarta (WIB) dan Saitama (JST) sekilas dengan konsep UI pergelangan hemat daya.",
      ja: "ジャカルタ（WIB）と埼玉（JST）の時刻を、省電力なウェアラブルUIで一目で把握する。",
    },
    architecture: {
      en: "Zepp OS Concept · Live Intl.DateTimeFormat (WIB/JST) · Three.js canvas dial texture",
      id: "Konsep Zepp OS · Intl.DateTimeFormat live (WIB/JST) · Tekstur dial kanvas Three.js",
      ja: "Zepp OS構想 · Intl.DateTimeFormat同期表示 (WIB/JST) · Three.jsキャンバス文字盤",
    },
    outcome: {
      en: "Early active prototype mirrored live on the 3D watch dial in this studio.",
      id: "Prototipe awal aktif yang ditampilkan live pada jam 3D di studio ini.",
      ja: "本スタジオ内の3D文字盤へリアルタイム反映している初期プロトタイプ。",
    },
  },
};

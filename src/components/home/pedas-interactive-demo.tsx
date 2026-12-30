"use client";

import { AlertTriangle, ShieldAlert, ShieldCheck } from "lucide-react";
import { useState } from "react";
import type { Locale } from "@/i18n";

type DomainVerdict = "safe" | "suspicious" | "high-risk";

interface SampleDomain {
  id: string;
  domain: string;
  verdict: DomainVerdict;
  label: Record<Locale, string>;
  clues: Record<Locale, string[]>;
  explanation: Record<Locale, string>;
}

const SAMPLE_DOMAINS: readonly SampleDomain[] = [
  {
    id: "campus",
    domain: "unsada.ac.id",
    verdict: "safe",
    label: { en: "Likely Safe", id: "Cenderung Aman", ja: "安全傾向" },
    clues: {
      en: [".ac.id academic domain", "Short, clean name", "No spam keywords"],
      id: ["Domain kampus .ac.id", "Nama pendek & rapi", "Tanpa kata mencurigakan"],
      ja: ["教育機関向け .ac.id", "短く自然な名前", "不審な単語なし"],
    },
    explanation: {
      en: "Verified Indonesian university extension with ordinary character patterns.",
      id: "Ekstensi kampus resmi Indonesia dengan pola huruf yang normal dan pendek.",
      ja: "教育機関ドメインかつ文字パターンも自然で、リスク要因が見つかりません。",
    },
  },
  {
    id: "coffee",
    domain: "kopinusantara.co.id",
    verdict: "safe",
    label: { en: "Likely Safe", id: "Cenderung Aman", ja: "安全傾向" },
    clues: {
      en: [".co.id business domain", "Natural word spelling", "Zero random digits"],
      id: ["Domain usaha .co.id", "Ejaan kata wajar", "Tanpa angka acak"],
      ja: ["企業向け .co.id", "自然な単語構成", "不自然な数字なし"],
    },
    explanation: {
      en: "Registered .co.id commercial domain matching typical Indonesian brand naming.",
      id: "Domain bisnis .co.id dengan pola penamaan brand yang umum dipakai.",
      ja: "一般的な企業向けドメイン名の特徴に合致しています。",
    },
  },
  {
    id: "phish",
    domain: "verifikasi-akun-resmi-id.my.id",
    verdict: "suspicious",
    label: { en: "Suspicious", id: "Mencurigakan", ja: "要注意" },
    clues: {
      en: ["3 hyphens in domain name", "Urgency words: verifikasi, resmi", "Low-cost .my.id extension"],
      id: ["Ada 3 tanda hubung (-)", "Kata pancingan: verifikasi, resmi", "Ekstensi murah .my.id"],
      ja: ["ハイフン3個", "誘導語: verifikasi / resmi", ".my.id ドメイン"],
    },
    explanation: {
      en: "Imitates official account verification using multiple hyphens and urgent keywords.",
      id: "Meniru halaman verifikasi resmi lewat banyak tanda hubung dan kata yang bikin panik.",
      ja: "公式確認ページを装うハイフン多用・誘導語パターンに一致します。",
    },
  },
  {
    id: "gamble",
    domain: "slot88-gacor-vip.biz.id",
    verdict: "high-risk",
    label: { en: "High Risk", id: "Risiko Tinggi", ja: "高リスク" },
    clues: {
      en: ["Gambling n-grams: slot, gacor", "Digits glued to keyword (slot88)", "Burst-registered .biz.id pattern"],
      id: ["Pola kata judi: slot, gacor", "Angka nempel kata kunci (slot88)", "Pola domain .biz.id yang sering dipakai spam"],
      ja: ["賭博系語句: slot / gacor", "単語＋数字結合 (slot88)", ".biz.id 悪用傾向"],
    },
    explanation: {
      en: "Strong text and character n-gram signals frequently flagged in illegal gambling domains.",
      id: "Kombinasi kata dan pola karakter yang paling sering muncul di domain judi online.",
      ja: "違法賭博サイトで頻出する文字列特徴・n-gramパターンと強く一致します。",
    },
  },
];

const COPY: Record<
  Locale,
  { heading: string; note: string; tabAria: string; flow: string }
> = {
  en: {
    heading: "Try how the PeDaS .id domain check thinks",
    note: "Illustrative client-side example (real pipeline: Python · TF-IDF · LinearSVC + LightGBM · leak-free CV).",
    tabAria: "Sample .id domains",
    flow: "Input domain → Word & char clues → Combined model check",
  },
  id: {
    heading: "Coba lihat cara kerja klasifikasi domain .id",
    note: "Contoh interaktif sederhana (pipeline asli: Python · TF-IDF · LinearSVC + LightGBM · validasi tanpa bocor).",
    tabAria: "Contoh domain .id",
    flow: "Input domain → Cek pola huruf & kata → Gabungan prediksi model",
  },
  ja: {
    heading: ".idドメイン判定の考え方を試す",
    note: "動作イメージのデモです（実コード: Python · TF-IDF · LinearSVC + LightGBM · リーク防止CV）。",
    tabAria: "サンプル .id ドメイン",
    flow: "ドメイン入力 → 文字・単語の手がかり → 統合判定",
  },
};

export function PedasInteractiveDemo({ locale }: { locale: Locale }) {
  const [selectedId, setSelectedId] = useState<string>("gamble");
  const active = SAMPLE_DOMAINS.find((d) => d.id === selectedId) ?? SAMPLE_DOMAINS[0]!;
  const copy = COPY[locale];

  const badgeClass =
    active.verdict === "safe"
      ? "border-matcha/40 bg-matcha/12 text-matcha"
      : active.verdict === "suspicious"
        ? "border-camellia/40 bg-camellia/10 text-camellia"
        : "border-camellia bg-camellia/16 text-camellia";

  return (
    <div className="mt-5 rounded-xl border border-hairline bg-canvas/85 p-3.5 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[11px] font-semibold text-ink">{copy.heading}</p>
        <span className="font-mono text-[10px] text-muted">{copy.flow}</span>
      </div>

      <div
        role="tablist"
        aria-label={copy.tabAria}
        className="mt-3 flex flex-wrap gap-1.5"
      >
        {SAMPLE_DOMAINS.map((sample) => {
          const selected = sample.id === selectedId;
          return (
            <button
              key={sample.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setSelectedId(sample.id)}
              className={`craft-interactive min-h-[44px] cursor-pointer rounded-lg border px-2.5 font-mono text-[10.5px] ${
                selected
                  ? "border-matcha bg-matcha text-on-matcha font-semibold"
                  : "border-hairline bg-surface text-muted hover:border-matcha/50 hover:text-ink"
              }`}
            >
              {sample.domain}
            </button>
          );
        })}
      </div>

      <div className="mt-3 rounded-lg border border-hairline/90 bg-surface/80 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="break-all font-mono text-xs font-semibold text-ink">
            {active.domain}
          </span>
          <span className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold ${badgeClass}`}>
            {active.verdict === "safe" ? (
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            ) : active.verdict === "suspicious" ? (
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{active.label[locale]}</span>
          </span>
        </div>

        <ul className="mt-2.5 flex flex-wrap gap-1.5">
          {active.clues[locale].map((clue) => (
            <li
              key={clue}
              className="rounded-md border border-hairline bg-rail/60 px-2 py-0.5 font-mono text-[10px] text-ink/90"
            >
              {clue}
            </li>
          ))}
        </ul>

        <p aria-live="polite" className="mt-2 text-xs leading-relaxed text-muted">
          {active.explanation[locale]}
        </p>
      </div>

      <p className="mt-2 font-mono text-[10px] text-muted">{copy.note}</p>
    </div>
  );
}

"use client";

import { ArrowUpRight, Check, ChevronLeft, ChevronRight, Copy, FileText, Hand, Mail, PlusCircle, Watch, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { withDeskAssetVersion } from "@/components/desk/desk-asset-version";
import type { DeskPropSpec } from "@/components/desk/desk-props";
import {
  CELENGAN_SCREEN_TABS,
  type CelenganScreenTab,
  WATCH_SCREEN_MODES,
  type WatchScreenMode,
} from "@/components/desk/desk-screen-textures";
import { showSpatialToast } from "@/components/ui/spatial-toast";
import { useDialogFocusTrap } from "@/hooks/use-dialog-focus-trap";
import type { Locale } from "@/i18n";

export interface DeskPropDrawerProps {
  prop: DeskPropSpec | null;
  locale: Locale;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  tourPosition?: string;
  watchMode: WatchScreenMode;
  onChangeWatchMode: (mode: WatchScreenMode) => void;
  celenganTab: CelenganScreenTab;
  celenganBonus: number;
  onChangeCelenganTab: (tab: CelenganScreenTab) => void;
  onSimulateCelenganAdd: () => void;
  onTriggerSayHi: () => void;
}

const CONTACT_EMAIL = "abyannz2003@gmail.com";
const CELENGAN_BASE_BALANCE = 2_100_000;
const CELENGAN_SAVINGS_TARGET = 2_500_000;

function formatRupiah(amount: number): string {
  return `Rp ${Math.round(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
}

const WATCH_MODE_LABELS: Record<WatchScreenMode, Record<Locale, string>> = {
  awake: { en: "Awake", id: "Aktif", ja: "起動中" },
  sleepy: { en: "Sleepy", id: "Tidur", ja: "スリープ" },
  app: { en: "Zepp OS App", id: "Aplikasi Zepp OS", ja: "Zepp OS アプリ" },
  mic: { en: "Mic Test (WIP)", id: "Uji Mic (WIP)", ja: "マイク検証 (WIP)" },
};

const CELENGAN_TAB_LABELS: Record<CelenganScreenTab, Record<Locale, string>> = {
  dashboard: { en: "Dashboard", id: "Dasbor", ja: "ダッシュボード" },
  savings: { en: "Savings", id: "Tabungan", ja: "貯金" },
  record: { en: "Quick Log", id: "Catat Cepat", ja: "クイック記録" },
};

const DRAWER_COPY: Record<
  Locale,
  {
    closeLabel: string; detailsHeading: string; linksHeading: string; defaultCta: string;
    wipLabel: string; prev: string; next: string; tourLabel: string;
    proofHeading: string; challenge: string; architecture: string; outcome: string;
    copyEmail: string; copied: string; copyToast: string; openResume: string;
    watchModeHeading: string; watchPhotoTitle: string; watchPhotoAlt: string; watchPhotoCaption: string;
    celenganScreenHeading: string; celenganAddLabel: string; celenganSimulated: string;
    sayHiBtn: string;
    pedasPhotoTitle: string; pedasPhotoAlt: string; pedasPhotoCaption: string;
    pedasStageTitle: string; pedasStageAlt: string; pedasStageCaption: string;
    pedasTrophyTab: string; pedasStageTab: string;
  }
> = {
  en: {
    closeLabel: "Close inspector drawer", detailsHeading: "Key Notes", linksHeading: "Public Links",
    defaultCta: "Open Case Study", wipLabel: "Work in Progress", prev: "Prev", next: "Next",
    tourLabel: "Prop navigation", proofHeading: "Technical Summary",
    challenge: "Challenge", architecture: "Stack & Flow", outcome: "Outcome",
    copyEmail: "Copy email", copied: "Copied", copyToast: "abyannz2003@gmail.com copied",
    openResume: "Open Resume (A4)",
    watchModeHeading: "3D Watch Screen Mode",
    watchPhotoTitle: "Real Hardware Photo",
    watchPhotoAlt: "Amazfit Bip Max running custom Arisu watchface on Abyan's wrist",
    watchPhotoCaption: "Actual Amazfit Bip Max wrist build running the live Arisu watchface.",
    celenganScreenHeading: "3D Phone Preview",
    celenganAddLabel: "+Rp 50k",
    celenganSimulated: "Shared savings demo",
    sayHiBtn: "Say Hi to Arisu",
    pedasPhotoTitle: "Actual Trophy Photo",
    pedasPhotoAlt: "Marble stone plaque trophy for 1st Place National PeDaS 2026 APTIKOMFEST x PANDI",
    pedasPhotoCaption: "Actual marble/ceramic stone plaque, 1st Place National PeDaS 2026 (APTIKOMFEST × PANDI).",
    pedasStageTitle: "National Stage Moment",
    pedasStageAlt: "Universitas Darma Persada team on stage receiving 1st Place National at PeDaS 2026",
    pedasStageCaption: "Receiving 1st Place National on stage at Pesta Data Nasional (PeDaS) 2026.",
    pedasTrophyTab: "Marble Plaque",
    pedasStageTab: "Stage Photo",
  },
  id: {
    closeLabel: "Tutup panel", detailsHeading: "Catatan Utama", linksHeading: "Tautan Publik",
    defaultCta: "Buka Studi Kasus", wipLabel: "Sedang Dikerjakan", prev: "Sebelumnya", next: "Berikutnya",
    tourLabel: "Navigasi objek", proofHeading: "Ringkasan Teknis",
    challenge: "Masalah", architecture: "Arsitektur & Stack", outcome: "Hasil",
    copyEmail: "Salin email", copied: "Tersalin", copyToast: "abyannz2003@gmail.com disalin",
    openResume: "Buka CV (A4)",
    watchModeHeading: "Mode Layar Jam 3D",
    watchPhotoTitle: "Foto Perangkat Asli",
    watchPhotoAlt: "Foto Amazfit Bip Max menjalankan watchface Arisu di pergelangan tangan",
    watchPhotoCaption: "Foto asli Amazfit Bip Max yang menjalankan watchface Arisu.",
    celenganScreenHeading: "Pratinjau Layar HP 3D",
    celenganAddLabel: "+Rp 50rb",
    celenganSimulated: "Simulasi tabungan",
    sayHiBtn: "Sapa Arisu",
    pedasPhotoTitle: "Foto Plakat Asli",
    pedasPhotoAlt: "Plakat batu marmer/keramik Juara 1 Nasional PeDaS 2026 APTIKOMFEST x PANDI",
    pedasPhotoCaption: "Plakat batu marmer/keramik asli Juara 1 Nasional PeDaS 2026 (APTIKOMFEST × PANDI).",
    pedasStageTitle: "Momen Panggung Nasional",
    pedasStageAlt: "Tim Universitas Darma Persada di panggung penerimaan Juara 1 Nasional PeDaS 2026",
    pedasStageCaption: "Momen menerima Juara 1 Nasional di panggung Pesta Data Nasional (PeDaS) 2026.",
    pedasTrophyTab: "Plakat Asli",
    pedasStageTab: "Foto Panggung",
  },
  ja: {
    closeLabel: "パネルを閉じる", detailsHeading: "主なポイント", linksHeading: "公開リンク",
    defaultCta: "ケーススタディを見る", wipLabel: "開発中", prev: "前へ", next: "次へ",
    tourLabel: "項目ナビゲーション", proofHeading: "技術メモ",
    challenge: "課題", architecture: "構成・技術スタック", outcome: "成果",
    copyEmail: "メールをコピー", copied: "コピー済", copyToast: "abyannz2003@gmail.com をコピーしました",
    openResume: "履歴書 (A4) を開く",
    watchModeHeading: "3Dウォッチ画面モード",
    watchPhotoTitle: "実機写真",
    watchPhotoAlt: "手首でカスタムArisuウォッチフェイスを表示しているAmazfit Bip Maxの実機写真",
    watchPhotoCaption: "実際に手首で動作するAmazfit Bip Maxのカスタム文字盤ビルド。",
    celenganScreenHeading: "3Dスマホ画面プレビュー",
    celenganAddLabel: "+Rp 50k",
    celenganSimulated: "共同貯金デモ",
    sayHiBtn: "Arisuに挨拶する",
    pedasPhotoTitle: "実物トロフィー写真",
    pedasPhotoAlt: "PeDaS 2026 全国大会1位 APTIKOMFEST x PANDI の大理石・セラミック製記念盾",
    pedasPhotoCaption: "実物の大理石・セラミック製記念盾 — PeDaS 2026 全国1位（APTIKOMFEST × PANDI）。",
    pedasStageTitle: "全国表彰ステージ",
    pedasStageAlt: "PeDaS 2026 全国第1位表彰式のステージ写真",
    pedasStageCaption: "Pesta Data Nasional（PeDaS）2026 全国第1位表彰式の写真。",
    pedasTrophyTab: "記念盾",
    pedasStageTab: "表彰式写真",
  },
};

export function DeskPropDrawer({
  prop, locale, onClose, onPrev, onNext, tourPosition,
  watchMode, onChangeWatchMode,
  celenganTab, celenganBonus, onChangeCelenganTab, onSimulateCelenganAdd,
  onTriggerSayHi,
}: DeskPropDrawerProps) {
  const drawerRef = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const [copied, setCopied] = useState(false);
  const [pedasPhoto, setPedasPhoto] = useState<"stage" | "trophy">("stage");
  const isOpen = prop !== null;
  const copy = DRAWER_COPY[locale];

  useDialogFocusTrap(drawerRef, isOpen, { initialFocusRef: closeButtonRef });

  useEffect(() => {
    setCopied(false);
  }, [isOpen, prop?.id]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === "Escape") onClose();
      else if (event.key === "ArrowLeft" && onPrev) { event.preventDefault(); onPrev(); }
      else if (event.key === "ArrowRight" && onNext) { event.preventDefault(); onNext(); }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose, onNext, onPrev]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
    } catch {
      const area = document.createElement("textarea");
      area.value = CONTACT_EMAIL;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      document.body.removeChild(area);
    }
    setCopied(true);
    showSpatialToast(copy.copyToast);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const bullets = prop ? prop.bullets[locale] : [];
  const primaryHref = prop?.primaryHref ? prop.primaryHref(locale) : null;
  const primaryLabel = prop?.primaryCta ? prop.primaryCta[locale] : copy.defaultCta;
  const wipNotice = prop?.wipNotice ? prop.wipNotice[locale] : null;
  const externalLinks = prop?.externalLinks ?? [];
  const showContactUtility = prop?.id === "DESK_FIGURINE_ARISU" || prop?.id === "DESK_NOTEBOOK_CV";
  const hasFooterNav = Boolean(onPrev && onNext);
  const celenganPct = Math.min(100, Math.round((celenganBonus / CELENGAN_SAVINGS_TARGET) * 100));

  return (
    <div
      className={`fixed inset-0 z-40 flex items-end justify-center md:items-stretch md:justify-end ${
        isOpen ? "pointer-events-auto" : "pointer-events-none"
      }`}
      aria-hidden={!isOpen}
    >
      {/* Transparent click-outside layer so the 3D prop on the left third stays completely bright & unobstructed */}
      <div
        aria-hidden="true"
        onClick={isOpen ? onClose : undefined}
        className={`absolute inset-0 bg-transparent transition-opacity duration-200 ${isOpen ? "opacity-100" : "opacity-0"}`}
      />

      <aside
        ref={drawerRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="desk-prop-drawer-title"
        style={{ transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)" }}
        className={`relative z-10 flex max-h-[62dvh] w-full flex-col rounded-t-2xl border-t border-[var(--desk-border)] bg-[var(--desk-panel)] text-[var(--desk-ink)] backdrop-blur-md transition-transform duration-300 md:h-dvh md:max-h-dvh md:max-w-[440px] md:rounded-none md:border-t-0 md:border-l ${
          isOpen ? "translate-y-0 md:translate-x-0" : "translate-y-full md:translate-x-full md:translate-y-0"
        }`}
      >
        {/* Mobile grab handle indicator */}
        <div className="flex justify-center pt-2.5 md:hidden" aria-hidden="true">
          <span className="h-1 w-10 rounded-full bg-[var(--desk-border)]" />
        </div>

        {prop ? (
          <>
            <header className="flex items-start justify-between gap-4 border-b border-[var(--desk-border)] px-4 py-3 sm:px-6 sm:py-4">
              <div className="min-w-0">
                <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[var(--desk-matcha)]">
                  {prop.badge[locale]}
                </p>
                <h2 id="desk-prop-drawer-title" className="mt-1.5 font-display text-2xl leading-tight tracking-[-0.02em] text-[var(--desk-ink)]">
                  {prop.title[locale]}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[var(--desk-muted)] sm:text-sm">{prop.subtitle[locale]}</p>
              </div>
              <button
                ref={closeButtonRef} type="button" onClick={onClose} aria-label={copy.closeLabel}
                className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full border border-[var(--desk-border)] text-[var(--desk-ink)] transition-colors duration-150 hover:border-[var(--desk-matcha)] hover:text-[var(--desk-matcha)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </header>

            <div className="desk-scrollbar flex-1 overflow-y-auto px-4 py-3.5 sm:px-6 sm:py-5">
              <p className="text-sm leading-relaxed text-[var(--desk-ink)]/92">{prop.description[locale]}</p>

              {/* AMAZFIT BIP MAX: 4-Mode Screen Switcher + Actual Wrist Photo Proof */}
              {prop.id === "DESK_WATCH_AMAZFIT" ? (
                <section className="mt-4 space-y-3 rounded-xl border border-[var(--desk-border)] bg-[var(--desk-surface)]/45 p-3.5">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--desk-matcha)]">
                    <Watch className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{copy.watchModeHeading}</span>
                  </div>
                  <div role="group" aria-label={copy.watchModeHeading} className="grid grid-cols-2 gap-1.5">
                    {WATCH_SCREEN_MODES.map((mode) => {
                      const active = watchMode === mode;
                      return (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => onChangeWatchMode(mode)}
                          aria-pressed={active}
                          className={`inline-flex min-h-[44px] items-center justify-center rounded-lg border px-2.5 text-center font-mono text-[11px] leading-tight transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)] ${
                            active
                              ? "border-[var(--desk-matcha)] bg-[var(--desk-matcha)] font-medium text-[var(--desk-on-matcha)]"
                              : "border-[var(--desk-border)] bg-[var(--desk-panel)]/70 text-[var(--desk-ink)] hover:border-[var(--desk-matcha)]"
                          }`}
                        >
                          {WATCH_MODE_LABELS[mode][locale]}
                        </button>
                      );
                    })}
                  </div>
                  <figure className="overflow-hidden rounded-lg border border-[var(--desk-border)] bg-[var(--desk-bg)]/75">
                    <Image
                      src={withDeskAssetVersion("/textures/desk/watch-actual-wrist.webp")}
                      alt={copy.watchPhotoAlt}
                      width={560}
                      height={620}
                      loading="eager"
                      decoding="sync"
                      className="h-52 w-full object-contain"
                    />
                    <figcaption className="border-t border-[var(--desk-border)] px-3 py-2 text-[11px] leading-snug text-[var(--desk-muted)]">
                      <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--desk-matcha)]">{copy.watchPhotoTitle} · </span>
                      {copy.watchPhotoCaption}
                    </figcaption>
                  </figure>
                </section>
              ) : null}

              {/* CELENGANKITA: 3-Screen Tab Switcher + Interactive +Rp 50rb Quick Log Simulation */}
              {prop.id === "DESK_PHONE_CELENGAN" ? (
                <section className="mt-4 space-y-3 rounded-xl border border-[var(--desk-border)] bg-[var(--desk-surface)]/45 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--desk-matcha)]">
                      {copy.celenganScreenHeading}
                    </span>
                    <span className="font-mono text-[11px] font-tabular text-[var(--desk-ink)]">
                      {formatRupiah(CELENGAN_BASE_BALANCE + celenganBonus)}
                    </span>
                  </div>
                  <div role="tablist" aria-label={copy.celenganScreenHeading} className="grid grid-cols-3 gap-1.5">
                    {CELENGAN_SCREEN_TABS.map((tab) => {
                      const active = celenganTab === tab;
                      return (
                        <button
                          key={tab}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => onChangeCelenganTab(tab)}
                          className={`inline-flex min-h-[44px] items-center justify-center rounded-lg border px-2 text-center font-mono text-[11px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)] ${
                            active
                              ? "border-[var(--desk-matcha)] bg-[var(--desk-matcha)] font-medium text-[var(--desk-on-matcha)]"
                              : "border-[var(--desk-border)] bg-[var(--desk-panel)]/70 text-[var(--desk-ink)] hover:border-[var(--desk-matcha)]"
                          }`}
                        >
                          {CELENGAN_TAB_LABELS[tab][locale]}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex items-center justify-between gap-3 rounded-lg border border-[var(--desk-border)] bg-[var(--desk-panel)]/65 px-3 py-2">
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--desk-muted)]">{copy.celenganSimulated}</p>
                      <p className="font-mono text-xs font-medium font-tabular text-[var(--desk-ink)]">
                        {formatRupiah(celenganBonus)} / {formatRupiah(CELENGAN_SAVINGS_TARGET)} ({celenganPct}%)
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onSimulateCelenganAdd}
                      className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full bg-[var(--desk-matcha)] px-3.5 font-mono text-xs font-semibold text-[var(--desk-on-matcha)] transition-opacity duration-150 hover:opacity-92 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)]"
                    >
                      <PlusCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{copy.celenganAddLabel}</span>
                    </button>
                  </div>
                </section>
              ) : null}

              {/* PEDAS 2026: Stage Photo & Marble Trophy Toggle */}
              {prop.id === "DESK_PLAQUE_PEDAS" ? (
                <section className="mt-4 space-y-2.5">
                  <div className="grid grid-cols-2 gap-1.5 rounded-full border border-[var(--desk-border)] bg-[var(--desk-surface)]/45 p-1">
                    {(["stage", "trophy"] as const).map((key) => {
                      const active = pedasPhoto === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setPedasPhoto(key)}
                          className={`inline-flex min-h-[44px] items-center justify-center rounded-full font-mono text-[11px] font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)] ${
                            active
                              ? "bg-[var(--desk-matcha)] text-[var(--desk-on-matcha)]"
                              : "text-[var(--desk-muted)] hover:text-[var(--desk-ink)]"
                          }`}
                        >
                          {key === "stage" ? copy.pedasStageTab : copy.pedasTrophyTab}
                        </button>
                      );
                    })}
                  </div>
                  <figure className="overflow-hidden rounded-xl border border-[var(--desk-border)] bg-[var(--desk-bg)]/75">
                    <Image
                      src={withDeskAssetVersion(pedasPhoto === "stage" ? "/archive/pedas-2026-stage.webp" : "/textures/desk/pedas-trophy-actual.webp")}
                      alt={pedasPhoto === "stage" ? copy.pedasStageAlt : copy.pedasPhotoAlt}
                      width={520}
                      height={620}
                      loading="eager"
                      decoding="sync"
                      className="h-56 w-full object-contain"
                    />
                    <figcaption className="border-t border-[var(--desk-border)] px-3.5 py-2.5 text-xs leading-snug text-[var(--desk-muted)]">
                      <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--desk-matcha)]">
                        {pedasPhoto === "stage" ? copy.pedasStageTitle : copy.pedasPhotoTitle} ·{" "}
                      </span>
                      {pedasPhoto === "stage" ? copy.pedasStageCaption : copy.pedasPhotoCaption}
                    </figcaption>
                  </figure>
                </section>
              ) : null}

              {wipNotice ? (
                <div className="mt-4 rounded-xl border border-[var(--desk-border)] bg-[var(--desk-surface)]/55 px-4 py-3">
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--desk-matcha)]">{copy.wipLabel}</p>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--desk-ink)]">{wipNotice}</p>
                </div>
              ) : null}

              {prop.proof ? (
                <section className="mt-5 rounded-xl border border-[var(--desk-border)] bg-[var(--desk-surface)]/35 p-4">
                  <h3 className="mb-3 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--desk-matcha)]">{copy.proofHeading}</h3>
                  <dl className="space-y-2.5 text-xs leading-relaxed">
                    <div className="border-b border-[var(--desk-border)] pb-2.5">
                      <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--desk-muted)]">{copy.challenge}</dt>
                      <dd className="mt-0.5 text-[var(--desk-ink)]">{prop.proof.challenge[locale]}</dd>
                    </div>
                    <div className="border-b border-[var(--desk-border)] pb-2.5">
                      <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--desk-muted)]">{copy.architecture}</dt>
                      <dd className="mt-0.5 text-[var(--desk-ink)]">{prop.proof.architecture[locale]}</dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--desk-muted)]">{copy.outcome}</dt>
                      <dd className="mt-0.5 text-[var(--desk-ink)]">{prop.proof.outcome[locale]}</dd>
                    </div>
                  </dl>
                </section>
              ) : null}

              {showContactUtility ? (
                <section className="mt-5 flex flex-col gap-2">
                  {prop.id === "DESK_FIGURINE_ARISU" ? (
                    <button
                      type="button"
                      onClick={onTriggerSayHi}
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--desk-matcha)] px-4 text-xs font-semibold text-[var(--desk-on-matcha)] transition-opacity duration-150 hover:opacity-92 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)]"
                    >
                      <Hand className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{copy.sayHiBtn}</span>
                    </button>
                  ) : null}
                  <button
                    type="button" onClick={() => void handleCopyEmail()}
                    className="inline-flex min-h-[44px] w-full items-center justify-between rounded-xl border border-[var(--desk-border)] bg-[var(--desk-surface)]/45 px-4 text-xs font-medium text-[var(--desk-ink)] transition-colors duration-150 hover:border-[var(--desk-matcha)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)]"
                  >
                    <span className="inline-flex items-center gap-2 font-mono"><Mail className="h-3.5 w-3.5 text-[var(--desk-matcha)]" aria-hidden="true" />{CONTACT_EMAIL}</span>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--desk-matcha)]">
                      {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                      {copied ? copy.copied : copy.copyEmail}
                    </span>
                  </button>
                  {prop.id === "DESK_FIGURINE_ARISU" ? (
                    <Link
                      href={`/${locale}/resume`} onClick={onClose}
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[var(--desk-border)] px-4 text-xs font-medium text-[var(--desk-ink)] transition-colors duration-150 hover:border-[var(--desk-matcha)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)]"
                    >
                      <FileText className="h-3.5 w-3.5 text-[var(--desk-matcha)]" aria-hidden="true" />
                      <span>{copy.openResume}</span>
                    </Link>
                  ) : null}
                </section>
              ) : null}

              {bullets.length > 0 && !prop.proof ? (
                <section className="mt-5">
                  <h3 className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--desk-muted)]">{copy.detailsHeading}</h3>
                  <ul className="mt-2.5 divide-y divide-[var(--desk-border)] border-t border-b border-[var(--desk-border)]">
                    {bullets.map((b, i) => (
                      <li key={`${prop.id}-${i}`} className="py-2.5 text-xs leading-relaxed text-[var(--desk-ink)]/92 sm:text-sm">{b}</li>
                    ))}
                  </ul>
                </section>
              ) : null}

              {externalLinks.length > 0 ? (
                <section className="mt-5">
                  <h3 className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--desk-muted)]">{copy.linksHeading}</h3>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {externalLinks.map((link) => {
                      const isInternal = link.url.startsWith("/");
                      return (
                        <a
                          key={link.url}
                          href={link.url}
                          {...(isInternal ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--desk-border)] px-3.5 font-mono text-[11px] text-[var(--desk-ink)] transition-colors duration-150 hover:border-[var(--desk-matcha)] hover:text-[var(--desk-matcha)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)]"
                        >
                          <span>{link.label}</span><ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        </a>
                      );
                    })}
                  </div>
                </section>
              ) : null}
            </div>

            {primaryHref || hasFooterNav ? (
              <footer className="flex flex-col gap-2.5 border-t border-[var(--desk-border)] px-4 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-3.5">
                {primaryHref ? (
                  <Link
                    href={primaryHref} onClick={onClose}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[var(--desk-matcha)] px-5 text-sm font-medium text-[var(--desk-on-matcha)] transition-opacity duration-150 hover:opacity-92 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)]"
                  >
                    <span>{primaryLabel}</span><ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </Link>
                ) : null}
                {hasFooterNav ? (
                  <nav aria-label={copy.tourLabel} className="flex items-center justify-between gap-2">
                    <button type="button" onClick={onPrev} className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-[var(--desk-border)] px-3.5 text-xs font-medium text-[var(--desk-ink)] transition-colors duration-150 hover:border-[var(--desk-matcha)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)]">
                      <ChevronLeft className="h-4 w-4 shrink-0" aria-hidden="true" /><span>{copy.prev}</span>
                    </button>
                    {tourPosition ? <span className="font-mono font-tabular text-[11px] text-[var(--desk-muted)]">{tourPosition}</span> : null}
                    <button type="button" onClick={onNext} className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-[var(--desk-border)] px-3.5 text-xs font-medium text-[var(--desk-ink)] transition-colors duration-150 hover:border-[var(--desk-matcha)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)]">
                      <span>{copy.next}</span><ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </button>
                  </nav>
                ) : null}
              </footer>
            ) : null}
          </>
        ) : null}
      </aside>
    </div>
  );
}

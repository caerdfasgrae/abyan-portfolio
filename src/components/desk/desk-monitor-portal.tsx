"use client";

import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  Briefcase,
  Check,
  Copy,
  FileText,
  FolderKanban,
  GitBranch,
  GraduationCap,
  Layers,
  Terminal,
  User,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { showSpatialToast } from "@/components/ui/spatial-toast";
import { getDictionary, type Locale } from "@/i18n";

export type MonitorTabId = "overview" | "projects" | "arisu" | "career";

export interface DeskMonitorPortalProps {
  open: boolean;
  locale: Locale;
  isDark: boolean;
  onClose: () => void;
  onSelectOtherProp?: (id: "DESK_PHONE_CELENGAN" | "DESK_WATCH_AMAZFIT" | "DESK_PLAQUE_PEDAS") => void;
}

const CONTACT_EMAIL = "abyannz2003@gmail.com";

const PORTAL_COPY: Record<
  Locale,
  {
    backDesk: string;
    openLite: string;
    openResume: string;
    tabOverview: string;
    tabProjects: string;
    tabArisu: string;
    tabCareer: string;
    roleTag: string;
    copyEmail: string;
    copied: string;
    copyToast: string;
    inspect3dPhone: string;
    inspect3dWatch: string;
    inspect3dTrophy: string;
    readCaseStudy: string;
    liveGraphHint: string;
    escHint: string;
  }
> = {
  en: {
    backDesk: "Back to 3D Desk",
    openLite: "Lite View",
    openResume: "Resume (A4)",
    tabOverview: "Overview",
    tabProjects: "Projects",
    tabArisu: "Arisu Graph",
    tabCareer: "Honors & Career",
    roleTag: "Software & AI Systems Engineer · Jakarta ↔ Saitama",
    copyEmail: "Copy Email",
    copied: "Copied",
    copyToast: "abyannz2003@gmail.com copied",
    inspect3dPhone: "Inspect 3D Phone",
    inspect3dWatch: "Inspect 3D Watch",
    inspect3dTrophy: "Inspect Trophy",
    readCaseStudy: "Case Study",
    liveGraphHint: "Select any MCP node to inspect local-first orchestration details.",
    escHint: "Press Esc to return to 3D Desk",
  },
  id: {
    backDesk: "Kembali ke Meja 3D",
    openLite: "Mode Ringan",
    openResume: "Resume (A4)",
    tabOverview: "Ringkasan",
    tabProjects: "Proyek",
    tabArisu: "Graf Arisu",
    tabCareer: "Prestasi & Karier",
    roleTag: "Software & AI Systems Engineer · Jakarta ↔ Saitama",
    copyEmail: "Salin Email",
    copied: "Tersalin",
    copyToast: "abyannz2003@gmail.com disalin",
    inspect3dPhone: "Lihat HP 3D",
    inspect3dWatch: "Lihat Jam 3D",
    inspect3dTrophy: "Lihat Plakat 3D",
    readCaseStudy: "Studi Kasus",
    liveGraphHint: "Pilih node MCP untuk melihat detail orkestrasi local-first.",
    escHint: "Tekan Esc untuk kembali ke Meja 3D",
  },
  ja: {
    backDesk: "3Dデスクへ戻る",
    openLite: "ライト版",
    openResume: "レジュメ (A4)",
    tabOverview: "概要",
    tabProjects: "プロジェクト",
    tabArisu: "Arisu グラフ",
    tabCareer: "受賞・経歴",
    roleTag: "ソフトウェア & AI システムエンジニア · 東京・埼玉 ↔ ジャカルタ",
    copyEmail: "メールをコピー",
    copied: "コピー済",
    copyToast: "abyannz2003@gmail.com をコピーしました",
    inspect3dPhone: "3Dスマホを見る",
    inspect3dWatch: "3Dウォッチを見る",
    inspect3dTrophy: "トロフィーを見る",
    readCaseStudy: "ケーススタディ",
    liveGraphHint: "ノードを選択するとローカルMCPの連携構成を確認できます。",
    escHint: "Escキーで3Dデスクへ戻ります",
  },
};

const MCP_NODES = [
  {
    id: "computer-use",
    name: "arisu-computer-use",
    status: "READY · SOCK",
    accent: "#7fa67e",
    stack: "Python · Win32/UIA · Chrome CDP · Arisu Lens",
    summary: "Local-first MCP server bridging LLMs with deterministic desktop control, HUD safety gates, and zero-credit web reading.",
    cmd: "$ arisu-mcp start --local\n✓ bridge: unix://arisu.sock ready\n✓ guardrails: confirm-gate + STOP <150ms active",
    repo: "https://github.com/caerdfasgrae/arisu-computer-use",
  },
  {
    id: "arisu-flow",
    name: "arisu-flow",
    status: "ACTIVE · DAG",
    accent: "#a3bda2",
    stack: "YAML DAG · Notification Dispatch · Cron/Radar",
    summary: "Lightweight local workflow orchestration engine for multi-step agent runs, release radar checks, and instant alerts.",
    cmd: "$ arisu flow run study-sync\n✓ nodes: [computer-use] → [arisu-flow]\n✓ dispatch: Telegram + HTML Digest OK",
    repo: "https://github.com/caerdfasgrae/arisu-flow",
  },
  {
    id: "watch-sync",
    name: "bip-max-companion",
    status: "WIP · ZEPP OS",
    accent: "#e8b468",
    stack: "Zepp OS · BLE Bridge · Raw Opus Mic Test",
    summary: "Custom Amazfit Bip Max watchface and experimental companion bridge linking wrist telemetry with local Arisu workflows.",
    cmd: "$ zeus preview --target bip-max\n◐ mic-bridge: raw Opus frame test (WIP)\n✓ watchface: awake/sleepy state synced",
    repo: "https://github.com/caerdfasgrae/arisu-computer-use",
  },
] as const;

export function DeskMonitorPortal({
  open,
  locale,
  onClose,
  onSelectOtherProp,
}: DeskMonitorPortalProps) {
  const [tab, setTab] = useState<MonitorTabId>("overview");
  const [activeNodeId, setActiveNodeId] = useState<(typeof MCP_NODES)[number]["id"]>("computer-use");
  const [copied, setCopied] = useState(false);

  const dict = getDictionary(locale);
  const copy = PORTAL_COPY[locale];
  const activeNode = MCP_NODES.find((n) => n.id === activeNodeId) ?? MCP_NODES[0];

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
    } catch {
      // ignore clipboard restrictions
    }
    setCopied(true);
    showSpatialToast(copy.copyToast);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Abyan Portfolio Monitor"
      className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-[#060908]/55 p-2 backdrop-blur-[3px] transition-opacity duration-200 sm:p-6 md:p-8"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex h-[min(90dvh,720px)] w-[min(96vw,1060px)] flex-col overflow-hidden rounded-2xl border border-[#7fa67e]/35 bg-[#0c1411]/95 text-[#e8f0eb] shadow-[0_28px_90px_rgba(0,0,0,0.72),0_0_0_1px_rgba(255,184,107,0.12)]">
        {/* Monitor OS Window Chrome */}
        <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#111c17] px-3 py-2.5 sm:px-4">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <div className="hidden items-center gap-1.5 sm:flex" aria-hidden="true">
              <button
                type="button"
                onClick={onClose}
                aria-label={copy.backDesk}
                className="h-3 w-3 rounded-full bg-[#e56b6f] transition-transform hover:scale-110"
              />
              <span className="h-3 w-3 rounded-full bg-[#f2b866]" />
              <span className="h-3 w-3 rounded-full bg-[#6dc294]" />
            </div>
            <span className="truncate font-mono text-xs font-semibold tracking-wide text-[#cfe2d6]">
              abyan.studio
            </span>
            <span className="hidden rounded-full border border-[#7fa67e]/30 bg-[#7fa67e]/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#98c796] sm:inline-flex">
              ● PORTFOLIO OS
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Link
              href={`/${locale}`}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 text-[11px] font-medium text-[#d4e0d8] transition-colors hover:border-[#7fa67e]/50 hover:text-white sm:gap-1.5 sm:px-3 sm:text-xs"
            >
              <span>{copy.openLite}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              href={`/${locale}/resume`}
              className="hidden min-h-[36px] items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 text-xs font-medium text-[#d4e0d8] transition-colors hover:border-[#7fa67e]/50 hover:text-white sm:inline-flex"
            >
              <FileText className="h-3.5 w-3.5 text-[#7fa67e]" aria-hidden="true" />
              <span>{copy.openResume}</span>
            </Link>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-[#7fa67e] px-2.5 text-[11px] font-semibold text-[#0c1612] transition-opacity hover:opacity-90 sm:gap-1.5 sm:px-3 sm:text-xs"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="sm:hidden">3D</span>
              <span className="hidden sm:inline">{copy.backDesk}</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div
          role="tablist"
          aria-label="Portfolio Monitor Sections"
          className="grid grid-cols-2 gap-1.5 border-b border-white/10 bg-[#0e1814] px-3 py-2 sm:flex sm:items-center sm:gap-1.5 sm:px-4"
        >
          {([
            { id: "overview", label: copy.tabOverview, icon: User },
            { id: "projects", label: copy.tabProjects, icon: FolderKanban },
            { id: "arisu", label: copy.tabArisu, icon: Terminal },
            { id: "career", label: copy.tabCareer, icon: Award },
          ] as const).map(({ id, label, icon: Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setTab(id)}
                className={`inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-lg px-2.5 text-[11.5px] font-medium transition-colors sm:justify-start sm:gap-2 sm:px-3.5 sm:text-xs ${
                  active
                    ? "border border-[#7fa67e]/45 bg-[#7fa67e]/20 text-[#edf6f1]"
                    : "border border-transparent text-[#96ada0] hover:bg-white/5 hover:text-[#dce9e1]"
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </div>

        {/* Scrollable Portfolio Viewport */}
        <div className="desk-scrollbar flex-1 overflow-y-auto px-4 py-4 sm:px-7 sm:py-6">
          {tab === "overview" && (
            <div className="space-y-6">
              <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
                <div className="space-y-4">
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#8ec18d]">
                    {copy.roleTag}
                  </p>
                  <h2 className="font-display text-2xl font-medium leading-tight tracking-tight text-white sm:text-3xl">
                    {dict.hero.headline}
                  </h2>
                  <p className="text-sm leading-relaxed text-[#b2c4b9]">
                    {dict.hero.subheadline}
                  </p>

                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setTab("projects")}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#7fa67e] px-4 text-xs font-semibold text-[#0c1612] transition-opacity hover:opacity-90"
                    >
                      <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{copy.tabProjects}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 text-xs font-medium text-[#e4eee8] transition-colors hover:border-[#7fa67e]/60"
                    >
                      {copied ? (
                        <Check className="h-3.5 w-3.5 text-[#7fa67e]" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5 text-[#9bb3a4]" aria-hidden="true" />
                      )}
                      <span>{copied ? copy.copied : copy.copyEmail}</span>
                    </button>
                    <Link
                      href={`/${locale}/resume`}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 text-xs font-medium text-[#e4eee8] transition-colors hover:border-[#7fa67e]/60"
                    >
                      <FileText className="h-3.5 w-3.5 text-[#7fa67e]" aria-hidden="true" />
                      <span>{copy.openResume}</span>
                    </Link>
                  </div>
                </div>

                {/* Quick Metrics + Jump to 3D Props */}
                <div className="grid gap-3">
                  <div className="rounded-xl border border-[#ffb86b]/25 bg-[#161f1b] p-4">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[#ffb86b]">
                        01 · National Honor
                      </span>
                      {onSelectOtherProp && (
                        <button
                          type="button"
                          onClick={() => onSelectOtherProp("DESK_PLAQUE_PEDAS")}
                          className="font-mono text-[10px] text-[#98c796] underline-offset-2 hover:underline"
                        >
                          {copy.inspect3dTrophy} ↗
                        </button>
                      )}
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-white">
                      {dict.honors.pedasHeadline}
                    </p>
                    <p className="mt-0.5 text-xs text-[#9cb0a4]">{dict.honors.pedasSubtitle}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-white/10 bg-[#121c18] p-3.5">
                      <span className="font-mono text-[10px] uppercase text-[#7fa67e]">
                        02 · Enterprise
                      </span>
                      <p className="mt-1 text-xs font-semibold text-white">PT Softem</p>
                      <p className="mt-0.5 text-[11px] text-[#9cb0a4]">
                        Java Spring Boot · JP System QA
                      </p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-[#121c18] p-3.5">
                      <span className="font-mono text-[10px] uppercase text-[#7fa67e]">
                        03 · Education
                      </span>
                      <p className="mt-1 text-xs font-semibold text-white">GPA 3.83 / 4.00</p>
                      <p className="mt-0.5 text-[11px] text-[#9cb0a4]">
                        Universitas Darma Persada
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Compact Featured Strip */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-[#111b17] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#7fa67e]">
                      Full-Stack PWA · OCR
                    </span>
                    <Link
                      href={`/${locale}/work/celengankita`}
                      className="inline-flex items-center gap-1 font-mono text-[11px] text-[#98c796] hover:underline"
                    >
                      {copy.readCaseStudy} <ArrowUpRight className="h-3 w-3" />
                    </Link>
                  </div>
                  <h3 className="mt-1 text-base font-semibold text-white">CelenganKita</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#a8bbb0]">
                    Shared household finance planner with collaborative savings goals, receipt OCR scanning, and real-time multi-device sync.
                  </p>
                  {onSelectOtherProp && (
                    <button
                      type="button"
                      onClick={() => onSelectOtherProp("DESK_PHONE_CELENGAN")}
                      className="mt-3 inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 font-mono text-[10px] text-[#cfe2d6] hover:border-[#7fa67e]/50"
                    >
                      {copy.inspect3dPhone} ↗
                    </button>
                  )}
                </div>

                <div className="rounded-xl border border-white/10 bg-[#111b17] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#ffb86b]">
                      Local-First AI · MCP
                    </span>
                    <Link
                      href={`/${locale}/work/arisu-ai`}
                      className="inline-flex items-center gap-1 font-mono text-[11px] text-[#98c796] hover:underline"
                    >
                      {copy.readCaseStudy} <ArrowUpRight className="h-3 w-3" />
                    </Link>
                  </div>
                  <h3 className="mt-1 text-base font-semibold text-white">Arisu AI Ecosystem</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#a8bbb0]">
                    Modular MCP desktop automation (`arisu-computer-use`), zero-credit web reader (`Arisu Lens`), DAG flows (`arisu-flow`), and Zepp OS companion.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setTab("arisu")}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#7fa67e]/35 bg-[#7fa67e]/15 px-2.5 py-1.5 font-mono text-[10px] text-[#d6ebd5] hover:bg-[#7fa67e]/25"
                    >
                      <Terminal className="h-3 w-3" /> {copy.tabArisu}
                    </button>
                    {onSelectOtherProp && (
                      <button
                        type="button"
                        onClick={() => onSelectOtherProp("DESK_WATCH_AMAZFIT")}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 font-mono text-[10px] text-[#cfe2d6] hover:border-[#7fa67e]/50"
                      >
                        {copy.inspect3dWatch} ↗
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === "projects" && (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#111b17] p-5">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#7fa67e]">
                      01 · Featured System
                    </span>
                    <h3 className="mt-1.5 text-lg font-semibold text-white">CelenganKita</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#acc0b4]">
                      Full-stack shared finance & savings PWA engineered for couples and households with instant OCR receipt logging and budget goals.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {["Next.js", "TypeScript", "Supabase", "OCR", "PWA"].map((t) => (
                        <span
                          key={t}
                          className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-[#c3d6ca]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-2">
                    <Link
                      href={`/${locale}/work/celengankita`}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#7fa67e] px-3.5 text-xs font-semibold text-[#0c1612]"
                    >
                      {copy.readCaseStudy} <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                    {onSelectOtherProp && (
                      <button
                        type="button"
                        onClick={() => onSelectOtherProp("DESK_PHONE_CELENGAN")}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/15 px-3 text-xs text-[#d6e4dc] hover:border-[#7fa67e]"
                      >
                        {copy.inspect3dPhone}
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#111b17] p-5">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#ffb86b]">
                      02 · Featured System
                    </span>
                    <h3 className="mt-1.5 text-lg font-semibold text-white">Arisu AI Ecosystem</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#acc0b4]">
                      Open-source MCP desktop automation suite with Win32 UIA/CDP smart-switch routing, confirm-gate safety HUD, and YAML DAG workflow engine.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {["Python", "MCP Server", "Chrome CDP", "YAML DAG", "Zepp OS"].map((t) => (
                        <span
                          key={t}
                          className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-[#c3d6ca]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Link
                      href={`/${locale}/work/arisu-ai`}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#7fa67e] px-3.5 text-xs font-semibold text-[#0c1612]"
                    >
                      {copy.readCaseStudy} <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                    <a
                      href="https://github.com/caerdfasgrae/arisu-computer-use"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/15 px-3 text-xs text-[#d6e4dc] hover:border-[#7fa67e]"
                    >
                      GitHub <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="mb-2.5 font-mono text-[11px] uppercase tracking-wider text-[#8ea598]">
                  {dict.work.archiveTitle}
                </h4>
                <div className="grid gap-3 sm:grid-cols-2">
                  {dict.work.archiveItems.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-white/10 bg-[#101915] p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] text-[#7fa67e]">
                          {item.indexNumber} · {item.year}
                        </span>
                        <span className="rounded-full border border-white/10 px-2 py-0.5 font-mono text-[10px] text-[#9bb3a5]">
                          {item.badge}
                        </span>
                      </div>
                      <h5 className="mt-1 text-sm font-semibold text-white">{item.title}</h5>
                      <p className="mt-1 text-xs leading-relaxed text-[#9fb2a7]">{item.summary}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === "arisu" && (
            <div className="grid gap-4 lg:grid-cols-[270px_1fr]">
              <div className="space-y-2.5 rounded-xl border border-[#7fa67e]/25 bg-[#0f1a16] p-4">
                <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#7fa67e]">
                  <GitBranch className="h-3.5 w-3.5" />
                  <span>MCP Node Graph</span>
                </div>
                <p className="text-[11px] text-[#8fa79a]">{copy.liveGraphHint}</p>
                <div className="space-y-2 pt-1">
                  {MCP_NODES.map((node) => {
                    const selected = node.id === activeNode.id;
                    return (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() => setActiveNodeId(node.id)}
                        className={`flex w-full items-start gap-2.5 rounded-lg border p-3 text-left transition-colors ${
                          selected
                            ? "border-[#7fa67e]/60 bg-[#172822]"
                            : "border-white/5 bg-[#12201b] hover:border-white/15"
                        }`}
                      >
                        <span
                          className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: node.accent }}
                        />
                        <div>
                          <div className="font-mono text-xs font-semibold text-[#edf6f1]">
                            {node.name}
                          </div>
                          <div
                            className="font-mono text-[10px] font-medium"
                            style={{ color: node.accent }}
                          >
                            {node.status}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#08100d] p-5">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                    <span className="font-mono text-xs text-[#9bc2b0]">
                      terminal · {activeNode.name}/session.ts
                    </span>
                    <span className="font-mono text-[10px] text-[#ffb86b]">
                      {activeNode.stack}
                    </span>
                  </div>
                  <pre className="overflow-x-auto rounded-lg bg-[#0d1814] p-4 font-mono text-xs leading-6 text-[#bfe0ce]">
                    {activeNode.cmd}
                  </pre>
                  <p className="text-xs leading-relaxed text-[#acc0b4]">{activeNode.summary}</p>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-white/10 pt-4">
                  <a
                    href={activeNode.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#7fa67e] px-3.5 text-xs font-semibold text-[#0c1612]"
                  >
                    <span>Open Repository</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                  <Link
                    href={`/${locale}/work/arisu-ai`}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/15 px-3.5 text-xs text-[#d6e4dc] hover:border-[#7fa67e]"
                  >
                    <span>{copy.readCaseStudy}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          )}

          {tab === "career" && (
            <div className="space-y-5">
              <div className="rounded-xl border border-[#ffb86b]/25 bg-[#151e1a] p-4">
                <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#ffb86b]">
                  <Award className="h-3.5 w-3.5" />
                  <span>{dict.honors.sectionTitle}</span>
                </div>
                <h3 className="mt-1.5 text-base font-semibold text-white">
                  {dict.honors.pedasHeadline}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#a8bbb0]">
                  {dict.honors.pedasDetail}
                </p>
              </div>

              <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#7fa67e]">
                    <Briefcase className="h-3.5 w-3.5" />
                    <span>{dict.experience.sectionTitle}</span>
                  </div>
                  {dict.experience.items.map((exp) => (
                    <div
                      key={exp.id}
                      className="rounded-xl border border-white/10 bg-[#111b17] p-3.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1">
                        <span className="text-xs font-semibold text-white">{exp.role}</span>
                        <span className="font-mono text-[10px] text-[#8fa79a]">{exp.period}</span>
                      </div>
                      <p className="text-[11px] text-[#7fa67e]">
                        {exp.organization} · {exp.location}
                      </p>
                      {exp.highlights[0] && (
                        <p className="mt-1 text-[11px] leading-relaxed text-[#a6b9ae]">
                          {exp.highlights[0]}
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                <div className="space-y-3">
                  <div className="rounded-xl border border-white/10 bg-[#111b17] p-4">
                    <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#7fa67e]">
                      <GraduationCap className="h-3.5 w-3.5" />
                      <span>{dict.experience.educationTitle}</span>
                    </div>
                    <p className="mt-1.5 text-xs font-semibold text-white">
                      {dict.experience.educationSchool}
                    </p>
                    <p className="text-[11px] text-[#c3d6ca]">{dict.experience.educationDegree}</p>
                    <p className="mt-1 font-mono text-[10px] text-[#8fa79a]">
                      {dict.experience.educationMeta}
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[#111b17] p-4">
                    <div className="font-mono text-[11px] uppercase tracking-wider text-[#7fa67e]">
                      {dict.honors.openSourceTitle}
                    </div>
                    <div className="mt-2 space-y-2">
                      {dict.honors.openSourceItems.map((os) => (
                        <a
                          key={os.name}
                          href={os.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between rounded-lg border border-white/5 bg-white/5 px-3 py-2 text-xs text-[#dce9e1] transition-colors hover:border-[#7fa67e]/50"
                        >
                          <span className="font-mono text-[11px]">{os.name}</span>
                          <ArrowUpRight className="h-3 w-3 text-[#7fa67e]" />
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Status Bar */}
        <div className="flex items-center justify-between gap-2 border-t border-white/10 bg-[#0d1612] px-4 py-2 font-mono text-[10px] text-[#839b8e]">
          <span className="truncate">abyannz2003@gmail.com</span>
          <span className="hidden sm:inline">{copy.escHint}</span>
        </div>
      </div>
    </div>
  );
}

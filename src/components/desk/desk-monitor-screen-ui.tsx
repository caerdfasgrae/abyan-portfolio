"use client";

import {
  ArrowUpRight,
  Award,
  Briefcase,
  FolderKanban,
  GitBranch,
  GraduationCap,
  Maximize2,
  Minimize2,
  User,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { withDeskAssetVersion } from "@/components/desk/desk-asset-version";
import type { MonitorTabId } from "@/components/desk/desk-screen-textures";
import {
  type FlowchartNode,
  PROJECT_FLOWCHARTS,
  type ProjectFlowchartId,
} from "@/components/desk/project-flowcharts";
import type { Locale } from "@/i18n";

export interface MonitorScreenBounds {
  left: number;
  top: number;
  width: number;
  height: number;
  ready: boolean;
}

const SCREEN_COPY: Record<
  Locale,
  {
    tabs: Record<MonitorTabId, string>;
    exploreCta: string;
    zoomOut: string;
    role: string;
    bio: string;
    caseStudy: string;
    flowHint: string;
    activeStep: string;
    inspectPhone: string;
    inspectWatch: string;
    inspectTrophy: string;
    openRepo: string;
    pedasSubtitle: string;
    softemSubtitle: string;
    eduSubtitle: string;
    changhongSub: string;
    watchSub: string;
    driveSub: string;
    nationalBadge: string;
    gpaBadge: string;
    celenganShortBio: string;
    arisuShortBio: string;
    flowchartArrow: string;
    nationalHonorTag: string;
    experienceTag: string;
    earlierInternshipsTag: string;
    earlierInternshipsTitle: string;
    earlierInternshipsSub: string;
    educationTag: string;
    experienceTitle: string;
    quickFlowTitle: string;
    quickFlowSub: string;
    quickProjectsTitle: string;
    quickProjectsSub: string;
    quickResumeTitle: string;
    quickResumeSub: string;
  }
> = {
  en: {
    tabs: {
      overview: "Overview",
      projects: "Projects",
      architecture: "Flowcharts",
      career: "Honors & Career",
    },
    exploreCta: "Click to Explore Full Portfolio",
    zoomOut: "Back to Desk",
    role: "IT Student & Junior Developer · Web, Java & Python",
    bio: "Learning by building everyday web apps, Java Spring Boot backends, and MCP automation tools.",
    caseStudy: "Case Study",
    flowHint: "Select a project, then click any step to inspect how data flows.",
    activeStep: "Selected Step",
    inspectPhone: "3D Phone",
    inspectWatch: "3D Watch",
    inspectTrophy: "3D Trophy",
    openRepo: "GitHub",
    pedasSubtitle: "#1 National · APTIKOMFEST × PANDI",
    softemSubtitle: "Aug 2026 – Present · Java Spring Boot, Apache POI & SVN",
    eduSubtitle: "GPA 3.83 / 4.00 · Unsada",
    changhongSub: "Unity + ARCore markerless AR app for 3D appliance promo & staff training.",
    watchSub: "Custom Amazfit Bip Max watchface & BLE Gemini TTS bridge (WIP).",
    driveSub: "Safety-first Windows tool to migrate OneDrive folders to Google Drive.",
    nationalBadge: "#1 National",
    gpaBadge: "GPA 3.83",
    celenganShortBio: "Shared household savings & receipt OCR tracker for couples.",
    arisuShortBio: "Windows MCP control, Arisu Lens reader, and YAML workflows.",
    flowchartArrow: "Flowchart →",
    nationalHonorTag: "01 · National Honor",
    experienceTag: "02 · Current Internship",
    earlierInternshipsTag: "03 · Earlier Internships",
    earlierInternshipsTitle: "Changhong & Ninomiya Mfg.",
    earlierInternshipsSub: "Changhong AR (Jakarta) · Ninomiya Mfg. (Chichibu, Saitama)",
    educationTag: "04 · Education",
    experienceTitle: "PT Softem Mitra Indonesia",
    quickFlowTitle: "7 Project Flowcharts",
    quickFlowSub: "Interactive input → output diagrams",
    quickProjectsTitle: "Projects & Changhong AR",
    quickProjectsSub: "Screenshots, stacks & repos",
    quickResumeTitle: "Resume (A4)",
    quickResumeSub: "Print-ready layout",
  },
  id: {
    tabs: {
      overview: "Ringkasan",
      projects: "Proyek",
      architecture: "Diagram Alur",
      career: "Prestasi & Karier",
    },
    exploreCta: "Buka Portofolio Lengkap",
    zoomOut: "Kembali ke Meja",
    role: "Mahasiswa IT & Junior Developer · Web, Java & Python",
    bio: "Belajar sambil bikin aplikasi web harian, backend Java Spring Boot, dan tools otomasi MCP.",
    caseStudy: "Studi Kasus",
    flowHint: "Pilih proyek lalu klik tiap kotak untuk melihat alur kerjanya.",
    activeStep: "Langkah Dipilih",
    inspectPhone: "HP 3D",
    inspectWatch: "Jam 3D",
    inspectTrophy: "Plakat 3D",
    openRepo: "GitHub",
    pedasSubtitle: "Juara 1 Nasional · APTIKOMFEST × PANDI",
    softemSubtitle: "Agu 2026 – Sekarang · Java Spring Boot, Apache POI & SVN",
    eduSubtitle: "IPK 3,83 / 4,00 · Unsada",
    changhongSub: "Aplikasi AR markerless Unity + ARCore untuk promosi 3D & pelatihan staf ritel.",
    watchSub: "Watchface Amazfit Bip Max & eksperimen suara BLE Gemini TTS (WIP).",
    driveSub: "Skrip Windows untuk pindah dari OneDrive ke Google Drive dengan aman.",
    nationalBadge: "Juara 1 Nasional",
    gpaBadge: "IPK 3,83",
    celenganShortBio: "Aplikasi catat pengeluaran & celengan berdua dengan OCR struk.",
    arisuShortBio: "Kontrol Windows MCP, pembaca web Arisu Lens & alur YAML.",
    flowchartArrow: "Lihat Diagram →",
    nationalHonorTag: "01 · Prestasi Nasional",
    experienceTag: "02 · Magang Aktif",
    earlierInternshipsTag: "03 · Magang Sebelumnya",
    earlierInternshipsTitle: "Changhong & Ninomiya Mfg.",
    earlierInternshipsSub: "Changhong AR (Jakarta) · Ninomiya Mfg. (Chichibu, Saitama)",
    educationTag: "04 · Pendidikan",
    experienceTitle: "PT Softem Mitra Indonesia",
    quickFlowTitle: "7 Diagram Alur Proyek",
    quickFlowSub: "Alur interaktif dari input ke output",
    quickProjectsTitle: "Proyek & Changhong AR",
    quickProjectsSub: "Tangkapan layar, stack & repo",
    quickResumeTitle: "CV (A4)",
    quickResumeSub: "Format siap cetak",
  },
  ja: {
    tabs: {
      overview: "概要",
      projects: "プロジェクト",
      architecture: "構成図",
      career: "受賞・経歴",
    },
    exploreCta: "フルポートフォリオを開く",
    zoomOut: "デスクへ戻る",
    role: "IT学生・ジュニア開発者 · Web / Java / Python",
    bio: "実際に動かしながらWebアプリ・Java Spring Boot・MCP自動化ツールを作っています。",
    caseStudy: "詳細",
    flowHint: "プロジェクトを選び、各ノードをクリックして処理の流れを確認できます。",
    activeStep: "選択中のステップ",
    inspectPhone: "3Dスマホ",
    inspectWatch: "3Dウォッチ",
    inspectTrophy: "3D盾",
    openRepo: "GitHub",
    pedasSubtitle: "全国1位 · APTIKOMFEST × PANDI",
    softemSubtitle: "2026年8月–現在 · Java Spring Boot・Apache POI・SVN",
    eduSubtitle: "GPA 3.83 / 4.00 · Unsada",
    changhongSub: "店舗スタッフ向けのUnity + ARCore マーカーレスAR家電デモアプリ。",
    watchSub: "Amazfit Bip Max文字盤＆BLE Gemini TTS音声連携試作（開発中）。",
    driveSub: "Office自動保存を守りながらOneDriveからGoogle Driveへ移行。",
    nationalBadge: "全国1位",
    gpaBadge: "GPA 3.83",
    celenganShortBio: "レシートOCRと共同貯金に対応したふたり向け家計アプリ。",
    arisuShortBio: "Windows MCP制御、Arisu Lens抽出、YAML自動化ツール。",
    flowchartArrow: "構成図を見る →",
    nationalHonorTag: "01 · 全国受賞",
    experienceTag: "02 · 現在のインターン",
    earlierInternshipsTag: "03 · 過去のインターン",
    earlierInternshipsTitle: "Changhong・二宮製作所",
    earlierInternshipsSub: "Changhong AR（ジャカルタ）・二宮製作所（埼玉県秩父市）",
    educationTag: "04 · 学歴",
    experienceTitle: "PT Softem Mitra Indonesia",
    quickFlowTitle: "7つのシステム構成図",
    quickFlowSub: "入力から出力までの流れを確認",
    quickProjectsTitle: "制作実績・Changhong AR",
    quickProjectsSub: "画面・技術スタック・リポジトリ",
    quickResumeTitle: "履歴書 (A4)",
    quickResumeSub: "印刷用レイアウト",
  },
};

const NODE_TONE: Record<NonNullable<FlowchartNode["tone"]>, { stroke: string; badge: string; dot: string }> = {
  matcha: { stroke: "#7fa67e", badge: "#9cd19b", dot: "#7fa67e" },
  amber: { stroke: "#e8b468", badge: "#f2c883", dot: "#e8b468" },
  slate: { stroke: "#8aa1b5", badge: "#b7c9d8", dot: "#8aa1b5" },
};

const COL_X = [18, 224, 430, 636] as const;
const ROW_Y = [18, 92, 166] as const;
const NODE_W = 166;
const NODE_H = 66;

export function ProjectFlowchartExplorer({
  locale,
  compact = false,
  initialProjectId = "celengankita",
  onSelectProjectId,
}: {
  locale: Locale;
  compact?: boolean;
  initialProjectId?: ProjectFlowchartId;
  onSelectProjectId?: (id: ProjectFlowchartId) => void;
}) {
  const [projectId, setProjectId] = useState<ProjectFlowchartId>(initialProjectId);

  useEffect(() => {
    setProjectId(initialProjectId);
    const nextProj = PROJECT_FLOWCHARTS.find((p) => p.id === initialProjectId);
    setSelectedNodeId(nextProj?.nodes[0]?.id ?? "");
  }, [initialProjectId]);

  const project = useMemo(
    () => PROJECT_FLOWCHARTS.find((p) => p.id === projectId) ?? PROJECT_FLOWCHARTS[0]!,
    [projectId],
  );
  const [selectedNodeId, setSelectedNodeId] = useState<string>(project.nodes[0]?.id ?? "");

  const activeNode = useMemo(
    () => project.nodes.find((n) => n.id === selectedNodeId) ?? project.nodes[0]!,
    [project, selectedNodeId],
  );

  const handleSelectProject = (nextId: ProjectFlowchartId) => {
    setProjectId(nextId);
    onSelectProjectId?.(nextId);
    const nextProj = PROJECT_FLOWCHARTS.find((p) => p.id === nextId);
    setSelectedNodeId(nextProj?.nodes[0]?.id ?? "");
  };

  const copy = SCREEN_COPY[locale];

  return (
    <div className={compact ? "space-y-2.5" : "space-y-4"}>
      {/* Project Selector Chips */}
      <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Project flowcharts">
        {PROJECT_FLOWCHARTS.map((proj) => {
          const active = proj.id === project.id;
          return (
            <button
              key={proj.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSelectProject(proj.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 font-mono transition-colors ${
                compact ? "min-h-[30px] text-[10px]" : "min-h-[38px] text-[11px]"
              } ${
                active
                  ? "border-[#7fa67e] bg-[#7fa67e]/25 font-semibold text-[#eef7f1]"
                  : "border-white/10 bg-white/5 text-[#9cb3a5] hover:border-white/25 hover:text-white"
              }`}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: proj.accent }}
                aria-hidden="true"
              />
              <span>{proj.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Project Summary Header */}
      <div className="flex flex-wrap items-start justify-between gap-2 rounded-xl border border-white/10 bg-[#101c18] px-3.5 py-2.5">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className={compact ? "text-xs font-semibold text-white" : "text-sm font-semibold text-white"}>
              {project.title[locale]}
            </h4>
            <span
              className="rounded-full border border-white/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider"
              style={{ color: project.accent }}
            >
              {project.badge[locale]}
            </span>
          </div>
          <p className={`mt-1 leading-relaxed text-[#a8bcb0] ${compact ? "text-[10.5px]" : "text-xs"}`}>
            {project.summary[locale]}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {project.caseStudyHref ? (
            <Link
              href={project.caseStudyHref(locale)}
              className="inline-flex min-h-[28px] items-center gap-1 rounded-md bg-[#7fa67e] px-2.5 font-mono text-[10px] font-semibold text-[#0b1511]"
            >
              <span>{copy.caseStudy}</span>
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          ) : null}
          {project.repoUrl ? (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[28px] items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2.5 font-mono text-[10px] text-[#d6e4dc] hover:border-[#7fa67e]"
            >
              <span>{copy.openRepo}</span>
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </a>
          ) : null}
        </div>
      </div>

      {/* Crisp Interactive SVG Flowchart */}
      <div className="overflow-x-auto rounded-xl border border-[#7fa67e]/25 bg-[#09120e] p-2.5">
        <svg
          viewBox="0 0 820 250"
          role="img"
          aria-label={`${project.title[locale]} flowchart`}
          className={`mx-auto w-full ${compact ? "max-h-[210px] min-w-[520px]" : "min-w-[640px]"}`}
        >
          <defs>
            <marker
              id={`arrow-active-${project.id}`}
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#7fa67e" />
            </marker>
            <marker
              id={`arrow-muted-${project.id}`}
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="5.5"
              markerHeight="5.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#546b5f" />
            </marker>
          </defs>

          {/* Subtle dot grid */}
          <pattern id={`dots-${project.id}`} width="20" height="20" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="0.9" fill="rgba(127,166,126,0.16)" />
          </pattern>
          <rect x="0" y="0" width="820" height="250" rx="8" fill={`url(#dots-${project.id})`} />

          {/* Edges with directional arrowheads */}
          {project.edges.map((edge) => {
            const from = project.nodes.find((n) => n.id === edge.from);
            const to = project.nodes.find((n) => n.id === edge.to);
            if (!from || !to) return null;
            const x1 = (COL_X[from.col] ?? 0) + NODE_W;
            const y1 = (ROW_Y[from.row] ?? 0) + NODE_H / 2;
            const x2 = COL_X[to.col] ?? 0;
            const y2 = (ROW_Y[to.row] ?? 0) + NODE_H / 2;
            const midX = (x1 + x2) / 2;
            const connected = activeNode.id === from.id || activeNode.id === to.id;
            const d = `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2 - 2} ${y2}`;
            return (
              <g key={`${edge.from}-${edge.to}`}>
                <path
                  d={d}
                  fill="none"
                  stroke={connected ? "#7fa67e" : "#496054"}
                  strokeWidth={connected ? 2.4 : 1.6}
                  strokeDasharray={edge.dashed ? "5 4" : undefined}
                  markerEnd={`url(#${connected ? "arrow-active" : "arrow-muted"}-${project.id})`}
                />
                {edge.label ? (
                  <g>
                    <rect
                      x={midX - 24}
                      y={(y1 + y2) / 2 - 9}
                      width="48"
                      height="17"
                      rx="5"
                      fill="#0d1814"
                      stroke={connected ? "#7fa67e" : "#3b4f45"}
                      strokeWidth="1"
                    />
                    <text
                      x={midX}
                      y={(y1 + y2) / 2 + 2.5}
                      textAnchor="middle"
                      fill={connected ? "#cfead0" : "#93aa9d"}
                      fontSize="8.5"
                      fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                    >
                      {edge.label[locale]}
                    </text>
                  </g>
                ) : null}
              </g>
            );
          })}

          {/* Interactive Step Nodes */}
          {project.nodes.map((node, idx) => {
            const nx = COL_X[node.col] ?? 0;
            const ny = ROW_Y[node.row] ?? 0;
            const selected = node.id === activeNode.id;
            const palette = NODE_TONE[node.tone ?? "matcha"];
            return (
              <g
                key={node.id}
                role="button"
                tabIndex={0}
                aria-pressed={selected}
                aria-label={`${node.layer}: ${node.title[locale]}`}
                onClick={() => setSelectedNodeId(node.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedNodeId(node.id);
                  }
                }}
                className="cursor-pointer outline-none"
              >
                {selected ? (
                  <rect
                    x={nx - 3}
                    y={ny - 3}
                    width={NODE_W + 6}
                    height={NODE_H + 6}
                    rx="13"
                    fill="none"
                    stroke={palette.stroke}
                    strokeWidth="1.5"
                    strokeOpacity="0.45"
                  />
                ) : null}
                <rect
                  x={nx}
                  y={ny}
                  width={NODE_W}
                  height={NODE_H}
                  rx="10"
                  fill={selected ? "#172922" : "#101c17"}
                  stroke={selected ? palette.stroke : "rgba(255,255,255,0.14)"}
                  strokeWidth={selected ? 2 : 1.1}
                />
                <circle cx={nx + 14} cy={ny + 16} r="3.5" fill={palette.dot} />
                <text
                  x={nx + 23}
                  y={ny + 19}
                  fill={palette.badge}
                  fontSize="8.5"
                  fontWeight="700"
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                >
                  {`0${idx + 1} · ${node.layer}`}
                </text>
                <text
                  x={nx + 12}
                  y={ny + 39}
                  fill="#f0f7f2"
                  fontSize="12.5"
                  fontWeight="700"
                  fontFamily="system-ui, -apple-system, sans-serif"
                >
                  {node.title[locale]}
                </text>
                <text
                  x={nx + 12}
                  y={ny + 55}
                  fill="#9eb3a7"
                  fontSize="9.5"
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                >
                  {node.subtitle[locale]}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected Step Explanation Card */}
      <div className="rounded-xl border border-[#7fa67e]/30 bg-[#111f1a] px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[9.5px] uppercase tracking-wider text-[#9cd19b]">
            {copy.activeStep} · {activeNode.layer}
          </span>
          <span className="text-xs font-semibold text-white">{activeNode.title[locale]}</span>
          <span className="font-mono text-[10px] text-[#9eb3a7]">— {activeNode.subtitle[locale]}</span>
        </div>
        <p className={`mt-1 leading-relaxed text-[#c3d5ca] ${compact ? "text-[11px]" : "text-xs"}`}>
          {activeNode.detail[locale]}
        </p>
      </div>
    </div>
  );
}

export function DeskMonitorScreenUi({
  open,
  isFallback = false,
  bounds,
  locale,
  activeTab,
  initialProjectId = "celengankita",
  onSelectProjectId,
  onChangeTab,
  onExpandFull,
  onCloseZoom,
  onSelectOtherProp,
}: {
  open: boolean;
  isFallback?: boolean;
  bounds: MonitorScreenBounds | null;
  locale: Locale;
  activeTab: MonitorTabId;
  initialProjectId?: ProjectFlowchartId;
  onSelectProjectId?: (id: ProjectFlowchartId) => void;
  onChangeTab: (tab: MonitorTabId) => void;
  onExpandFull: () => void;
  onCloseZoom: () => void;
  onSelectOtherProp: (id: "DESK_PHONE_CELENGAN" | "DESK_WATCH_AMAZFIT" | "DESK_PLAQUE_PEDAS") => void;
}) {
  if (!open) return null;
  if (!isFallback && bounds === null) return null;
  const copy = SCREEN_COPY[locale];

  const useFallbackFrame =
    Boolean(isFallback) ||
    (bounds !== null && bounds.ready && (bounds.width < 260 || bounds.height < 180));

  const visible = isFallback ? true : Boolean(bounds?.ready);

  const frameStyle =
    !useFallbackFrame && bounds !== null
      ? {
          left: `${Math.round(bounds.left)}px`,
          top: `${Math.round(bounds.top)}px`,
          width: `${Math.round(bounds.width)}px`,
          height: `${Math.round(bounds.height)}px`,
        }
      : undefined;

  return (
    <div
      role="region"
      aria-label="Interactive 3D Monitor Screen"
      style={frameStyle}
      className={`z-30 flex flex-col overflow-hidden border border-[#7fa67e]/50 bg-[#0b1410] text-[#e8f1eb] shadow-[0_18px_60px_rgba(0,0,0,0.65)] transition-opacity duration-200 ${
        !useFallbackFrame
          ? "fixed rounded-[6px]"
          : "fixed inset-x-3 top-20 bottom-6 mx-auto max-w-3xl rounded-xl sm:inset-x-8"
      } ${visible ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"}`}
    >
      {/* Monitor Chrome */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-white/10 bg-[#111e19] px-3 py-1.5">
        <div className="flex min-w-0 items-center gap-2">
          <div className="hidden items-center gap-1 sm:flex" aria-hidden="true">
            <button
              type="button"
              onClick={onCloseZoom}
              aria-label={copy.zoomOut}
              className="h-2.5 w-2.5 rounded-full bg-[#e56b6f] transition-transform hover:scale-110"
            />
            <span className="h-2.5 w-2.5 rounded-full bg-[#f2b866]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#6dc294]" />
          </div>
          <span className="truncate font-mono text-[10px] font-semibold text-[#cfe2d6]">
            abyan.studio · it student &amp; junior dev
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onCloseZoom}
            className="inline-flex min-h-[28px] items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2 font-mono text-[10px] text-[#cfe0d5] transition-colors hover:border-[#7fa67e]"
          >
            <Minimize2 className="h-3 w-3" aria-hidden="true" />
            <span>{copy.zoomOut}</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Monitor Tabs"
        className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-white/10 bg-[#0d1713] px-2.5 py-1.5"
      >
        {([
          { id: "overview", icon: User },
          { id: "projects", icon: FolderKanban },
          { id: "architecture", icon: GitBranch },
          { id: "career", icon: Award },
        ] as const).map(({ id, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChangeTab(id)}
              className={`inline-flex min-h-[30px] shrink-0 items-center gap-1.5 rounded-md px-2.5 text-[11px] font-medium transition-colors ${
                active
                  ? "border border-[#7fa67e]/50 bg-[#7fa67e]/25 text-white"
                  : "border border-transparent text-[#98b0a2] hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon className="h-3 w-3" aria-hidden="true" />
              <span>{copy.tabs[id]}</span>
            </button>
          );
        })}
      </div>

      {/* Scrollable Screen Body */}
      <div className="flex-1 overflow-y-auto px-3.5 py-3">
        {activeTab === "overview" ? (
          <div className="space-y-3">
            <div className="rounded-xl border border-[#7fa67e]/25 bg-[#101c17] p-3.5">
              <p className="font-mono text-[9.5px] uppercase tracking-wider text-[#9cd19b]">
                {copy.role}
              </p>
              <h3 className="mt-1 font-display text-lg font-medium leading-tight text-white">
                Abyan Nandana Zachary
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#b2c5b9]">{copy.bio}</p>
              <div className="mt-2.5 grid grid-cols-3 gap-2">
                <div className="rounded-lg border border-[#ffb86b]/25 bg-[#16211c] px-2.5 py-1.5">
                  <div className="font-mono text-[10px] font-bold text-[#ffb86b]">PeDaS 2026</div>
                  <div className="text-[10px] text-[#d2e2d8]">{copy.nationalBadge}</div>
                </div>
                <div className="rounded-lg border border-white/10 bg-[#14201b] px-2.5 py-1.5">
                  <div className="font-mono text-[10px] font-bold text-[#8ec18d]">PT Softem</div>
                  <div className="text-[10px] text-[#d2e2d8]">Spring Boot</div>
                </div>
                <div className="rounded-lg border border-white/10 bg-[#14201b] px-2.5 py-1.5">
                  <div className="font-mono text-[10px] font-bold text-[#a3bda2]">{copy.gpaBadge}</div>
                  <div className="text-[10px] text-[#d2e2d8]">Unsada</div>
                </div>
              </div>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              <div className="rounded-xl border border-white/10 bg-[#101b16] p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[9.5px] text-[#8ec18d]">FULL-STACK PWA · OCR</span>
                  <button
                    type="button"
                    onClick={() => onSelectOtherProp("DESK_PHONE_CELENGAN")}
                    className="font-mono text-[9.5px] text-[#b4d6b3] hover:underline"
                  >
                    {copy.inspectPhone} ↗
                  </button>
                </div>
                <h4 className="mt-0.5 text-sm font-semibold text-white">CelenganKita</h4>
                <p className="mt-0.5 text-[11px] leading-snug text-[#a5b9ad]">
                  {copy.celenganShortBio}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#101b16] p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[9.5px] text-[#ffb86b]">MCP · AGENT TOOLING</span>
                  <button
                    type="button"
                    onClick={() => onChangeTab("architecture")}
                    className="font-mono text-[9.5px] text-[#b4d6b3] hover:underline"
                  >
                    {copy.tabs.architecture} →
                  </button>
                </div>
                <h4 className="mt-0.5 text-sm font-semibold text-white">Arisu Automation</h4>
                <p className="mt-0.5 text-[11px] leading-snug text-[#a5b9ad]">
                  {copy.arisuShortBio}
                </p>
              </div>
            </div>

            <div className="grid gap-2 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => onChangeTab("architecture")}
                className="rounded-xl border border-[#7fa67e]/30 bg-[#101f19] px-3 py-2.5 text-left transition-colors hover:border-[#7fa67e]"
              >
                <div className="font-mono text-[10px] font-semibold text-[#9cd19b]">{copy.quickFlowTitle}</div>
                <div className="mt-0.5 text-[10px] text-[#a5b9ad]">{copy.quickFlowSub}</div>
              </button>
              <button
                type="button"
                onClick={() => onChangeTab("projects")}
                className="rounded-xl border border-white/10 bg-[#101b16] px-3 py-2.5 text-left transition-colors hover:border-[#7fa67e]"
              >
                <div className="font-mono text-[10px] font-semibold text-[#e8f1eb]">{copy.quickProjectsTitle}</div>
                <div className="mt-0.5 text-[10px] text-[#a5b9ad]">{copy.quickProjectsSub}</div>
              </button>
              <Link
                href={`/${locale}/resume`}
                className="rounded-xl border border-white/10 bg-[#101b16] px-3 py-2.5 text-left transition-colors hover:border-[#7fa67e]"
              >
                <div className="font-mono text-[10px] font-semibold text-[#ffb86b]">{copy.quickResumeTitle} ↗</div>
                <div className="mt-0.5 text-[10px] text-[#a5b9ad]">{copy.quickResumeSub}</div>
              </Link>
            </div>
          </div>
        ) : null}

        {activeTab === "projects" ? (
          <div className="grid gap-2.5 sm:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-[#101b16] p-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[9.5px] text-[#8ec18d]">01 · PWA / ANDROID</span>
                <Link href={`/${locale}/work/celengankita`} className="font-mono text-[10px] text-[#b4d6b3] hover:underline">
                  {copy.caseStudy} ↗
                </Link>
              </div>
              <h4 className="mt-1 text-sm font-semibold text-white">CelenganKita</h4>
              <p className="mt-1 text-[11px] text-[#a5b9ad]">Next.js · TypeScript · Supabase RLS · OCR</p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#101b16] p-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[9.5px] text-[#ffb86b]">02 · OPEN-SOURCE MCP</span>
                <Link href={`/${locale}/work/arisu-ai`} className="font-mono text-[10px] text-[#b4d6b3] hover:underline">
                  {copy.caseStudy} ↗
                </Link>
              </div>
              <h4 className="mt-1 text-sm font-semibold text-white">Arisu Automation</h4>
              <p className="mt-1 text-[11px] text-[#a5b9ad]">Python · FastMCP · Chrome CDP · YAML</p>
            </div>

            <div className="flex items-center gap-3 overflow-hidden rounded-xl border border-white/10 bg-[#101b16] p-2.5">
              <div className="flex h-28 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#09120e]">
                <Image
                  src={withDeskAssetVersion("/archive/changhong-ar-showcase.webp")}
                  alt="Changhong AR Unity and ARCore markerless showcase"
                  width={748}
                  height={1692}
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-[9.5px] text-[#8ec18d]">03 · UNITY · ARCORE</span>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectProjectId?.("changhong-ar");
                      onChangeTab("architecture");
                    }}
                    className="shrink-0 font-mono text-[9.5px] text-[#b4d6b3] hover:underline"
                  >
                    {copy.flowchartArrow}
                  </button>
                </div>
                <h4 className="mt-0.5 text-sm font-semibold text-white">Changhong AR</h4>
                <p className="mt-0.5 text-[10.5px] leading-snug text-[#a5b9ad]">{copy.changhongSub}</p>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-2">
              <div className="rounded-xl border border-white/10 bg-[#101b16] p-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[9.5px] text-[#6ea8fe]">04 · ZEPP OS (WIP)</span>
                  <button
                    type="button"
                    onClick={() => onSelectOtherProp("DESK_WATCH_AMAZFIT")}
                    className="font-mono text-[9.5px] text-[#b4d6b3] hover:underline"
                  >
                    {copy.inspectWatch} ↗
                  </button>
                </div>
                <h4 className="mt-0.5 text-xs font-semibold text-white">Arisu Watch (Bip Max)</h4>
                <p className="mt-0.5 text-[10.5px] leading-snug text-[#a5b9ad]">{copy.watchSub}</p>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#101b16] p-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[9.5px] text-[#a3bda2]">05 · JAVA · SPRING BOOT</span>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectProjectId?.("springboot-api");
                      onChangeTab("architecture");
                    }}
                    className="font-mono text-[9.5px] text-[#b4d6b3] hover:underline"
                  >
                    {copy.flowchartArrow}
                  </button>
                </div>
                <h4 className="mt-0.5 text-xs font-semibold text-white">Spring Boot Student API</h4>
                <p className="mt-0.5 text-[10.5px] leading-snug text-[#a5b9ad]">JWT · RBAC · Soft Delete · 20+ Tests</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#101b16] p-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[9.5px] text-[#a3bda2]">06 · WINDOWS UTILITY</span>
                  <a
                    href="https://github.com/caerdfasgrae/gdrive-onedrive-switch"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-[9.5px] text-[#b4d6b3] hover:underline"
                  >
                    {copy.openRepo} ↗
                  </a>
                </div>
                <h4 className="mt-0.5 text-xs font-semibold text-white">Drive Switch</h4>
                <p className="mt-0.5 text-[10.5px] leading-snug text-[#a5b9ad]">{copy.driveSub}</p>
              </div>
            </div>
          </div>
        ) : null}

        {activeTab === "architecture" ? (
          <div className="space-y-2">
            <p className="font-mono text-[10px] text-[#9eb3a7]">{copy.flowHint}</p>
            <ProjectFlowchartExplorer
              locale={locale}
              compact
              initialProjectId={initialProjectId}
              onSelectProjectId={onSelectProjectId}
            />
          </div>
        ) : null}

        {activeTab === "career" ? (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 rounded-xl border border-[#ffb86b]/30 bg-[#161f1a] p-3">
              <div>
                <div className="font-mono text-[9.5px] uppercase text-[#ffb86b]">{copy.nationalHonorTag}</div>
                <div className="text-sm font-semibold text-white">PeDaS 2026</div>
                <div className="text-[11px] text-[#b4c7bc]">{copy.pedasSubtitle}</div>
              </div>
              <button
                type="button"
                onClick={() => onSelectOtherProp("DESK_PLAQUE_PEDAS")}
                className="shrink-0 rounded-md border border-[#ffb86b]/35 px-2.5 py-1.5 font-mono text-[10px] text-[#ffd49e] hover:bg-[#ffb86b]/15"
              >
                {copy.inspectTrophy} ↗
              </button>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <div className="rounded-xl border border-white/10 bg-[#101b16] p-3">
                <div className="flex items-center gap-1.5 font-mono text-[9.5px] text-[#8ec18d]">
                  <Briefcase className="h-3 w-3" aria-hidden="true" />
                  <span>{copy.experienceTag}</span>
                </div>
                <div className="mt-1 text-xs font-semibold text-white">{copy.experienceTitle}</div>
                <div className="text-[11px] text-[#a5b9ad]">{copy.softemSubtitle}</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#101b16] p-3">
                <div className="flex items-center gap-1.5 font-mono text-[9.5px] text-[#8ec18d]">
                  <Briefcase className="h-3 w-3" aria-hidden="true" />
                  <span>{copy.earlierInternshipsTag}</span>
                </div>
                <div className="mt-1 text-xs font-semibold text-white">{copy.earlierInternshipsTitle}</div>
                <div className="text-[11px] text-[#a5b9ad]">{copy.earlierInternshipsSub}</div>
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#101b16] p-3">
              <div className="flex items-center gap-1.5 font-mono text-[9.5px] text-[#8ec18d]">
                <GraduationCap className="h-3 w-3" aria-hidden="true" />
                <span>{copy.educationTag}</span>
              </div>
              <div className="mt-1 text-xs font-semibold text-white">Universitas Darma Persada</div>
              <div className="text-[11px] text-[#a5b9ad]">{copy.eduSubtitle}</div>
            </div>
          </div>
        ) : null}
      </div>

      {/* Prominent CTA Bar to Open Full-Screen Modal */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-t border-[#7fa67e]/30 bg-[#101d18] px-3 py-2">
        <span className="hidden truncate font-mono text-[9.5px] text-[#8ca396] sm:inline">
          abyannz2003@gmail.com
        </span>
        <button
          type="button"
          onClick={onExpandFull}
          className="inline-flex min-h-[34px] flex-1 items-center justify-center gap-2 rounded-lg bg-[#7fa67e] px-3.5 text-xs font-semibold text-[#0b1511] transition-opacity hover:opacity-92 sm:flex-initial"
        >
          <Maximize2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{copy.exploreCta}</span>
        </button>
      </div>
    </div>
  );
}

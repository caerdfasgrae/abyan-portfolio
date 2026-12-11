"use client";

import { ArrowUpRight, Layers } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { CaseStudy } from "@/data/projects.types";
import type { Dictionary, Locale } from "@/i18n";
import { ArchitectureSvgCanvas } from "./architecture-svg-canvas";

interface ArchitectureExplorerProps {
  locale: Locale;
  dict: Dictionary;
  projects: readonly CaseStudy[];
  showProjectTabs?: boolean;
}

export function ArchitectureExplorer({
  locale,
  dict,
  projects,
  showProjectTabs = true,
}: ArchitectureExplorerProps) {
  const [selectedSlug, setSelectedSlug] = useState<string>(projects[0]?.slug ?? "");
  const activeProject =
    projects.find((p) => p.slug === selectedSlug) ?? projects[0];

  const [selectedNodeId, setSelectedNodeId] = useState<string>(
    activeProject?.architecture.nodes[0]?.id ?? "",
  );

  if (!activeProject) return null;

  const nodes = activeProject.architecture.nodes;
  const edges = activeProject.architecture.edges;
  const activeNode = nodes.find((n) => n.id === selectedNodeId) ?? nodes[0];

  const handleProjectChange = (slug: string) => {
    setSelectedSlug(slug);
    const nextProj = projects.find((p) => p.slug === slug);
    setSelectedNodeId(nextProj?.architecture.nodes[0]?.id ?? "");
  };

  return (
    <div className="space-y-6">
      {showProjectTabs && projects.length > 1 ? (
        <div
          role="tablist"
          aria-label={dict.explorer.sectionLabel}
          className="flex flex-wrap gap-2"
        >
          {projects.map((project) => {
            const active = project.slug === activeProject.slug;
            return (
              <button
                key={project.slug}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleProjectChange(project.slug)}
                className={`editorial-interactive inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded border px-3.5 text-xs font-semibold sm:text-sm ${
                  active
                    ? "border-accent bg-accent text-on-accent"
                    : "border-hairline bg-surface text-muted hover:bg-subtle hover:text-ink"
                }`}
              >
                <span className="font-mono opacity-80">{project.indexNumber}</span>
                <span>{project.title[locale]}</span>
              </button>
            );
          })}
        </div>
      ) : null}

      <div className="rounded border border-hairline bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline px-4 py-3 sm:px-6">
          <p className="flex items-center gap-2 font-mono text-xs text-muted">
            <Layers className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>{dict.explorer.selectNodeHint}</span>
          </p>
          {showProjectTabs ? (
            <Link
              href={`/${locale}/work/${activeProject.slug}`}
              className="editorial-interactive inline-flex min-h-[44px] items-center gap-1 font-mono text-xs font-semibold text-accent hover:text-accent-hover"
            >
              <span>{dict.explorer.openFullCaseStudy}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          ) : null}
        </div>

        <ArchitectureSvgCanvas
          projectSlug={activeProject.slug}
          projectTitle={activeProject.title[locale]}
          locale={locale}
          nodes={nodes}
          edges={edges}
          activeNodeId={activeNode?.id ?? ""}
          onSelectNode={setSelectedNodeId}
        />

        {/* Mobile-First Accessible Node Selector (Zero Cramped SVG at 375px) */}
        <div className="grid gap-2 p-4 md:hidden">
          {nodes.map((node, index) => {
            const isSelected = activeNode?.id === node.id;
            return (
              <button
                key={node.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedNodeId(node.id)}
                className={`editorial-interactive flex min-h-[52px] w-full cursor-pointer items-center justify-between gap-3 rounded border px-3.5 py-2.5 text-left ${
                  isSelected
                    ? "border-accent bg-accent-surface"
                    : "border-hairline bg-canvas hover:bg-subtle"
                }`}
              >
                <div>
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
                    0{index + 1} · {node.layer}
                  </p>
                  <p className="font-display text-sm font-bold text-ink">
                    {node.title[locale]}
                  </p>
                </div>
                <span className="font-mono text-[11px] text-muted">
                  {node.subtitle[locale]}
                </span>
              </button>
            );
          })}
        </div>

        {activeNode ? (
          <div className="grid gap-6 border-t border-hairline bg-canvas/60 p-5 sm:p-6 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
                {dict.explorer.activeNodeLabel} · {activeNode.layer}
              </p>
              <h3 className="mt-1.5 font-display text-lg font-bold text-ink">
                {activeNode.title[locale]}
              </h3>
              <p className="mt-1 font-mono text-xs text-muted">
                {activeNode.subtitle[locale]}
              </p>
            </div>

            <div className="lg:col-span-4">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">
                {dict.explorer.mechanismLabel}
              </p>
              <p className="mt-1.5 text-sm text-ink">
                {activeNode.mechanism[locale]}
              </p>
            </div>

            <div className="lg:col-span-4">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">
                {dict.explorer.tradeoffLabel}
              </p>
              <p className="mt-1.5 text-sm text-muted">
                {activeNode.tradeoff[locale]}
              </p>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

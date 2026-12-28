"use client";

import { Layers } from "lucide-react";
import { useState } from "react";
import type { CaseStudy } from "@/data/projects.types";
import type { Dictionary, Locale } from "@/i18n";
import { ArchitectureSvgCanvas } from "./architecture-svg-canvas";

interface ArchitectureExplorerProps {
  locale: Locale;
  dict: Dictionary;
  project: CaseStudy;
}

export function ArchitectureExplorer({
  locale,
  dict,
  project,
}: ArchitectureExplorerProps) {
  const nodes = project.architecture.nodes;
  const edges = project.architecture.edges;
  const [selectedNodeId, setSelectedNodeId] = useState<string>(nodes[0]?.id ?? "");
  const activeIndex = Math.max(
    0,
    nodes.findIndex((n) => n.id === selectedNodeId),
  );
  const activeNode = nodes[activeIndex] ?? nodes[0];

  const handleStepNode = (delta: number) => {
    if (nodes.length === 0) return;
    const nextIdx = (activeIndex + delta + nodes.length) % nodes.length;
    const nextNode = nodes[nextIdx];
    if (nextNode) setSelectedNodeId(nextNode.id);
  };

  return (
    <div
      className="overflow-hidden rounded-2xl border border-hairline bg-surface"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          handleStepNode(1);
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          handleStepNode(-1);
        }
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline px-5 py-3.5 font-mono text-xs text-muted">
        <div className="flex items-center gap-2">
          <Layers className="h-3.5 w-3.5 text-matcha" aria-hidden="true" />
          <span>{dict.caseStudy.selectNodeHint}</span>
        </div>
        <span className="rounded-full border border-hairline bg-canvas/80 px-2.5 py-0.5 text-[10.5px] text-ink font-tabular">
          {String(activeIndex + 1).padStart(2, "0")} / {String(nodes.length).padStart(2, "0")}
        </span>
      </div>

      <ArchitectureSvgCanvas
        projectSlug={project.slug}
        projectTitle={project.title[locale]}
        locale={locale}
        nodes={nodes}
        edges={edges}
        activeNodeId={activeNode?.id ?? ""}
        onSelectNode={setSelectedNodeId}
        onStepNode={handleStepNode}
      />

      {/* Mobile-First Accessible Node Selector */}
      <div className="divide-y divide-hairline md:hidden">
        {nodes.map((node, index) => {
          const isSelected = activeNode?.id === node.id;
          return (
            <button
              key={node.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setSelectedNodeId(node.id)}
              className={`craft-interactive flex min-h-[54px] w-full cursor-pointer items-center justify-between gap-3 border-l-2 px-4 py-3 text-left ${
                isSelected
                  ? "border-l-matcha bg-rail/80"
                  : "border-l-transparent bg-surface hover:bg-canvas"
              }`}
            >
              <div className="min-w-0">
                <p className="font-mono text-[10px] font-semibold text-matcha font-tabular">
                  {String(index + 1).padStart(2, "0")} · {node.layer}
                </p>
                <p className="font-display text-base text-ink">
                  {node.title[locale]}
                </p>
              </div>
              <span className="shrink-0 font-mono text-[11px] text-muted">
                {node.subtitle[locale]}
              </span>
            </button>
          );
        })}
      </div>

      {activeNode ? (
        <div
          aria-live="polite"
          className="grid gap-6 border-t border-hairline bg-canvas/70 p-6 sm:p-7 lg:grid-cols-12 lg:gap-0 lg:divide-x lg:divide-hairline"
        >
          <div className="lg:col-span-4 lg:pr-6">
            <p className="inline-flex items-center gap-1.5 rounded-full border border-matcha/30 bg-rail/60 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-matcha">
              <span>{dict.caseStudy.activeNodeLabel}</span>
              <span>·</span>
              <span>{activeNode.layer}</span>
            </p>
            <h3 className="mt-2.5 font-display text-2xl text-ink">
              {activeNode.title[locale]}
            </h3>
            <p className="mt-1 font-mono text-xs text-muted">
              {activeNode.subtitle[locale]}
            </p>
          </div>

          <div className="lg:col-span-4 lg:px-6">
            <p className="font-mono text-[10.5px] font-semibold tracking-[0.06em] text-muted">
              {dict.caseStudy.mechanismLabel}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-ink">
              {activeNode.mechanism[locale]}
            </p>
          </div>

          <div className="lg:col-span-4 lg:pl-6">
            <p className="font-mono text-[10.5px] font-semibold tracking-[0.06em] text-muted">
              {dict.caseStudy.tradeoffLabel}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {activeNode.tradeoff[locale]}
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}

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
  const activeNode = nodes.find((n) => n.id === selectedNodeId) ?? nodes[0];

  return (
    <div className="overflow-hidden rounded-2xl border border-hairline bg-surface">
      <div className="flex items-center gap-2 border-b border-hairline px-5 py-3.5 font-mono text-xs text-muted">
        <Layers className="h-3.5 w-3.5 text-matcha" aria-hidden="true" />
        <span>{dict.caseStudy.selectNodeHint}</span>
      </div>

      <ArchitectureSvgCanvas
        projectSlug={project.slug}
        projectTitle={project.title[locale]}
        locale={locale}
        nodes={nodes}
        edges={edges}
        activeNodeId={activeNode?.id ?? ""}
        onSelectNode={setSelectedNodeId}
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
              className={`craft-interactive flex min-h-[52px] w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left ${
                isSelected ? "bg-rail" : "bg-surface hover:bg-canvas"
              }`}
            >
              <div>
                <p className="font-mono text-[10px] font-semibold text-matcha">
                  0{index + 1} · {node.layer}
                </p>
                <p className="font-display text-base text-ink">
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
        <div className="grid gap-6 border-t border-hairline bg-canvas/70 p-5 sm:p-6 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-mono text-[11px] font-semibold text-matcha">
              {dict.caseStudy.activeNodeLabel} · {activeNode.layer}
            </p>
            <h3 className="mt-1.5 font-display text-2xl text-ink">
              {activeNode.title[locale]}
            </h3>
            <p className="mt-1 font-mono text-xs text-muted">
              {activeNode.subtitle[locale]}
            </p>
          </div>

          <div className="lg:col-span-4">
            <p className="font-mono text-[11px] font-semibold text-muted">
              {dict.caseStudy.mechanismLabel}
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-ink">
              {activeNode.mechanism[locale]}
            </p>
          </div>

          <div className="lg:col-span-4">
            <p className="font-mono text-[11px] font-semibold text-muted">
              {dict.caseStudy.tradeoffLabel}
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              {activeNode.tradeoff[locale]}
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}

"use client";

import { useRef } from "react";
import type { ArchitectureEdge, ArchitectureNode } from "@/data/projects.types";
import type { Locale } from "@/i18n";

const NODE_W = 186;
const NODE_H = 92;

function scaleX(rawX: number): number {
  return Math.round(rawX * 1.41 - 14);
}

function scaleY(rawY: number): number {
  return Math.round(rawY * 1.16 + 10);
}

interface ArchitectureSvgCanvasProps {
  projectSlug: string;
  projectTitle: string;
  locale: Locale;
  nodes: readonly ArchitectureNode[];
  edges: readonly ArchitectureEdge[];
  activeNodeId: string;
  onSelectNode: (nodeId: string) => void;
  onStepNode?: (delta: number) => void;
}

export function ArchitectureSvgCanvas({
  projectSlug,
  projectTitle,
  locale,
  nodes,
  edges,
  activeNodeId,
  onSelectNode,
  onStepNode,
}: ArchitectureSvgCanvasProps) {
  const nodeRefs = useRef<Record<string, SVGGElement | null>>({});

  const focusAndStep = (currentIndex: number, delta: number) => {
    if (nodes.length === 0) return;
    const nextIdx = (currentIndex + delta + nodes.length) % nodes.length;
    const nextNode = nodes[nextIdx];
    if (!nextNode) return;
    if (onStepNode) {
      onStepNode(delta);
    } else {
      onSelectNode(nextNode.id);
    }
    nodeRefs.current[nextNode.id]?.focus();
  };

  return (
    <div className="hidden overflow-x-auto p-6 md:block">
      <svg
        viewBox="0 0 1060 296"
        role="img"
        aria-label={`${projectTitle} system architecture diagram`}
        className="mx-auto w-full max-w-5xl"
      >
        <defs>
          <pattern
            id={`grid-${projectSlug}`}
            width="24"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 24 0 L 0 0 0 24"
              fill="none"
              stroke="var(--border-hairline)"
              strokeWidth="0.6"
              opacity="0.6"
            />
          </pattern>
        </defs>

        <rect
          x="0"
          y="0"
          width="1060"
          height="296"
          rx="8"
          fill={`url(#grid-${projectSlug})`}
        />

        {edges.map((edge) => {
          const fromNode = nodes.find((n) => n.id === edge.from);
          const toNode = nodes.find((n) => n.id === edge.to);
          if (!fromNode || !toNode) return null;

          const x1 = scaleX(fromNode.x) + NODE_W;
          const y1 = scaleY(fromNode.y) + NODE_H / 2;
          const x2 = scaleX(toNode.x);
          const y2 = scaleY(toNode.y) + NODE_H / 2;
          const midX = Math.round((x1 + x2) / 2);
          const isConnected = activeNodeId === edge.from || activeNodeId === edge.to;

          return (
            <g key={`${edge.from}-${edge.to}`}>
              <path
                d={`M ${x1} ${y1} L ${midX} ${y1} L ${midX} ${y2} L ${x2} ${y2}`}
                fill="none"
                stroke={isConnected ? "var(--accent-matcha)" : "var(--border-hairline)"}
                strokeWidth={isConnected ? 2.2 : 1.5}
                strokeDasharray={edge.label && !isConnected ? "5 4" : undefined}
                className={isConnected ? "arch-signal-flow" : undefined}
              />
              <circle
                cx={x2}
                cy={y2}
                r={isConnected ? "3.6" : "3"}
                fill={isConnected ? "var(--accent-matcha)" : "var(--text-secondary)"}
              />
            </g>
          );
        })}

        {nodes.map((node, index) => {
          const isSelected = activeNodeId === node.id;
          const isWip = node.id === "watch-wip";
          const nx = scaleX(node.x);
          const ny = scaleY(node.y);
          const accent = isWip ? "var(--accent-camellia)" : "var(--accent-matcha)";
          return (
            <g
              key={node.id}
              ref={(el) => {
                nodeRefs.current[node.id] = el;
              }}
              role="button"
              tabIndex={isSelected ? 0 : -1}
              aria-pressed={isSelected}
              aria-label={`${node.layer}: ${node.title[locale]}`}
              onClick={() => onSelectNode(node.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectNode(node.id);
                } else if (e.key === "ArrowRight") {
                  e.preventDefault();
                  e.stopPropagation();
                  focusAndStep(index, 1);
                } else if (e.key === "ArrowLeft") {
                  e.preventDefault();
                  e.stopPropagation();
                  focusAndStep(index, -1);
                }
              }}
              className="group cursor-pointer outline-none"
            >
              {/* Active outer halo for sharper focus */}
              {isSelected ? (
                <rect
                  x={nx - 4}
                  y={ny - 4}
                  width={NODE_W + 8}
                  height={NODE_H + 8}
                  rx="11"
                  fill="none"
                  stroke={accent}
                  strokeWidth="1.5"
                  strokeOpacity="0.35"
                />
              ) : null}
              {/* Visible keyboard focus ring */}
              <rect
                x={nx - 6}
                y={ny - 6}
                width={NODE_W + 12}
                height={NODE_H + 12}
                rx="13"
                fill="none"
                stroke={accent}
                strokeWidth="2"
                className="opacity-0 group-focus-visible:opacity-100"
              />
              <rect
                x={nx}
                y={ny}
                width={NODE_W}
                height={NODE_H}
                rx="8"
                fill={isSelected ? "var(--bg-rail)" : "var(--bg-surface)"}
                stroke={isSelected ? accent : "var(--border-hairline)"}
                strokeWidth={isSelected ? 2.2 : 1.25}
              />
              <foreignObject x={nx + 10} y={ny + 8} width={NODE_W - 20} height={NODE_H - 16}>
                <div className="flex h-full flex-col justify-between overflow-hidden">
                  <p
                    className={`truncate font-mono text-[9px] font-semibold ${
                      isWip ? "text-camellia" : isSelected ? "text-matcha" : "text-muted"
                    }`}
                  >
                    {String(index + 1).padStart(2, "0")} · {node.layer}
                  </p>
                  <p className="line-clamp-2 font-display text-[13px] leading-snug text-ink">
                    {node.title[locale]}
                  </p>
                  <p className="truncate font-mono text-[9px] text-muted">
                    {node.subtitle[locale]}
                  </p>
                </div>
              </foreignObject>
            </g>
          );
        })}

        {edges.map((edge) => {
          if (!edge.label) return null;
          const fromNode = nodes.find((n) => n.id === edge.from);
          const toNode = nodes.find((n) => n.id === edge.to);
          if (!fromNode || !toNode) return null;
          const x1 = scaleX(fromNode.x) + NODE_W;
          const x2 = scaleX(toNode.x);
          const y2 = scaleY(toNode.y) + NODE_H / 2;
          const gap = Math.max(0, x2 - x1);
          const labelX = Math.round((x1 + x2) / 2);
          const labelY = y2 - 14;
          const pillW = Math.min(
            Math.max(42, edge.label.length * 5.2 + 10),
            Math.max(42, gap - 8),
          );

          return (
            <g key={`label-${edge.from}-${edge.to}`} pointerEvents="none">
              <rect
                x={labelX - pillW / 2}
                y={labelY - 10}
                width={pillW}
                height={16}
                rx="5"
                fill="var(--bg-surface)"
                stroke="var(--border-hairline)"
                strokeWidth="0.9"
              />
              <text
                x={labelX}
                y={labelY + 0.5}
                textAnchor="middle"
                fill="var(--text-secondary)"
                className="font-mono text-[8px] font-medium"
              >
                {edge.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

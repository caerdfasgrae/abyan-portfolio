"use client";

import type { ArchitectureEdge, ArchitectureNode } from "@/data/projects.types";
import type { Locale } from "@/i18n";

const NODE_W = 192;
const NODE_H = 84;

function scaleX(rawX: number): number {
  return Math.round(rawX * 1.24 - 12);
}

function scaleY(rawY: number): number {
  return Math.round(rawY * 1.06 + 6);
}

interface ArchitectureSvgCanvasProps {
  projectSlug: string;
  projectTitle: string;
  locale: Locale;
  nodes: readonly ArchitectureNode[];
  edges: readonly ArchitectureEdge[];
  activeNodeId: string;
  onSelectNode: (nodeId: string) => void;
}

export function ArchitectureSvgCanvas({
  projectSlug,
  projectTitle,
  locale,
  nodes,
  edges,
  activeNodeId,
  onSelectNode,
}: ArchitectureSvgCanvasProps) {
  return (
    <div className="hidden overflow-x-auto p-6 md:block">
      <svg
        viewBox="0 0 960 272"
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
          width="960"
          height="272"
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
                r="3.2"
                fill={isConnected ? "var(--accent-matcha)" : "var(--text-secondary)"}
              />
            </g>
          );
        })}

        {nodes.map((node) => {
          const isSelected = activeNodeId === node.id;
          const isWip = node.id === "watch-wip";
          const nx = scaleX(node.x);
          const ny = scaleY(node.y);
          return (
            <g
              key={node.id}
              role="button"
              tabIndex={0}
              aria-pressed={isSelected}
              aria-label={`${node.layer}: ${node.title[locale]}`}
              onClick={() => onSelectNode(node.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectNode(node.id);
                }
              }}
              className="cursor-pointer outline-none"
            >
              <rect
                x={nx}
                y={ny}
                width={NODE_W}
                height={NODE_H}
                rx="8"
                fill={isSelected ? "var(--bg-rail)" : "var(--bg-surface)"}
                stroke={
                  isSelected
                    ? isWip
                      ? "var(--accent-camellia)"
                      : "var(--accent-matcha)"
                    : "var(--border-hairline)"
                }
                strokeWidth={isSelected ? 2 : 1.25}
              />
              <foreignObject x={nx + 10} y={ny + 8} width={NODE_W - 20} height={NODE_H - 16}>
                <div className="flex h-full flex-col justify-between overflow-hidden">
                  <p
                    className={`truncate font-mono text-[9px] font-semibold ${
                      isWip ? "text-camellia" : isSelected ? "text-matcha" : "text-muted"
                    }`}
                  >
                    {node.layer}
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
          const labelX = Math.round((x1 + x2) / 2);
          const labelY = y2 - 14;
          const pillW = Math.max(48, edge.label.length * 6.2 + 12);

          return (
            <g key={`label-${edge.from}-${edge.to}`} pointerEvents="none">
              <rect
                x={labelX - pillW / 2}
                y={labelY - 10}
                width={pillW}
                height={15}
                rx="4"
                fill="var(--bg-surface)"
                stroke="var(--border-hairline)"
                strokeWidth="0.75"
              />
              <text
                x={labelX}
                y={labelY + 1}
                textAnchor="middle"
                fill="var(--text-secondary)"
                className="font-mono text-[8.5px] font-medium"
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

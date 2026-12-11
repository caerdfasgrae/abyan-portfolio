import type { Locale } from "@/i18n/types";

export type ProjectCategory = "fullstack" | "ai" | "tooling";

export type LocalizedText = Record<Locale, string>;

export interface ArchitectureNode {
  id: string;
  x: number;
  y: number;
  layer: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  mechanism: LocalizedText;
  tradeoff: LocalizedText;
}

export interface ArchitectureEdge {
  from: string;
  to: string;
  label?: string;
}

export interface BenchmarkRow {
  metric: LocalizedText;
  value: string;
  note: LocalizedText;
  barPercent?: number;
}

export interface CaseStudy {
  slug: string;
  indexNumber: string;
  category: ProjectCategory;
  year: string;
  repoEvidenceKey?: string;
  repoUrl?: string;
  title: LocalizedText;
  tagline: LocalizedText;
  summary: LocalizedText;
  highlightMetric: {
    value: string;
    label: LocalizedText;
  };
  stack: string[];
  context: LocalizedText;
  constraints: Record<Locale, string[]>;
  architecture: {
    nodes: ArchitectureNode[];
    edges: ArchitectureEdge[];
  };
  benchmarks: BenchmarkRow[];
}

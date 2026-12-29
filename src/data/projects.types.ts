import type { Locale } from "@/i18n/types";

export type LocalizedText = Record<Locale, string>;

export interface ProjectPublicRepo {
  label: string;
  url: string;
}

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

export interface CaseStudy {
  slug: "celengankita" | "arisu-ai";
  indexNumber: string;
  year: string;
  repoVisibility: "public" | "private";
  publicRepos: readonly ProjectPublicRepo[];
  deviceKind: "phone" | "watch-and-desktop";
  hasWipNotice?: boolean;
  wipNotice?: LocalizedText;
  title: LocalizedText;
  tagline: LocalizedText;
  summary: LocalizedText;
  stack: string[];
  engineeringHighlights: Record<Locale, readonly [string, string]>;
  story: LocalizedText;
  capabilities: Record<Locale, string[]>;
  architecture: {
    nodes: ArchitectureNode[];
    edges: ArchitectureEdge[];
  };
}

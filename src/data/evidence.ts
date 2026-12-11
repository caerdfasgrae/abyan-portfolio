import snapshot from "./evidence.snapshot.json";

export interface RepoEvidence {
  repo_url: string;
  verified_commit_count: number;
  latest_commit_sha: string | null;
  latest_commit_date: string | null;
}

export interface EvidenceSnapshot {
  schema_version: string;
  synced_at: string;
  window_since: string;
  summary: {
    total_verified_commits: number;
    tracked_repositories: number;
    celengankita_passing_tests: number;
    pedas_2026_macro_f1: number;
    gpa: string;
  };
  repositories: Record<string, RepoEvidence>;
}

export const EVIDENCE_SNAPSHOT = snapshot as EvidenceSnapshot;

export function getRepoEvidence(slug: string): RepoEvidence | null {
  return EVIDENCE_SNAPSHOT.repositories[slug] ?? null;
}

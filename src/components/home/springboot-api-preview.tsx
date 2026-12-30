"use client";

import { Lock, ShieldCheck, UserCheck } from "lucide-react";
import { useState } from "react";
import type { Locale } from "@/i18n";

type RoleMode = "ADMIN" | "STUDENT";
type EndpointId = "list" | "delete" | "import";

interface EndpointSpec {
  id: EndpointId;
  method: "GET" | "DELETE" | "POST";
  path: string;
  adminStatus: "200 OK";
  studentStatus: "200 OK" | "403 Forbidden";
  adminJson: string;
  studentJson: string;
  explanation: Record<RoleMode, Record<Locale, string>>;
}

const ENDPOINTS: readonly EndpointSpec[] = [
  {
    id: "list",
    method: "GET",
    path: "/api/students",
    adminStatus: "200 OK",
    studentStatus: "200 OK",
    adminJson: `{ "items": [{ "id": 12, "name": "Raka P.", "deleted": false }], "total": 1 }`,
    studentJson: `{ "items": [{ "id": 12, "name": "Raka P.", "deleted": false }], "total": 1 }`,
    explanation: {
      ADMIN: {
        en: "Allowed for ADMIN. Soft-deleted rows stay hidden from normal queries.",
        id: "Diizinkan untuk ADMIN. Data yang sudah soft delete otomatis disembunyikan.",
        ja: "ADMINで取得成功。論理削除された行は通常一覧から除外されます。",
      },
      STUDENT: {
        en: "Allowed for STUDENT (read-only view of active records).",
        id: "Diizinkan untuk STUDENT (hanya baca data mahasiswa aktif).",
        ja: "STUDENTでも閲覧可能（有効データの読み取りのみ）。",
      },
    },
  },
  {
    id: "delete",
    method: "DELETE",
    path: "/api/students/42",
    adminStatus: "200 OK",
    studentStatus: "403 Forbidden",
    adminJson: `{ "id": 42, "status": "SOFT_DELETED", "deletedAt": "2026-12-30T08:15Z" }`,
    studentJson: `{ "error": "FORBIDDEN", "message": "Requires ROLE_ADMIN" }`,
    explanation: {
      ADMIN: {
        en: "Marks the student inactive instead of erasing the row so history stays intact.",
        id: "Menandai data tidak aktif (bukan hapus permanen) supaya riwayat tetap aman.",
        ja: "MySQLの行を消さずに論理削除フラグを更新し、履歴を守ります。",
      },
      STUDENT: {
        en: "Blocked by Spring Security because only ADMIN can remove records.",
        id: "Ditolak oleh Spring Security karena hanya ADMIN yang boleh menghapus data.",
        ja: "Spring Securityが拒否。削除はADMIN権限のみ許可されます。",
      },
    },
  },
  {
    id: "import",
    method: "POST",
    path: "/api/students/import",
    adminStatus: "200 OK",
    studentStatus: "403 Forbidden",
    adminJson: `{ "source": "students.xlsx", "imported": 24, "skipped": 0 }`,
    studentJson: `{ "error": "FORBIDDEN", "message": "Requires ROLE_ADMIN" }`,
    explanation: {
      ADMIN: {
        en: "Parses CSV/Excel rows and records created/updated timestamps automatically.",
        id: "Membaca file CSV/Excel lalu menyimpan waktu buat/ubah data secara otomatis.",
        ja: "CSV/Excelを取り込み、作成・更新日時を自動で記録します。",
      },
      STUDENT: {
        en: "Blocked by Spring Security so students cannot overwrite class data.",
        id: "Ditolak oleh Spring Security agar mahasiswa tidak bisa mengubah data massal.",
        ja: "一括取り込みはADMIN専用のためSpring Securityでブロックされます。",
      },
    },
  },
];

const COPY: Record<
  Locale,
  { label: string; roleAria: string; endpointAria: string; simulated: string }
> = {
  en: {
    label: "Try RBAC & Soft Delete",
    roleAria: "Switch JWT role",
    endpointAria: "Select Spring Boot endpoint",
    simulated: "Simulated response mirroring the Spring Boot project rules",
  },
  id: {
    label: "Coba Cek Role & Soft Delete",
    roleAria: "Ganti role JWT",
    endpointAria: "Pilih endpoint Spring Boot",
    simulated: "Simulasi respons sesuai aturan proyek Spring Boot asli",
  },
  ja: {
    label: "権限チェックと論理削除を試す",
    roleAria: "JWTロールを切替",
    endpointAria: "APIエンドポイントを選択",
    simulated: "実プロジェクトのルールに沿った擬似レスポンス",
  },
};

export function SpringBootApiPreview({ locale }: { locale: Locale }) {
  const [role, setRole] = useState<RoleMode>("ADMIN");
  const [endpointId, setEndpointId] = useState<EndpointId>("delete");
  const active = ENDPOINTS.find((e) => e.id === endpointId) ?? ENDPOINTS[0]!;
  const status = role === "ADMIN" ? active.adminStatus : active.studentStatus;
  const jsonText = role === "ADMIN" ? active.adminJson : active.studentJson;
  const isAllowed = status.startsWith("200");
  const copy = COPY[locale];

  return (
    <div className="rounded-xl border border-stage-hairline/90 bg-[#0d1918] p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold text-stage-matcha">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{copy.label}</span>
        </span>

        <div
          role="group"
          aria-label={copy.roleAria}
          className="inline-flex rounded-full border border-stage-hairline bg-stage/80 p-0.5"
        >
          {(["ADMIN", "STUDENT"] as const).map((r) => {
            const selected = role === r;
            return (
              <button
                key={r}
                type="button"
                aria-pressed={selected}
                onClick={() => setRole(r)}
                className={`craft-interactive min-h-[36px] cursor-pointer rounded-full px-3 font-mono text-[10px] font-semibold ${
                  selected
                    ? r === "ADMIN"
                      ? "bg-stage-matcha text-[#132322]"
                      : "bg-stage-camellia text-[#1c0f12]"
                    : "text-stage-muted hover:text-stage-ink"
                }`}
              >
                {r}
              </button>
            );
          })}
        </div>
      </div>

      <div
        role="tablist"
        aria-label={copy.endpointAria}
        className="mt-3 grid gap-1.5 sm:grid-cols-3"
      >
        {ENDPOINTS.map((ep) => {
          const selected = ep.id === endpointId;
          return (
            <button
              key={ep.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setEndpointId(ep.id)}
              className={`craft-interactive flex min-h-[44px] cursor-pointer flex-col items-start justify-center rounded-lg border px-2.5 py-1.5 text-left font-mono ${
                selected
                  ? "border-stage-matcha/70 bg-stage-subtle text-stage-ink"
                  : "border-stage-hairline bg-stage/45 text-stage-muted hover:border-stage-matcha/40 hover:text-stage-ink"
              }`}
            >
              <span className="text-[9.5px] font-semibold text-stage-matcha">{ep.method}</span>
              <span className="w-full truncate text-[10px]">
                {ep.id === "import" ? "/import" : ep.path.replace("/api", "")}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-3 rounded-lg border border-stage-hairline/80 bg-[#081110] p-3">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10.5px]">
          <span className="truncate text-stage-ink">
            {active.method} {active.path}
          </span>
          <span
            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
              isAllowed
                ? "bg-stage-matcha/20 text-stage-matcha"
                : "bg-stage-camellia/20 text-stage-camellia"
            }`}
          >
            {isAllowed ? (
              <UserCheck className="h-3 w-3" aria-hidden="true" />
            ) : (
              <Lock className="h-3 w-3" aria-hidden="true" />
            )}
            <span>{status}</span>
          </span>
        </div>

        <pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-words font-mono text-[10px] leading-relaxed text-stage-muted">
          {jsonText}
        </pre>

        <p aria-live="polite" className="mt-2 border-t border-stage-hairline/60 pt-2 text-[11px] leading-relaxed text-stage-ink/90">
          {active.explanation[role][locale]}
        </p>
      </div>

      <p className="mt-2 font-mono text-[9.5px] text-stage-muted/85">{copy.simulated}</p>
    </div>
  );
}

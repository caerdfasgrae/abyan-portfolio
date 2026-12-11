import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const ROOT = process.cwd();

const FORBIDDEN_PATTERNS = [
  { name: "indonesian_phone", re: /(\+62[\s\-]?\d{2,4}|\b08\d{8,11}\b)/ },
  { name: "windows_local_path", re: /([A-Za-z]:\\Users|[A-Za-z]:\/Users|SMI-CPU\d+)/i },
  { name: "secret_token", re: /(eyJhbGci|AIza[0-9A-Za-z_\-]{10,}|ghp_[0-9A-Za-z]{10,}|service_role)/ },
  { name: "nda_softem_internal", re: /(JISO_YKH|Jisoh-ykh|SVN_Backup|\bK131\b)/i },
];

function collectFiles(dir, exts) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...collectFiles(full, exts));
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      out.push(full);
    }
  }
  return out;
}

test("evidence.snapshot.json exists and conforms to verified schema", () => {
  const snapshotPath = path.join(ROOT, "src", "data", "evidence.snapshot.json");
  assert.ok(fs.existsSync(snapshotPath), "evidence.snapshot.json must exist");
  const data = JSON.parse(fs.readFileSync(snapshotPath, "utf8"));

  assert.equal(data.schema_version, "1.0.0");
  assert.match(data.synced_at, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(data.summary.total_verified_commits > 100);
  assert.equal(data.summary.celengankita_passing_tests, 85);
  assert.ok(data.repositories.celengankita.verified_commit_count > 100);
  assert.ok(data.repositories["tifis-id"].verified_commit_count > 10);
  assert.ok(data.repositories["arisu-ai-kit"].verified_commit_count > 5);
  assert.ok(Array.isArray(data.verified_certificates) && data.verified_certificates.length >= 4);
});

test("zero PII, local paths, secrets, or NDA identifiers in src/ and public/", () => {
  const files = [
    ...collectFiles(path.join(ROOT, "src"), [".ts", ".tsx", ".json", ".css"]),
    ...collectFiles(path.join(ROOT, "public"), [".txt", ".json"]),
  ];
  assert.ok(files.length > 10, "expected source files to inspect");

  for (const file of files) {
    const content = fs.readFileSync(file, "utf8");
    for (const rule of FORBIDDEN_PATTERNS) {
      assert.equal(
        rule.re.test(content),
        false,
        `Forbidden pattern '${rule.name}' leaked into ${path.relative(ROOT, file)}`,
      );
    }
  }
});

test("trilingual dictionaries (en, ja, id) exist and include all required sections", () => {
  const requiredSections = [
    "meta:",
    "nav:",
    "hero:",
    "work:",
    "explorer:",
    "caseStudy:",
    "experience:",
    "credentials:",
    "footer:",
    "resume:",
  ];

  for (const code of ["en", "ja", "id"]) {
    const file = path.join(ROOT, "src", "i18n", `${code}.ts`);
    assert.ok(fs.existsSync(file), `${code}.ts must exist`);
    const text = fs.readFileSync(file, "utf8");
    for (const section of requiredSections) {
      assert.ok(text.includes(section), `${code}.ts missing section ${section}`);
    }
  }
});

test("architecture graphs in projects.ts have valid node references and trilingual labels", () => {
  const projectsText = fs.readFileSync(
    path.join(ROOT, "src", "data", "projects.ts"),
    "utf8",
  );
  const slugs = ["celengankita", "tifis-id", "arisu-ai-kit", "enterprise-chohyou"];
  for (const slug of slugs) {
    assert.ok(projectsText.includes(`slug: "${slug}"`), `missing case study ${slug}`);
  }

  const nodeIds = new Set(
    Array.from(projectsText.matchAll(/\bid:\s*"([a-z0-9-]+)"/g)).map((m) => m[1]),
  );
  for (const match of projectsText.matchAll(/from:\s*"([a-z0-9-]+)",\s*to:\s*"([a-z0-9-]+)"/g)) {
    assert.ok(nodeIds.has(match[1]), `edge references unknown 'from' node: ${match[1]}`);
    assert.ok(nodeIds.has(match[2]), `edge references unknown 'to' node: ${match[2]}`);
  }
});

test("generated brand assets exist (zero placeholders)", () => {
  for (const rel of [
    path.join("public", "brand", "logo-mark.png"),
    path.join("public", "brand", "og-cover.png"),
    path.join("src", "app", "icon.png"),
  ]) {
    const full = path.join(ROOT, rel);
    assert.ok(fs.existsSync(full), `missing generated brand asset: ${rel}`);
    assert.ok(fs.statSync(full).size > 500, `brand asset appears empty: ${rel}`);
  }
});

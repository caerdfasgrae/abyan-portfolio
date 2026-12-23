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

const FORBIDDEN_SELF_ASSESSMENT = [
  /85\s*\/\s*85/,
  /0-Defect/i,
  /P0\s*=\s*0/,
  /Evidence Verified/i,
];

const FORBIDDEN_PRIVATE_REPO_URLS = [
  /github\.com\/caerdfasgrae\/CelenganKita/i,
  /github\.com\/caerdfasgrae\/arisu-ai-kit/i,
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

test("curated systems list contains strictly CelenganKita and Arisu AI (with honest Smartwatch WIP notice)", () => {
  const projectsText = fs.readFileSync(path.join(ROOT, "src", "data", "projects.ts"), "utf8");
  const slugs = Array.from(projectsText.matchAll(/\bslug:\s*"([a-z0-9-]+)"/g)).map((m) => m[1]);
  assert.deepEqual(slugs, ["celengankita", "arisu-ai"]);
  assert.ok(projectsText.includes("hasWipNotice: true"), "Arisu AI must carry honest smartwatch WIP notice");
  assert.ok(projectsText.includes("Amazfit"), "Arisu AI must mention smartwatch Amazfit");
  assert.ok(projectsText.includes("arisu-computer-use"), "Arisu AI must link public arisu-computer-use repo");
  assert.ok(projectsText.includes("arisu-flow"), "Arisu AI must link public arisu-flow repo");

  const nodeIds = new Set(
    Array.from(projectsText.matchAll(/\bid:\s*"([a-z0-9-]+)"/g)).map((m) => m[1]),
  );
  for (const match of projectsText.matchAll(/from:\s*"([a-z0-9-]+)",\s*to:\s*"([a-z0-9-]+)"/g)) {
    assert.ok(nodeIds.has(match[1]), `edge references unknown 'from' node: ${match[1]}`);
    assert.ok(nodeIds.has(match[2]), `edge references unknown 'to' node: ${match[2]}`);
  }
});

test("zero broken private GitHub repo links leaked into public src/ or public/", () => {
  const files = [
    ...collectFiles(path.join(ROOT, "src"), [".ts", ".tsx", ".json"]),
    ...collectFiles(path.join(ROOT, "public"), [".txt", ".json"]),
  ];
  for (const file of files) {
    const content = fs.readFileSync(file, "utf8");
    for (const re of FORBIDDEN_PRIVATE_REPO_URLS) {
      assert.equal(
        re.test(content),
        false,
        `Private repo URL (${re}) leaked into ${path.relative(ROOT, file)}`,
      );
    }
  }
});

test("zero PII, local paths, secrets, or NDA identifiers in src/ and public/", () => {
  const files = [
    ...collectFiles(path.join(ROOT, "src"), [".ts", ".tsx", ".json", ".css"]),
    ...collectFiles(path.join(ROOT, "public"), [".txt", ".json"]),
  ];
  assert.ok(files.length > 10);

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

test("zero self-assessed vanity metrics in UI copy and data", () => {
  const files = [
    ...collectFiles(path.join(ROOT, "src", "i18n"), [".ts"]),
    ...collectFiles(path.join(ROOT, "src", "components"), [".tsx"]),
    path.join(ROOT, "src", "data", "projects.ts"),
  ];
  for (const file of files) {
    const content = fs.readFileSync(file, "utf8");
    for (const re of FORBIDDEN_SELF_ASSESSMENT) {
      assert.equal(
        re.test(content),
        false,
        `Self-assessed vanity pattern ${re} found in ${path.relative(ROOT, file)}`,
      );
    }
  }
});

test("trilingual dictionaries (en, ja, id) include PeDaS 2026, open-source strip, and all required sections", () => {
  const requiredSections = [
    "meta:",
    "nav:",
    "hero:",
    "work:",
    "honors:",
    "openSourceItems:",
    "caseStudy:",
    "experience:",
    "footer:",
    "resume:",
  ];

  for (const code of ["en", "ja", "id"]) {
    const file = path.join(ROOT, "src", "i18n", `${code}.ts`);
    assert.ok(fs.existsSync(file), `${code}.ts must exist`);
    const text = fs.readFileSync(file, "utf8");
    assert.ok(text.includes("PeDaS"), `${code}.ts must feature PeDaS 2026 honor`);
    assert.ok(text.includes("arisu-computer-use"), `${code}.ts must include public arisu-computer-use repo`);
    assert.ok(text.includes("arisu-flow"), `${code}.ts must include public arisu-flow repo`);
    for (const section of requiredSections) {
      assert.ok(text.includes(section), `${code}.ts missing section ${section}`);
    }
  }
});

test("Three.js shaders, GSAP choreography, disposal, reduced-motion fallback, and brand assets exist", () => {
  const threeFile = fs.readFileSync(
    path.join(ROOT, "src", "components", "three", "matcha-rain-scene.tsx"),
    "utf8",
  );
  assert.ok(threeFile.includes(".dispose()"), "Three.js scene must dispose resources on unmount");
  assert.ok(threeFile.includes("prefers-reduced-motion"), "Three.js scene must check prefers-reduced-motion");
  assert.ok(threeFile.includes("IntersectionObserver"), "Three.js scene must pause off-screen");
  assert.ok(threeFile.includes("webglcontextlost"), "Three.js scene must handle webglcontextlost");

  const livingCanvasFile = fs.readFileSync(
    path.join(ROOT, "src", "components", "three", "hero-living-canvas.ts"),
    "utf8",
  );
  assert.ok(livingCanvasFile.includes("geometry.dispose()"), "Living canvas must dispose geometry");
  assert.ok(livingCanvasFile.includes("material.dispose()"), "Living canvas must dispose material");
  assert.ok(livingCanvasFile.includes("loadedTexture.dispose()"), "Living canvas must dispose loaded GPU texture");

  const spotlightFile = fs.readFileSync(
    path.join(ROOT, "src", "components", "home", "gallery-spotlight-band.tsx"),
    "utf8",
  );
  assert.equal(
    spotlightFile.includes("useState"),
    false,
    "GallerySpotlightBand must drive spotlight via CSS vars + rAF without React useState rerenders",
  );

  const gsapFile = fs.readFileSync(
    path.join(ROOT, "src", "components", "motion", "editorial-scroll-choreography.tsx"),
    "utf8",
  );
  assert.ok(gsapFile.includes("gsap.context("), "GSAP choreography must wrap animations in gsap.context()");
  assert.ok(gsapFile.includes("ctx.revert()"), "GSAP choreography must revert cleanly on unmount");
  assert.ok(gsapFile.includes("prefers-reduced-motion"), "GSAP choreography must honor prefers-reduced-motion");

  const dewGlassFile = fs.readFileSync(
    path.join(ROOT, "src", "components", "home", "dew-glass-stage.tsx"),
    "utf8",
  );
  assert.equal(
    dewGlassFile.includes("useState"),
    false,
    "DewGlassStage must drive tilt via CSS vars + rAF without React useState rerenders",
  );

  for (const rel of [
    path.join("public", "brand", "logo-mark.png"),
    path.join("public", "brand", "og-cover.png"),
    path.join("src", "app", "icon.png"),
  ]) {
    const full = path.join(ROOT, rel);
    assert.ok(fs.existsSync(full), `missing brand asset: ${rel}`);
    assert.ok(fs.statSync(full).size > 500, `brand asset appears empty: ${rel}`);
  }
});

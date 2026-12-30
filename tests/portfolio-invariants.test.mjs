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
  { name: "unstable_railway_link", re: /railway\.app/i },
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

test("curated systems list contains CelenganKita and Arisu Automation while Arisu Watch lives in archiveItems with WIP disclosure", () => {
  const projectsText = fs.readFileSync(path.join(ROOT, "src", "data", "projects.ts"), "utf8");
  const slugs = Array.from(projectsText.matchAll(/\bslug:\s*"([a-z0-9-]+)"/g)).map((m) => m[1]);
  assert.deepEqual(slugs, ["celengankita", "arisu-ai"]);
  assert.ok(projectsText.includes("Arisu Automation"), "Project 02 must be framed as Arisu Automation");
  assert.ok(projectsText.includes("arisu-computer-use"), "Arisu Automation must link public arisu-computer-use repo");
  assert.ok(projectsText.includes("arisu-flow"), "Arisu Automation must link public arisu-flow repo");

  for (const code of ["en", "id", "ja"]) {
    const dictText = fs.readFileSync(path.join(ROOT, "src", "i18n", `${code}.ts`), "utf8");
    assert.ok(dictText.includes('id: "arisu-watch"'), `${code}.ts must list arisu-watch under archiveItems`);
    assert.ok(dictText.includes("Amazfit"), `${code}.ts arisu-watch must mention Amazfit`);
    assert.ok(/WIP|試作/.test(dictText), `${code}.ts arisu-watch must keep honest WIP/prototype disclosure`);
  }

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

test("zero PII, local paths, secrets, NDA identifiers, or unstable Railway links in src/ and public/", () => {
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

test("trilingual dictionaries (en, ja, id) include PeDaS 2026, open-source strip, earlier builds archive, and Ninomiya details", () => {
  const requiredSections = [
    "meta:",
    "nav:",
    "hero:",
    "work:",
    "archiveItems:",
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
    assert.ok(text.includes("Changhong AR"), `${code}.ts must include Changhong AR earlier build`);
    assert.ok(text.includes("Obentou"), `${code}.ts must include Ninomiya Obentou internal workflow tool`);
    for (const section of requiredSections) {
      assert.ok(text.includes(section), `${code}.ts missing section ${section}`);
    }
  }
});

test("Three.js calm 3D botanical + Komorebi hero, Dark Mode default, Experience layout hygiene, disposal, and self-hosted assets exist", () => {
  const rootLayoutFile = fs.readFileSync(path.join(ROOT, "src", "app", "layout.tsx"), "utf8");
  assert.ok(
    rootLayoutFile.includes('className="dark"'),
    "Root layout must default to Dark Mode (Night Pine) on SSR to prevent white flash",
  );
  assert.ok(
    rootLayoutFile.includes("stored === 'light'"),
    "Theme init script must keep Dark Mode as default unless user explicitly stored light",
  );

  const threeSceneFile = fs.readFileSync(
    path.join(ROOT, "src", "components", "three", "matcha-komorebi-scene.tsx"),
    "utf8",
  );
  assert.equal(
    /import\s+\*\s+as\s+THREE/.test(threeSceneFile),
    false,
    "Three.js scene must use named imports instead of namespace import * as THREE",
  );
  assert.ok(threeSceneFile.includes("OrthographicCamera"), "Hero scene must keep static OrthographicCamera for Komorebi");
  assert.ok(threeSceneFile.includes("PerspectiveCamera"), "Hero scene must render 3D sculpted tea leaves on static PerspectiveCamera");
  assert.ok(threeSceneFile.includes(".dispose()"), "Three.js scene must dispose resources on unmount");
  assert.ok(threeSceneFile.includes("prefers-reduced-motion"), "Three.js scene must check prefers-reduced-motion");
  assert.ok(threeSceneFile.includes("IntersectionObserver"), "Three.js scene must pause off-screen");
  assert.ok(threeSceneFile.includes("visibilitychange"), "Three.js scene must pause on hidden tab");
  assert.ok(threeSceneFile.includes("webglcontextlost"), "Three.js scene must handle webglcontextlost");
  assert.ok(
    threeSceneFile.includes('powerPreference: "low-power"'),
    "Three.js scene must request low-power GPU profile for deployed laptops/mobile",
  );

  for (const threeRel of [
    "matcha-komorebi-shader.ts",
    "botanical-leaves.ts",
    "leaf-geometry.ts",
    "leaf-textures.ts",
  ]) {
    const modContent = fs.readFileSync(
      path.join(ROOT, "src", "components", "three", threeRel),
      "utf8",
    );
    assert.equal(
      /import\s+\*\s+as\s+THREE/.test(modContent),
      false,
      `${threeRel} must use named imports instead of namespace import * as THREE`,
    );
  }

  const komorebiShaderFile = fs.readFileSync(
    path.join(ROOT, "src", "components", "three", "matcha-komorebi-shader.ts"),
    "utf8",
  );
  assert.ok(komorebiShaderFile.includes("geometry.dispose()"), "Komorebi shader must dispose geometry");
  assert.ok(komorebiShaderFile.includes("material.dispose()"), "Komorebi shader must dispose material");

  const leavesFile = fs.readFileSync(
    path.join(ROOT, "src", "components", "three", "botanical-leaves.ts"),
    "utf8",
  );
  assert.ok(leavesFile.includes("geometries.forEach((g) => g.dispose())"), "Botanical leaves must dispose geometries");
  assert.ok(leavesFile.includes("materials.forEach((m) => m.dispose())"), "Botanical leaves must dispose materials");
  assert.ok(leavesFile.includes("textures.forEach((t) => t.dispose())"), "Botanical leaves must dispose textures");

  const experienceFile = fs.readFileSync(
    path.join(ROOT, "src", "components", "home", "experience-timeline.tsx"),
    "utf8",
  );
  assert.equal(
    experienceFile.includes("-mx-"),
    false,
    "Experience cards must not use negative horizontal margins that collide with the vertical timeline spine",
  );
  assert.equal(
    experienceFile.includes("experience-row-rail"),
    false,
    "Experience cards must not render a redundant second vertical green bar beside the main timeline spine",
  );

  const blenderSpecFile = path.join(ROOT, "docs", "desk-3d-blender-spec.md");
  assert.ok(fs.existsSync(blenderSpecFile), "Phase 2 Blender .glb specification docs/desk-3d-blender-spec.md must exist");
  const blenderSpecText = fs.readFileSync(blenderSpecFile, "utf8");
  assert.ok(blenderSpecText.includes("DESK_WATCH_AMAZFIT"), "Blender spec must define Amazfit Bip Max slot");

  const cssFile = fs.readFileSync(path.join(ROOT, "src", "app", "globals.css"), "utf8");
  assert.equal(
    cssFile.includes("experience-focus-list"),
    false,
    "Experience timeline must not dim non-hovered sibling items",
  );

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
  assert.equal(
    gsapFile.includes("data-hero-parallax"),
    false,
    "Hero opposing scrub parallax must remain disabled for vestibular comfort",
  );

  const dewGlassFile = fs.readFileSync(
    path.join(ROOT, "src", "components", "home", "dew-glass-stage.tsx"),
    "utf8",
  );
  assert.equal(
    dewGlassFile.includes("useState"),
    false,
    "DewGlassStage must drive specular sheen via CSS vars + rAF without React useState rerenders",
  );
  assert.equal(
    dewGlassFile.includes("--rx"),
    false,
    "DewGlassStage must not tilt interactive controls",
  );

  for (const rel of [
    path.join("public", "brand", "logo-mark.png"),
    path.join("public", "brand", "og-cover.png"),
    path.join("public", "brand", "profile-resume.webp"),
    path.join("public", "archive", "changhong-ar-showcase.webp"),
    path.join("src", "app", "icon.png"),
  ]) {
    const full = path.join(ROOT, rel);
    assert.ok(fs.existsSync(full), `missing self-hosted asset: ${rel}`);
    const size = fs.statSync(full).size;
    assert.ok(size > 500, `asset appears empty: ${rel}`);
    assert.ok(size < 260 * 1024, `asset exceeds 260 KB deployment budget (${size} bytes): ${rel}`);
  }

  const valleyHero = path.join(ROOT, "public", "scenes", "matcha-valley.webp");
  assert.ok(fs.existsSync(valleyHero), "missing full-bleed Hero backdrop public/scenes/matcha-valley.webp");
  assert.ok(fs.statSync(valleyHero).size < 250 * 1024, "matcha-valley.webp exceeds 250 KB budget");
});

test("Phase 2 3D Desk route, manifest, named Three.js imports, lifecycle guardrails, and object naming contract", () => {
  const requiredFiles = [
    path.join("src", "app", "[locale]", "desk", "page.tsx"),
    path.join("src", "components", "desk", "desk-props.ts"),
    path.join("src", "components", "desk", "desk-scene-canvas.tsx"),
    path.join("src", "components", "desk", "desk-experience.tsx"),
    path.join("public", "models", "desk", "manifest.json"),
  ];
  for (const rel of requiredFiles) {
    assert.ok(fs.existsSync(path.join(ROOT, rel)), `missing Phase 2 3D Desk file: ${rel}`);
  }

  const manifestRaw = fs.readFileSync(path.join(ROOT, "public", "models", "desk", "manifest.json"), "utf8");
  const manifest = JSON.parse(manifestRaw);
  assert.ok(Array.isArray(manifest.bundles), "public/models/desk/manifest.json must contain an array 'bundles'");

  const deskDir = path.join(ROOT, "src", "components", "desk");
  const deskFiles = collectFiles(deskDir, [".ts", ".tsx"]);
  assert.ok(deskFiles.length >= 3, "src/components/desk/ must contain desk modules");
  for (const file of deskFiles) {
    const content = fs.readFileSync(file, "utf8");
    assert.equal(
      /import\s+\*\s+as\s+THREE/.test(content),
      false,
      `${path.relative(ROOT, file)} must use named imports instead of namespace import * as THREE`,
    );
  }

  const canvasFile = fs.readFileSync(path.join(deskDir, "desk-scene-canvas.tsx"), "utf8");
  assert.ok(canvasFile.includes(".dispose()"), "desk-scene-canvas.tsx must dispose Three.js resources on unmount");
  assert.ok(canvasFile.includes("prefers-reduced-motion"), "desk-scene-canvas.tsx must respect prefers-reduced-motion");
  assert.ok(canvasFile.includes("IntersectionObserver"), "desk-scene-canvas.tsx must pause off-screen via IntersectionObserver");
  assert.ok(canvasFile.includes("visibilitychange"), "desk-scene-canvas.tsx must pause on hidden tab via visibilitychange");
  assert.ok(canvasFile.includes("webglcontextlost"), "desk-scene-canvas.tsx must handle webglcontextlost");
  assert.ok(
    canvasFile.includes('powerPreference: "low-power"'),
    'desk-scene-canvas.tsx must request powerPreference: "low-power"',
  );

  const propsFile = fs.readFileSync(path.join(deskDir, "desk-props.ts"), "utf8");
  for (const objName of [
    "DESK_MONITOR_ARISU",
    "DESK_PHONE_CELENGAN",
    "DESK_WATCH_AMAZFIT",
    "DESK_MATCHA_CHAWAN",
    "DESK_TURNTABLE_LOFI",
    "DESK_WINDOW_VALLEY",
  ]) {
    assert.ok(propsFile.includes(objName), `desk-props.ts must include object contract id ${objName}`);
  }
});

test("Phase 2 v4.0 Cinema 3D Desk modules, soft shadows, PMREM reflections, weather-reactive audio, and HUD/tour guardrails", () => {
  const deskDir = path.join(ROOT, "src", "components", "desk");
  const v4Files = [
    "desk-textures.ts",
    "desk-shaders.ts",
    "desk-room-decor.ts",
    "desk-props-craft.ts",
  ];
  for (const rel of v4Files) {
    assert.ok(fs.existsSync(path.join(deskDir, rel)), `missing Phase 2 v4.0 desk module: ${rel}`);
  }

  const allDeskFiles = collectFiles(deskDir, [".ts", ".tsx"]);
  assert.ok(allDeskFiles.length >= v4Files.length + 5, "src/components/desk/ must include all v4.0 modules");
  for (const file of allDeskFiles) {
    const content = fs.readFileSync(file, "utf8");
    assert.equal(
      /import\s+\*\s+as\s+THREE/.test(content),
      false,
      `${path.relative(ROOT, file)} must not use namespace import * as THREE`,
    );
  }

  const canvasFile = fs.readFileSync(path.join(deskDir, "desk-scene-canvas.tsx"), "utf8");
  assert.ok(canvasFile.includes("PCFSoftShadowMap"), "desk-scene-canvas.tsx must enable PCFSoftShadowMap");
  assert.ok(canvasFile.includes("PMREMGenerator"), "desk-scene-canvas.tsx must configure PMREMGenerator reflections");
  assert.ok(canvasFile.includes(".dispose()"), "desk-scene-canvas.tsx must dispose Three.js and PMREM resources");

  const audioFile = fs.readFileSync(path.join(deskDir, "desk-lofi-audio.ts"), "utf8");
  assert.ok(/\bsetMode\b/.test(audioFile), "desk-lofi-audio.ts must export weather-reactive setMode(isDark)");

  for (const uiFile of ["desk-experience.tsx", "desk-prop-drawer.tsx"]) {
    const uiContent = fs.readFileSync(path.join(deskDir, uiFile), "utf8");
    assert.equal(uiContent.includes("transition-all"), false, `${uiFile} must not use transition-all`);
    assert.equal(/\bh-screen\b/.test(uiContent), false, `${uiFile} must use dvh instead of h-screen`);
    assert.equal(uiContent.includes("animate-pulse"), false, `${uiFile} must not use animate-pulse`);
    assert.equal(uiContent.includes("<Sparkles"), false, `${uiFile} must not render <Sparkles>`);
  }

  const expFile = fs.readFileSync(path.join(deskDir, "desk-experience.tsx"), "utf8");
  assert.ok(expFile.includes("cameraPreset"), "desk-experience.tsx must wire cameraPreset state");
  assert.ok(expFile.includes("setMode(isDark)"), "desk-experience.tsx must sync weather-reactive audio mode");
  assert.ok(expFile.includes("tourPosition"), "desk-experience.tsx must pass tourPosition to DeskPropDrawer");

  const drawerFile = fs.readFileSync(path.join(deskDir, "desk-prop-drawer.tsx"), "utf8");
  assert.ok(drawerFile.includes("ArrowLeft"), "desk-prop-drawer.tsx must support ArrowLeft tour navigation");
  assert.ok(drawerFile.includes("ArrowRight"), "desk-prop-drawer.tsx must support ArrowRight tour navigation");
  assert.ok(drawerFile.includes('role="dialog"'), 'desk-prop-drawer.tsx must preserve role="dialog"');
  assert.ok(drawerFile.includes('aria-modal="true"'), 'desk-prop-drawer.tsx must preserve aria-modal="true"');
});

test("v4.1 Matcha & Rain Monograph identity scrub, uniform locale switcher, ErrorBoundary, and 5-stop Tour", () => {
  const dirs = [
    ...collectFiles(path.join(ROOT, "src"), [".ts", ".tsx", ".css"]),
    ...collectFiles(path.join(ROOT, "public"), [".txt", ".json"]),
    path.join(ROOT, "DESIGN.md"),
  ];
  for (const file of dirs) {
    if (!fs.existsSync(file)) continue;
    const content = fs.readFileSync(file, "utf8");
    assert.equal(/nasywa/i.test(content), false, `Legacy name 'Nasywa' found in ${path.relative(ROOT, file)}`);
    assert.equal(/kyoto|京都/i.test(content), false, `Legacy 'Kyoto' trope found in ${path.relative(ROOT, file)}`);
  }

  const railControls = fs.readFileSync(path.join(ROOT, "src", "components", "layout", "rail-controls.tsx"), "utf8");
  assert.ok(railControls.includes("日本語"), "rail-controls.tsx must use uniform 日本語 locale label");

  const loaderFile = fs.readFileSync(path.join(ROOT, "src", "components", "desk", "desk-scene-loader.tsx"), "utf8");
  assert.ok(loaderFile.includes("DeskWebGLErrorBoundary"), "desk-scene-loader.tsx must wrap canvas in WebGL ErrorBoundary");
  assert.ok(loaderFile.includes("PreloaderView"), "desk-scene-loader.tsx must render progressive monograph preloader");

  const tourBarPath = path.join(ROOT, "src", "components", "desk", "desk-tour-bar.tsx");
  assert.ok(fs.existsSync(tourBarPath), "desk-tour-bar.tsx must exist for the 5-stop guided tour");
  const tourBar = fs.readFileSync(tourBarPath, "utf8");
  assert.ok(tourBar.includes("DESK_TOUR_STOPS"), "desk-tour-bar.tsx must export DESK_TOUR_STOPS");

  const hudBars = fs.readFileSync(path.join(ROOT, "src", "components", "desk", "desk-hud-bars.tsx"), "utf8");
  assert.ok(hudBars.includes('aria-hidden="true"') && hudBars.includes(">AZ<"), "AZ monogram badge must be aria-hidden");
  assert.ok(hudBars.includes("min-w-[5ch]"), "WIB/JST clock slots must lock width with min-w-[5ch]");
  assert.ok(hudBars.includes("group-focus-visible:opacity-100"), "Studio Utility Rail tooltips must appear on focus-visible");

  const deskExp = fs.readFileSync(path.join(ROOT, "src", "components", "desk", "desk-experience.tsx"), "utf8");
  assert.ok(deskExp.includes('pLofi: "Audio"') || deskExp.includes('pLofi: "Audio Corner"'), "en camera preset must use clear Audio label");
  assert.ok(deskExp.includes('pLofi: "Audio"') || deskExp.includes('pLofi: "Sudut Audio"'), "id camera preset must use clear Audio label");
  assert.ok(deskExp.includes('pLofi: "オーディオ"') || deskExp.includes('pLofi: "オーディオ側"'), "ja camera preset must use clear オーディオ label");
  assert.equal(deskExp.includes('pLofi: "Lo-Fi"'), false, "Ambiguous Lo-Fi camera preset label must not remain");
  const greetingAudio = path.join(ROOT, "public", "audio", "arisu-greeting.mp3");
  assert.ok(fs.existsSync(greetingAudio), "public/audio/arisu-greeting.mp3 must exist");
  assert.ok(fs.statSync(greetingAudio).size > 10_000, "arisu-greeting.mp3 appears empty or truncated");

  assert.ok(loaderFile.includes("StudioFallbackPanel"), "desk-scene-loader.tsx must render StudioFallbackPanel on error/stall");
  assert.ok(loaderFile.includes("reachedReadyRef"), "desk-scene-loader.tsx must guard slow-load stall timeout");

  const deskPage = fs.readFileSync(path.join(ROOT, "src", "app", "[locale]", "desk", "page.tsx"), "utf8");
  assert.ok(deskPage.includes('"@type": "Person"'), "/desk page.tsx must include Person JSON-LD");
  assert.ok(deskPage.includes("<noscript>"), "/desk page.tsx must include noscript contact/crawler links");
  assert.ok(deskPage.includes("abyannz2003@gmail.com") && deskPage.includes("/llms.txt"), "/desk page.tsx must expose email and /llms.txt");
});

test("default Lite root entry, calm Hero leaf wake physics, and jitter-free dual-ref MagneticCta", () => {
  const rootPage = fs.readFileSync(path.join(ROOT, "src", "app", "page.tsx"), "utf8");
  assert.ok(rootPage.includes('redirect("/en")'), "Root / must immediately redirect to /en (Lite mode)");
  assert.ok(
    rootPage.includes('mode === "3d"') && rootPage.includes('redirect("/en/desk")'),
    "Root / must support ?mode=3d or ?mode=desk redirect to /en/desk",
  );

  const leavesFile = fs.readFileSync(
    path.join(ROOT, "src", "components", "three", "botanical-leaves.ts"),
    "utf8",
  );
  assert.ok(
    leavesFile.includes("MathUtils.smoothstep(a.age"),
    "Botanical leaves must use monotonic age-based entryFade instead of position-based shrinking",
  );
  assert.ok(
    leavesFile.includes("Math.max(0.16"),
    "Botanical leaves must clamp forward horizontal drift so leaves never fly backwards",
  );

  const magneticFile = fs.readFileSync(
    path.join(ROOT, "src", "components", "motion", "magnetic-cta.tsx"),
    "utf8",
  );
  assert.ok(
    magneticFile.includes("wrapperRef") && magneticFile.includes("innerRef"),
    "MagneticCta must separate static wrapperRef measurement from transformed innerRef",
  );
});

test("Desk v7.2 Full Craft: HTML revalidation headers, ChunkLoadError recovery, living wall props & anti-slop guardrails", () => {
  const nextConfig = fs.readFileSync(path.join(ROOT, "next.config.mjs"), "utf8");
  assert.ok(
    nextConfig.includes("public, max-age=0, must-revalidate"),
    "next.config.mjs must revalidate HTML routes immediately so stale tabs never hit ChunkLoadError after deploy",
  );
  assert.equal(
    nextConfig.includes("stale-while-revalidate"),
    false,
    "next.config.mjs must not serve stale-while-revalidate HTML across deploys",
  );

  for (const errRel of ["src/app/error.tsx", "src/app/global-error.tsx"]) {
    const errContent = fs.readFileSync(path.join(ROOT, errRel), "utf8");
    assert.ok(errContent.includes("ChunkLoadError"), `${errRel} must handle ChunkLoadError recovery`);
    assert.ok(errContent.includes("sessionStorage"), `${errRel} must guard auto-reload loop via sessionStorage`);
  }

  const propsContent = fs.readFileSync(path.join(ROOT, "src", "components", "desk", "desk-props.ts"), "utf8");
  for (const id of ["DESK_WALL_PORTRAIT", "DESK_WALL_PEGBOARD", "DESK_WASHI_LANTERN"]) {
    assert.ok(propsContent.includes(id), `desk-props.ts must register ${id}`);
  }

  for (const uiRel of [
    "src/components/desk/desk-portrait-lightbox.tsx",
    "src/components/desk/desk-audio-mixer.tsx",
  ]) {
    const uiContent = fs.readFileSync(path.join(ROOT, uiRel), "utf8");
    assert.equal(uiContent.includes("transition-all"), false, `${uiRel} must not use transition-all`);
    assert.equal(/\bh-screen\b/.test(uiContent), false, `${uiRel} must use dvh instead of h-screen`);
    assert.equal(uiContent.includes("animate-pulse"), false, `${uiRel} must not use animate-pulse`);
    assert.equal(uiContent.includes("<Sparkles"), false, `${uiRel} must not render <Sparkles>`);
  }
});

test("branding stays focused on Software & AI Engineering and portrait caption cites Shibuya, Tokyo", () => {
  const lightbox = fs.readFileSync(
    path.join(ROOT, "src", "components", "desk", "desk-portrait-lightbox.tsx"),
    "utf8",
  );
  const props = fs.readFileSync(
    path.join(ROOT, "src", "components", "desk", "desk-props.ts"),
    "utf8",
  );
  assert.ok(lightbox.includes("Shibuya") && lightbox.includes("渋谷"), "lightbox must cite Shibuya / 渋谷");
  assert.ok(props.includes("Shibuya") && props.includes("渋谷"), "desk-props must cite Shibuya / 渋谷");

  const forbiddenBranding = [
    /Jakarta\s*(↔|&|—)\s*Saitama/i,
    /JKT\s*↔\s*SAITAMA/i,
    /Saitama\s+Morning/i,
    /ジャカルタ\s*(↔|＆|&)\s*埼玉/,
    /factory\s+floor/i,
    /local[\s-]first\s+ai/i,
    /\blocal\s+ai\b/i,
    /ai\s+lokal/i,
    /ローカルAI/,
    /Software\s*&\s*AI\s+Engineer/i,
    /ソフトウェア\s*&\s*AI\s*エンジニア/,
  ];
  const files = [
    ...collectFiles(path.join(ROOT, "src"), [".ts", ".tsx", ".css"]),
    path.join(ROOT, "public", "llms.txt"),
  ];
  for (const file of files) {
    const content = fs.readFileSync(file, "utf8");
    for (const re of forbiddenBranding) {
      assert.equal(
        re.test(content),
        false,
        `Repetitive location branding ${re} found in ${path.relative(ROOT, file)}`,
      );
    }
  }
});

test("Lite Mode Full Craft: unified 01–04 kickers, zero arisu-local, trophy lightbox & 3D studio invitation", () => {
  const hero = fs.readFileSync(path.join(ROOT, "src", "components", "home", "matcha-hero.tsx"), "utf8");
  const systems = fs.readFileSync(path.join(ROOT, "src", "components", "home", "systems-showcase.tsx"), "utf8");
  const honors = fs.readFileSync(path.join(ROOT, "src", "components", "home", "honors-section.tsx"), "utf8");
  const experience = fs.readFileSync(path.join(ROOT, "src", "components", "home", "experience-timeline.tsx"), "utf8");
  assert.ok(hero.includes("01 / INTRO"), "Hero kicker must be 01 / INTRO");
  assert.ok(systems.includes("02 / FEATURED SYSTEMS"), "Systems kicker must be 02 / FEATURED SYSTEMS");
  assert.ok(honors.includes("03 / HONORS & OPEN SOURCE"), "Honors kicker must be 03 / HONORS & OPEN SOURCE");
  assert.ok(experience.includes("04 / EXPERIENCE & EDUCATION"), "Experience kicker must be 04 / EXPERIENCE & EDUCATION");

  for (const file of collectFiles(path.join(ROOT, "src"), [".ts", ".tsx"])) {
    const content = fs.readFileSync(file, "utf8");
    assert.equal(content.includes("arisu-local"), false, `Legacy 'arisu-local' found in ${path.relative(ROOT, file)}`);
  }

  for (const rel of [
    "src/components/home/honor-trophy-card.tsx",
    "src/components/home/studio-desk-invitation.tsx",
  ]) {
    const full = path.join(ROOT, rel);
    assert.ok(fs.existsSync(full), `missing Lite Mode craft component: ${rel}`);
    const content = fs.readFileSync(full, "utf8");
    assert.equal(content.includes("transition-all"), false, `${rel} must not use transition-all`);
    assert.equal(/\bh-screen\b/.test(content), false, `${rel} must use dvh instead of h-screen`);
    assert.equal(content.includes("animate-pulse"), false, `${rel} must not use animate-pulse`);
    assert.equal(content.includes("<Sparkles"), false, `${rel} must not render <Sparkles>`);
  }
});

test("Portfolio v7.3 Top-1% Craft: 06 kicker, 8/6 desk counts, fallback shift, focus trap, OG routes & clean docs", () => {
  const invite = fs.readFileSync(
    path.join(ROOT, "src", "components", "home", "studio-desk-invitation.tsx"),
    "utf8",
  );
  assert.ok(invite.includes("06 / INTERACTIVE 3D STUDIO"), "3D Desk invitation kicker must align with sidebar 06");
  assert.ok(invite.includes("desk-studio-preview.webp"), "3D Desk invitation must showcase real 3D studio preview");
  assert.ok(invite.includes("?focus="), "3D Desk invitation must offer direct ?focus= deep links");
  assert.ok(invite.includes("8 Exhibits · 5 Controls"), "3D Desk tag must state 8 Exhibits · 5 Controls");

  const experienceTimeline = fs.readFileSync(
    path.join(ROOT, "src", "components", "home", "experience-timeline.tsx"),
    "utf8",
  );
  assert.ok(experienceTimeline.includes("JapanInternshipGallery"), "Ninomiya Japan internship card must render JapanInternshipGallery");
  for (const japanFile of [
    "ninomiya-team.webp",
    "ninomiya-picking.webp",
    "ninomiya-baritori.webp",
    "ninomiya-certificate.webp",
    "ninomiya-chichibu.webp",
    "japan-shibuya-offday.webp",
  ]) {
    assert.ok(fs.existsSync(path.join(ROOT, "public", "archive", "japan", japanFile)), `missing Japan gallery photo: ${japanFile}`);
  }
  for (const arFile of [
    "changhong-ar-tv.webp",
    "changhong-ar-ac.webp",
    "changhong-ar-fridge.webp",
  ]) {
    assert.ok(fs.existsSync(path.join(ROOT, "public", "archive", arFile)), `missing Changhong AR photo: ${arFile}`);
  }

  assert.ok(
    fs.existsSync(path.join(ROOT, "public", "scenes", "desk-studio-preview.webp")),
    "3D desk poster backdrop public/scenes/desk-studio-preview.webp must exist",
  );

  const deskExp = fs.readFileSync(path.join(ROOT, "src", "components", "desk", "desk-experience.tsx"), "utf8");
  assert.ok(
    deskExp.includes('prop.id !== "DESK_MONITOR_ARISU"'),
    "DRAWER_PROPS must exclude DESK_MONITOR_ARISU so pagination starts at 01 / 06",
  );
  assert.ok(deskExp.includes("All 8 studio exhibits discovered"), "Discovery completion toast must reflect 8 exhibits");
  assert.ok(deskExp.includes("drawerOpen={drawerProp !== null}"), "DeskExperience must pass drawerOpen to DeskSceneLoader");

  const deskCanvas = fs.readFileSync(path.join(ROOT, "src", "components", "desk", "desk-scene-canvas.tsx"), "utf8");
  assert.ok(deskCanvas.includes("md:pr-[464px]"), "Static Desk View fallback must shift right padding when drawer opens");
  assert.ok(deskCanvas.includes("/scenes/desk-studio-preview.webp"), "Static Desk View must render subtle poster backdrop");

  const deskLoader = fs.readFileSync(path.join(ROOT, "src", "components", "desk", "desk-scene-loader.tsx"), "utf8");
  assert.ok(deskLoader.includes("/scenes/desk-studio-preview.webp"), "PreloaderView must render 3D desk poster backdrop");

  const tourBar = fs.readFileSync(path.join(ROOT, "src", "components", "desk", "desk-tour-bar.tsx"), "utf8");
  assert.ok(tourBar.includes("DESK_PLAQUE_PEDAS"), "Guided tour must highlight PeDaS 2026 #1 plaque");
  assert.ok(tourBar.includes("onToggleAutoPlay"), "Guided tour must support Auto-Play / Pause toggle");

  const focusTrapPath = path.join(ROOT, "src", "hooks", "use-dialog-focus-trap.ts");
  assert.ok(fs.existsSync(focusTrapPath), "useDialogFocusTrap hook must exist");
  for (const rel of [
    "src/components/layout/command-palette.tsx",
    "src/components/desk/desk-prop-drawer.tsx",
    "src/components/desk/desk-portrait-lightbox.tsx",
    "src/components/desk/desk-audio-mixer.tsx",
    "src/components/desk/desk-monitor-portal.tsx",
  ]) {
    const content = fs.readFileSync(path.join(ROOT, rel), "utf8");
    assert.ok(content.includes("useDialogFocusTrap"), `${rel} must wire useDialogFocusTrap`);
  }

  for (const ogRel of [
    "src/app/[locale]/opengraph-image.tsx",
    "src/app/[locale]/desk/opengraph-image.tsx",
    "src/app/[locale]/work/[slug]/opengraph-image.tsx",
    "src/app/[locale]/resume/opengraph-image.tsx",
  ]) {
    assert.ok(fs.existsSync(path.join(ROOT, ogRel)), `Missing route-specific OG image: ${ogRel}`);
  }

  const llms = fs.readFileSync(path.join(ROOT, "public", "llms.txt"), "utf8");
  assert.ok(llms.includes("## Design Intent & Conscious Constraints"), "llms.txt must document Design Intent & Conscious Constraints");

  const readme = fs.readFileSync(path.join(ROOT, "README.md"), "utf8");
  assert.equal(/[A-Za-z]:\\Users\\/.test(readme), false, "README.md must not leak local Windows paths");
  assert.equal(/SMI-CPU\d+/i.test(readme), false, "README.md must not leak workstation hostnames");
});

test("Factual accuracy & Bahasa Abyan guardrails: ARCore (no Vuforia), Gemini Vision (no Cloud Vision), PeDaS LinearSVC+LightGBM, and 44px mobile touch targets", () => {
  const publicFiles = [
    ...collectFiles(path.join(ROOT, "src"), [".ts", ".tsx"]),
    path.join(ROOT, "public", "llms.txt"),
  ];
  for (const file of publicFiles) {
    const content = fs.readFileSync(file, "utf8");
    assert.equal(
      /\bvuforia\b/i.test(content),
      false,
      `Inaccurate 'Vuforia' reference found in ${path.relative(ROOT, file)} (Changhong AR uses ARCore + AR Foundation)`,
    );
    assert.equal(
      /cloud\s+vision|クラウドVision/i.test(content),
      false,
      `Ambiguous 'Cloud Vision' phrasing found in ${path.relative(ROOT, file)} (CelenganKita uses Gemini Vision)`,
    );
  }

  const enDict = fs.readFileSync(path.join(ROOT, "src", "i18n", "en.ts"), "utf8");
  const projectsData = fs.readFileSync(path.join(ROOT, "src", "data", "projects.ts"), "utf8");
  assert.ok(enDict.includes("ARCore"), "Changhong AR must cite ARCore markerless plane detection");
  assert.ok(enDict.includes("LinearSVC") && enDict.includes("LightGBM"), "PeDaS must cite LinearSVC + LightGBM");
  assert.ok(projectsData.includes("Gemini Vision"), "CelenganKita must cite Gemini Vision");

  const tourBar = fs.readFileSync(path.join(ROOT, "src", "components", "desk", "desk-tour-bar.tsx"), "utf8");
  assert.equal(tourBar.includes("min-h-[42px]"), false, "desk-tour-bar.tsx must keep >=44px mobile touch targets");
});

test("v8.0 Practice-First junior dev voice, zero Japan-bridge claims, dual PeDaS photos, interactive proofs, and clean 3D Desk dock", () => {
  const forbiddenVoice = [
    /Indonesia[\s–-]Japan\s+bridge/i,
    /jembatan\s+Indonesia\s+dan\s+Jepang/i,
    /クロスボーダー/,
    /日本とインドネシアを繋ぐ/,
    /日尼連携/,
    /Platt[\s-]/i,
    /Bayes\s+threshold/i,
    /Evidence\s+Guard/i,
    /MaxAbsScaler/,
    /soft-delete\s+predicates/i,
    /Subsurface-lit/i,
    /ROI\s+delta\s+fallback/i,
    /YAML\s+DAG/i,
    /stateless\s+JWT\s+filter/i,
  ];
  const publicFiles = [
    ...collectFiles(path.join(ROOT, "src"), [".ts", ".tsx"]),
    path.join(ROOT, "public", "llms.txt"),
  ];
  for (const file of publicFiles) {
    const content = fs.readFileSync(file, "utf8");
    for (const re of forbiddenVoice) {
      assert.equal(re.test(content), false, `Forbidden phrase ${re} found in ${path.relative(ROOT, file)}`);
    }
  }

  const stagePhoto = path.join(ROOT, "public", "archive", "pedas-2026-stage.webp");
  assert.ok(fs.existsSync(stagePhoto), "public/archive/pedas-2026-stage.webp must exist");
  assert.ok(fs.statSync(stagePhoto).size < 260 * 1024, "pedas-2026-stage.webp must stay under 260 KB");

  for (const rel of [
    "src/components/home/hero-craft-deck.tsx",
    "src/components/home/pedas-interactive-demo.tsx",
    "src/components/home/springboot-api-preview.tsx",
    "src/components/home/changhong-ar-showcase.tsx",
  ]) {
    const full = path.join(ROOT, rel);
    assert.ok(fs.existsSync(full), `missing v8.0 interactive component: ${rel}`);
    const content = fs.readFileSync(full, "utf8");
    assert.equal(content.includes("transition-all"), false, `${rel} must not use transition-all`);
    assert.equal(/\bh-screen\b/.test(content), false, `${rel} must use dvh instead of h-screen`);
    assert.equal(content.includes("animate-pulse"), false, `${rel} must not use animate-pulse`);
    assert.equal(content.includes("<Sparkles"), false, `${rel} must not render <Sparkles>`);
  }

  const propsFile = fs.readFileSync(path.join(ROOT, "src", "components", "desk", "desk-props.ts"), "utf8");
  const figurineBlock = propsFile.slice(propsFile.indexOf("DESK_FIGURINE_ARISU:"), propsFile.indexOf("DESK_PLAQUE_PEDAS:"));
  assert.equal(figurineBlock.includes("/llms.txt"), false, "DESK_FIGURINE_ARISU must not expose /llms.txt in human contact links");

  const hudFile = fs.readFileSync(path.join(ROOT, "src", "components", "desk", "desk-hud-bars.tsx"), "utf8");
  const featuredLine = hudFile.match(/FEATURED_IDS[^;]+;/)?.[0] ?? "";
  assert.ok(featuredLine.includes("DESK_PLAQUE_PEDAS"), "3D Desk FEATURED_IDS must promote DESK_PLAQUE_PEDAS");

  const flowcharts = fs.readFileSync(path.join(ROOT, "src", "components", "desk", "project-flowcharts.ts"), "utf8");
  assert.ok(flowcharts.includes('id: "springboot-api"'), "project-flowcharts.ts must include springboot-api");
});

test("v8.1 HD media, subtle atmosphere copy, LinkedIn alignment, Softem/Ninomiya separation & smart deep-links", () => {
  const noMatchaCopyDirs = [
    ...collectFiles(path.join(ROOT, "src", "components", "home"), [".ts", ".tsx"]),
    ...collectFiles(path.join(ROOT, "src", "app", "[locale]", "desk"), [".ts", ".tsx"]),
    ...collectFiles(path.join(ROOT, "src", "i18n"), [".ts"]),
  ];
  for (const file of noMatchaCopyDirs) {
    const content = fs.readFileSync(file, "utf8");
    assert.equal(
      /Matcha\s*(&|and)\s*Rain/i.test(content),
      false,
      `Explicit 'Matcha & Rain' theme announcement found in ${path.relative(ROOT, file)}`,
    );
  }

  const monitorUi = fs.readFileSync(
    path.join(ROOT, "src", "components", "desk", "desk-monitor-screen-ui.tsx"),
    "utf8",
  );
  for (const match of monitorUi.matchAll(/softemSubtitle:\s*"([^"]+)"/g)) {
    assert.equal(
      /ninomiya|二宮/i.test(match[1]),
      false,
      `softemSubtitle must not conflate PT Softem with Ninomiya: ${match[1]}`,
    );
  }

  for (const code of ["en", "id", "ja"]) {
    const text = fs.readFileSync(path.join(ROOT, "src", "i18n", `${code}.ts`), "utf8");
    assert.ok(text.includes("Solu Filantropi Teknologi"), `${code}.ts must align with LinkedIn organization Solu Filantropi Teknologi`);
    assert.ok(text.includes('actionHref: "#exp-changhong"'), `${code}.ts must link Changhong AR to #exp-changhong`);
    assert.ok(text.includes('actionHref: "#exp-softem"'), `${code}.ts must link Spring Boot API to #exp-softem`);
  }

  const gallery = fs.readFileSync(
    path.join(ROOT, "src", "components", "home", "japan-internship-gallery.tsx"),
    "utf8",
  );
  assert.equal(gallery.includes("transition-all"), false, "japan-internship-gallery.tsx must not use transition-all");
  assert.equal(/\bh-screen\b/.test(gallery), false, "japan-internship-gallery.tsx must use dvh instead of h-screen");
  assert.equal(gallery.includes("animate-pulse"), false, "japan-internship-gallery.tsx must not use animate-pulse");
  assert.equal(gallery.includes("<Sparkles"), false, "japan-internship-gallery.tsx must not render <Sparkles>");
});

test("v8.2 decoupled Arisu Automation desktop preview, Arisu Watch showcase & promo HD watch textures", () => {
  const watchShowcasePath = path.join(ROOT, "src", "components", "home", "arisu-watch-showcase.tsx");
  assert.ok(fs.existsSync(watchShowcasePath), "arisu-watch-showcase.tsx must exist");
  const watchShowcase = fs.readFileSync(watchShowcasePath, "utf8");
  assert.equal(watchShowcase.includes("transition-all"), false, "arisu-watch-showcase.tsx must not use transition-all");
  assert.equal(/\bh-screen\b/.test(watchShowcase), false, "arisu-watch-showcase.tsx must use dvh instead of h-screen");
  assert.equal(watchShowcase.includes("animate-pulse"), false, "arisu-watch-showcase.tsx must not use animate-pulse");
  assert.equal(watchShowcase.includes("<Sparkles"), false, "arisu-watch-showcase.tsx must not render <Sparkles>");

  const arisuPreview = fs.readFileSync(
    path.join(ROOT, "src", "components", "home", "arisu-interactive-preview.tsx"),
    "utf8",
  );
  assert.equal(arisuPreview.includes("watch-mic-wip"), false, "arisu-interactive-preview.tsx must not include watch-mic-wip");
  assert.equal(arisuPreview.includes("Amazfit"), false, "arisu-interactive-preview.tsx must stay decoupled from Amazfit watch");
  assert.equal(arisuPreview.includes("transition-all"), false, "arisu-interactive-preview.tsx must not use transition-all");
  assert.equal(/\bh-screen\b/.test(arisuPreview), false, "arisu-interactive-preview.tsx must use dvh instead of h-screen");
  assert.equal(arisuPreview.includes("animate-pulse"), false, "arisu-interactive-preview.tsx must not use animate-pulse");
  assert.equal(arisuPreview.includes("<Sparkles"), false, "arisu-interactive-preview.tsx must not render <Sparkles>");

  for (const rel of ["watch-app.webp", "watch-mic-wip.webp"]) {
    const full = path.join(ROOT, "public", "textures", "desk", rel);
    assert.ok(fs.existsSync(full), `missing promo watch texture: ${rel}`);
    const size = fs.statSync(full).size;
    assert.ok(size > 10_000, `promo watch texture appears empty: ${rel}`);
    assert.ok(size < 260 * 1024, `promo watch texture exceeds 260 KB budget (${size} bytes): ${rel}`);
  }
});



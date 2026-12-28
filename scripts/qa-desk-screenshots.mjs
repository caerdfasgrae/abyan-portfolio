import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const BASE_URL = (process.env.BASE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
const DSF = Math.max(1, Number(process.env.QA_DSF ?? 2) || 2);
const OUT_ROOT = path.resolve(process.cwd(), "qa-screenshots", "desk");
const ZIP_PATH = path.resolve(process.cwd(), "qa-screenshots-desk.zip");

const WEBGL_ARGS = [
  "--use-gl=angle",
  "--use-angle=swiftshader-webgl",
  "--enable-webgl",
  "--ignore-gpu-blocklist",
  "--no-sandbox",
];
const NO_WEBGL_ARGS = [
  "--disable-webgl",
  "--disable-webgl2",
  "--no-sandbox",
];

const results = [];
const notes = [];
const telemetry = {
  consoleErrors: [],
  pageErrors: [],
  hydrationWarnings: [],
  failedRequests: [],
  missingControls: [],
};

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function attachTelemetry(page, label) {
  page.on("console", (msg) => {
    const type = msg.type();
    const text = msg.text();
    if (/hydrat/i.test(text)) {
      telemetry.hydrationWarnings.push({ context: label, type, text });
    }
    if (type === "error") {
      telemetry.consoleErrors.push({ context: label, text });
    }
  });
  page.on("pageerror", (err) => {
    telemetry.pageErrors.push({ context: label, text: String(err?.message ?? err) });
  });
  page.on("response", (res) => {
    if (res.status() >= 400) {
      telemetry.failedRequests.push({ context: label, status: res.status(), url: res.url() });
    }
  });
}

async function capture(page, folder, filename, caption, viewport, opts = {}) {
  const dir = path.join(OUT_ROOT, folder);
  ensureDir(dir);
  const fullPath = path.join(dir, filename);
  const relPath = path.join(folder, filename).replace(/\\/g, "/");
  try {
    if (opts.locator) {
      await opts.locator.waitFor({ state: "visible", timeout: 10000 });
      await opts.locator.screenshot({ path: fullPath, timeout: 30000 });
    } else {
      await page.screenshot({ path: fullPath, fullPage: false, timeout: 30000 });
    }
    results.push({ folder, filename, relPath, caption, viewport, status: "PASS", detail: opts.detail ?? "" });
    console.log(`[PASS] ${relPath} (${viewport})`);
  } catch (err) {
    const msg = String(err?.message ?? err);
    results.push({ folder, filename, relPath, caption, viewport, status: "WARN", detail: msg });
    telemetry.missingControls.push({ target: relPath, reason: msg });
    console.warn(`[WARN] ${relPath}: ${msg}`);
  }
}

async function safeClick(page, selector, description, waitMs = 600) {
  try {
    const loc = page.locator(selector).first();
    await loc.waitFor({ state: "visible", timeout: 10000 });
    try {
      await loc.click({ force: true, timeout: 10000 });
    } catch {
      await loc.evaluate((el) => { if (el instanceof HTMLElement) el.click(); });
    }
    if (waitMs > 0) await page.waitForTimeout(waitMs);
    return true;
  } catch (err) {
    const msg = `${description} (${selector}) — ${String(err?.message ?? err).split("\n")[0]}`;
    telemetry.missingControls.push({ target: description, reason: msg });
    console.warn(`[MISS] ${msg}`);
    return false;
  }
}

async function waitForDeskReady(page) {
  await page.locator("canvas").first().waitFor({ state: "visible", timeout: 15000 });
  const preloader = page.locator('[role="status"]:has-text("%")');
  try {
    await preloader.waitFor({ state: "hidden", timeout: 12000 });
  } catch {
    notes.push("Preloader did not hide within 12s on one navigation; proceeded after canvas visibility.");
  }
  await page.locator('[data-glbs-ready="true"]').first().waitFor({ state: "attached", timeout: 15000 }).catch(() => {
    notes.push("GLB hero bundles did not signal data-glbs-ready within 15s on one navigation.");
  });
  await page.waitForTimeout(1000);
}

async function resetToMidnightOverview(page) {
  await page.keyboard.press("Escape");
  await page.waitForTimeout(250);
  const switchToDark = page.locator('button[aria-label="Switch to Midnight Lo-Fi"]');
  if (await switchToDark.count()) {
    await switchToDark.first().click();
    await page.waitForTimeout(900);
  }
  const overview = page.locator('[role="group"][aria-label="Camera presets"] button', { hasText: "Overview" });
  if (await overview.count()) {
    await overview.first().click();
    await page.waitForTimeout(900);
  }
}

function writeReport() {
  const countsByFolder = new Map();
  for (const r of results) {
    countsByFolder.set(r.folder, (countsByFolder.get(r.folder) ?? 0) + 1);
  }

  const lines = [
    "# `/desk` Visual QA Report",
    "",
    `- **Base URL:** \`${BASE_URL}\``,
    `- **Generated:** \`${new Date().toISOString()}\``,
    `- **Total Captures:** **${results.length}** (${results.filter((r) => r.status === "PASS").length} PASS / ${results.filter((r) => r.status !== "PASS").length} WARN)`,
    "",
    "## Captures by Folder",
    "",
    "| Folder | Count |",
    "|---|---|",
    ...Array.from(countsByFolder.entries()).map(([f, c]) => `| \`${f}/\` | ${c} |`),
    "",
    "## All Screenshots",
    "",
    "| Path | Viewport | Status | Caption | Notes |",
    "|---|---|---|---|---|",
    ...results.map((r) => `| \`${r.relPath}\` | ${r.viewport} | **${r.status}** | ${r.caption} | ${r.detail.replace(/\|/g, "\\|").replace(/\n/g, " ")} |`),
    "",
    "## Architectural & Execution Notes",
    "",
    ...(notes.length ? notes.map((n) => `- ${n}`) : ["- None"]),
    "",
    "## Telemetry Summary",
    "",
    `- **Console Errors:** ${telemetry.consoleErrors.length}`,
    `- **Page Errors:** ${telemetry.pageErrors.length}`,
    `- **React Hydration Warnings:** ${telemetry.hydrationWarnings.length}`,
    `- **Failed Network Requests (HTTP >= 400):** ${telemetry.failedRequests.length}`,
    `- **Missing / Unmatched Controls:** ${telemetry.missingControls.length}`,
    "",
  ];

  const addSection = (title, items, fmt) => {
    lines.push(`### ${title}`);
    lines.push("");
    if (items.length === 0) lines.push("- None");
    else items.forEach((it) => lines.push(`- ${fmt(it)}`));
    lines.push("");
  };

  addSection("Console Errors", telemetry.consoleErrors, (e) => `\`[${e.context}]\` ${e.text}`);
  addSection("Page Errors", telemetry.pageErrors, (e) => `\`[${e.context}]\` ${e.text}`);
  addSection("React Hydration Warnings", telemetry.hydrationWarnings, (e) => `\`[${e.context}]\` ${e.text}`);
  addSection("Failed Network Requests", telemetry.failedRequests, (e) => `\`[${e.context}]\` HTTP ${e.status} — ${e.url}`);
  addSection("Missing / Unmatched Controls", telemetry.missingControls, (e) => `\`${e.target}\`: ${e.reason}`);

  fs.writeFileSync(path.join(OUT_ROOT, "REPORT.md"), lines.join("\n"), "utf8");
}

function writeContactSheet() {
  const grouped = new Map();
  for (const r of results) {
    if (!grouped.has(r.folder)) grouped.set(r.folder, []);
    grouped.get(r.folder).push(r);
  }
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const sections = Array.from(grouped.entries()).map(([folder, items]) => {
    const cards = items.map((r) => `
      <figure class="card ${r.status === "PASS" ? "" : "warn"}">
        <button type="button" class="thumb" data-src="${esc(r.relPath)}" data-cap="${esc(r.relPath + " — " + r.caption)}">
          <img src="${esc(r.relPath)}" alt="${esc(r.caption)}" loading="lazy" />
        </button>
        <figcaption>
          <span class="meta"><span class="badge ${r.status.toLowerCase()}">${r.status}</span> ${esc(r.viewport)}</span>
          <strong>${esc(r.filename)}</strong>
          <span class="cap">${esc(r.caption)}</span>
        </figcaption>
      </figure>`).join("\n");
    return `<section><h2>${esc(folder)} <span>(${items.length})</span></h2><div class="grid">${cards}</div></section>`;
  }).join("\n");

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>/desk Visual QA Contact Sheet</title>
<style>
  :root{--bg:#121518;--panel:#1b2025;--border:rgba(236,233,226,.12);--ink:#ece9e2;--muted:#9ca3a8;--matcha:#7fa67e;--warn:#ffb86b}
  *{box-sizing:border-box} body{margin:0;background:var(--bg);color:var(--ink);font:14px/1.5 ui-sans-serif,system-ui,sans-serif;padding:28px}
  header{border-bottom:1px solid var(--border);padding-bottom:16px;margin-bottom:28px;display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;align-items:baseline}
  h1{margin:0;font-size:24px;font-weight:500} .stats{font:12px ui-monospace,monospace;color:var(--muted)}
  section{margin-bottom:36px} h2{font:500 16px ui-monospace,monospace;color:var(--matcha);margin:0 0 14px} h2 span{color:var(--muted);font-weight:400}
  .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:16px}
  .card{margin:0;background:var(--panel);border:1px solid var(--border);border-radius:12px;overflow:hidden;display:flex;flex-direction:column}
  .card.warn{border-color:var(--warn)}
  .thumb{all:unset;cursor:zoom-in;display:block;background:#0b0e10;aspect-ratio:16/10;overflow:hidden}
  .thumb img{width:100%;height:100%;object-fit:contain;display:block}
  figcaption{padding:10px 12px;display:flex;flex-direction:column;gap:3px;border-top:1px solid var(--border)}
  .meta{font:11px ui-monospace,monospace;color:var(--muted);display:flex;gap:8px;align-items:center}
  .badge{padding:1px 6px;border-radius:999px;font-size:10px;border:1px solid currentColor}
  .badge.pass{color:var(--matcha)} .badge.warn{color:var(--warn)}
  .cap{font-size:12px;color:var(--muted)}
  dialog{background:#0b0e10;border:1px solid var(--border);border-radius:12px;padding:12px;max-width:95vw;max-height:95vh;color:var(--ink)}
  dialog::backdrop{background:rgba(0,0,0,.82)} dialog img{max-width:90vw;max-height:82vh;display:block;margin:0 auto}
  dialog p{margin:8px 0 0;font:12px ui-monospace,monospace;color:var(--muted);text-align:center}
</style>
</head>
<body>
<header>
  <h1>/desk Visual QA Contact Sheet</h1>
  <div class="stats">${results.length} captures · ${telemetry.consoleErrors.length} console errors · ${telemetry.hydrationWarnings.length} hydration warnings · ${telemetry.failedRequests.length} HTTP&gt;=400</div>
</header>
${sections}
<dialog id="lb"><img id="lb-img" alt="" /><p id="lb-cap"></p></dialog>
<script>
  const lb=document.getElementById("lb"),img=document.getElementById("lb-img"),cap=document.getElementById("lb-cap");
  document.addEventListener("click",(e)=>{const b=e.target.closest(".thumb");if(b){img.src=b.dataset.src;cap.textContent=b.dataset.cap;lb.showModal();}else if(e.target===lb){lb.close();}});
</script>
</body>
</html>`;
  fs.writeFileSync(path.join(OUT_ROOT, "index.html"), html, "utf8");
}

function createZipBundle() {
  if (fs.existsSync(ZIP_PATH)) fs.rmSync(ZIP_PATH, { force: true });
  try {
    execFileSync("zip", ["-rq", ZIP_PATH, "."], { cwd: OUT_ROOT, stdio: "inherit" });
    console.log(`[ZIP] Created ${ZIP_PATH} via zip`);
  } catch {
    execFileSync(
      "python3",
      ["-c", `import shutil,sys; shutil.make_archive(sys.argv[1], "zip", sys.argv[2])`, ZIP_PATH.replace(/\.zip$/, ""), OUT_ROOT],
      { stdio: "inherit" },
    );
    console.log(`[ZIP] Created ${ZIP_PATH} via python3`);
  }
}

function resolveChromeExecutable() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) return process.env.CHROME_PATH;
  try {
    const def = chromium.executablePath();
    if (def && fs.existsSync(def)) return def;
  } catch { /* fallback below */ }
  const candidates = [
    "/usr/bin/google-chrome-stable",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ];
  try {
    for (const dir of fs.readdirSync("/opt/ms-playwright")) {
      if (dir.startsWith("chromium-")) {
        candidates.unshift(path.join("/opt/ms-playwright", dir, "chrome-linux64", "chrome"));
        candidates.unshift(path.join("/opt/ms-playwright", dir, "chrome-linux", "chrome"));
      }
    }
  } catch { /* ignore */ }
  return candidates.find((p) => fs.existsSync(p));
}

async function run() {
  fs.rmSync(OUT_ROOT, { recursive: true, force: true });
  ensureDir(OUT_ROOT);

  const groupsRaw = (process.env.QA_GROUPS ?? "01,02,03,04,05,06,07,08").trim();
  const enabledGroups = new Set(groupsRaw.split(",").map((s) => s.trim()).filter(Boolean));
  const hasGroup = (g) => enabledGroups.has(g);

  const executablePath = resolveChromeExecutable();
  const browser = await chromium.launch({ headless: true, executablePath, args: WEBGL_ARGS });
  try {
    // ── DESKTOP 1440×900 ──────────────────────────────────────────────────────
    if (hasGroup("01") || hasGroup("02") || hasGroup("03") || hasGroup("04") || hasGroup("05") || hasGroup("06")) {
      const desktopCtx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: DSF });
      const page = await desktopCtx.newPage();
      attachTelemetry(page, "desktop-en");

      if (hasGroup("01")) {
        // 01-core-states/01-preloader.png (throttle desk-scene-canvas chunk briefly)
        let delayedOnce = false;
        await page.route("**/_next/static/chunks/**/*.js", async (route) => {
          if (!delayedOnce && /desk|scene|three/i.test(route.request().url())) {
            delayedOnce = true;
            await new Promise((r) => setTimeout(r, 900));
          }
          await route.continue().catch(() => {});
        });
        await page.goto(`${BASE_URL}/en/desk`, { waitUntil: "domcontentloaded" });
        try {
          await page.locator('[role="status"]:has-text("%")').first().waitFor({ state: "visible", timeout: 4000 });
        } catch {
          notes.push("Preloader resolved faster than interception window; captured earliest post-navigation frame.");
        }
        await capture(page, "01-core-states", "01-preloader.png", "Initial progressive monograph preloader state", "1440x900");
        await page.unrouteAll({ behavior: "ignoreErrors" });
        await waitForDeskReady(page);
      } else {
        await page.goto(`${BASE_URL}/en/desk`, { waitUntil: "domcontentloaded" });
        await waitForDeskReady(page);
      }

      // Automated v5.0 Tap-Target (>=44px) & Closed Drawer Backdrop aria-hidden audit
      const a11yAudit = await page.evaluate(() => {
        const issues = [];
        const topSelectors = [
          '[role="group"][aria-label="Camera presets"] button',
          'nav[aria-label="Language switcher"] a',
        ];
        for (const sel of topSelectors) {
          for (const el of document.querySelectorAll(sel)) {
            const rect = el.getBoundingClientRect();
            if (rect.height < 43.5) {
              issues.push(`Tap target <44px: "${el.textContent?.trim()}" (${rect.height.toFixed(1)}px)`);
            }
          }
        }
        const backdrop = document.querySelector('button[aria-label="Close inspector drawer"]');
        if (!backdrop || backdrop.getAttribute("aria-hidden") !== "true") {
          issues.push(`Closed drawer backdrop missing aria-hidden="true" (got ${backdrop?.getAttribute("aria-hidden")})`);
        }
        return issues;
      });
      for (const issue of a11yAudit) {
        telemetry.missingControls.push({ target: "v5.0 A11y Audit", reason: issue });
        console.warn(`[A11Y] ${issue}`);
      }
      if (a11yAudit.length === 0) {
        notes.push("v5.0 A11y Audit PASS: All top bar presets/locale links >= 44px and closed drawer backdrop has aria-hidden=\"true\".");
      }

      if (hasGroup("01")) {
        await capture(page, "01-core-states", "02-midnight-lofi-default.png", "Default Midnight Lo-Fi resting state", "1440x900");

        // Morning Mist
        if (await safeClick(page, 'button[aria-label="Switch to Morning Mist"]', "Theme toggle to Morning Mist", 900)) {
          await capture(page, "01-core-states", "03-morning-mist.png", "Morning Mist overcast daylight mode", "1440x900");
          await safeClick(page, 'button[aria-label="Switch to Midnight Lo-Fi"]', "Theme toggle back to Midnight Lo-Fi", 800);
        }

        // Sidebar note (intentionally hidden on /desk for >=80% Ma)
        notes.push("01-core-states/04-sidebar-expanded.png: Skipped intentionally — MonographRail sidebar returns null on /desk to preserve >=80% Ma negative space and prevent scroll-trapping.");

        // Shortcuts legend
        if (await safeClick(page, 'button[aria-label="Toggle keyboard shortcuts"]', "Open shortcuts legend", 250)) {
          await capture(page, "01-core-states", "05-shortcuts-legend.png", "Keyboard shortcuts legend popover open", "1440x900");
          await safeClick(page, 'button[aria-label="Close keyboard shortcuts"]', "Close shortcuts legend", 200);
        }

        // Hover prop tooltip (try 3D raycast around Arisu AI monitor first, fallback to dock chip)
        let hovered3D = false;
        for (const [hx, hy] of [[680, 390], [640, 360], [720, 410]]) {
          await page.mouse.move(hx, hy);
          await page.waitForTimeout(160);
          const tipText = await page.locator('div[aria-hidden="true"] span').last().textContent().catch(() => "");
          if (tipText && /Arisu|Monitor|Matcha|Watch|Celengan|PeDaS|Notebook|Console|Lamp|Figurine/i.test(tipText)) {
            hovered3D = true;
            break;
          }
        }
        if (!hovered3D) {
          await page.locator('nav[aria-label="Studio object explorer"] button', { hasText: "Arisu AI" }).first().hover();
          notes.push("Hover tooltip capture fell back to hovering the Arisu AI bottom dock chip because 3D raycast did not hit a prop in the sample grid.");
        }
        await page.waitForTimeout(220);
        await capture(page, "01-core-states", "06-hover-prop-tooltip.png", hovered3D ? "3D prop hover highlight & floating tooltip" : "Arisu AI dock chip hover state", "1440x900");
        await page.mouse.move(20, 20);
        await page.waitForTimeout(180);
      }

      // ── 02-camera-presets/ ────────────────────────────────────────────────────
      if (hasGroup("02")) {
        const presets = [
          ["Overview", "01-preset-overview.png"],
          ["Workspace", "02-preset-workspace.png"],
          ["Audio Corner", "03-preset-audio-corner.png"],
          ["Window", "04-preset-window.png"],
        ];
        for (const [label, file] of presets) {
          const btn = page.locator('[role="group"][aria-label="Camera presets"] button', { hasText: label }).first();
          try {
            await btn.click({ force: true, timeout: 15000 });
            await page.waitForTimeout(850);
            await capture(page, "02-camera-presets", file, `Camera preset: ${label}`, "1440x900");
          } catch (err) {
            telemetry.missingControls.push({ target: `Camera preset ${label}`, reason: String(err) });
          }
        }
        await resetToMidnightOverview(page);
      }

      // ── 03-utility-controls/ ──────────────────────────────────────────────────
      if (hasGroup("03")) {
        if (await safeClick(page, 'button[aria-label="Turn desk lamp off"]', "Lamp OFF toggle", 450)) {
          await capture(page, "03-utility-controls", "01-lamp-toggled.png", "Desk lamp turned OFF in Midnight Lo-Fi", "1440x900");
          await safeClick(page, 'button[aria-label="Turn desk lamp on"]', "Lamp ON toggle", 400);
        }
        if (await safeClick(page, 'button[aria-label="Pause window rain"]', "Window rain OFF toggle", 450)) {
          await capture(page, "03-utility-controls", "02-window-weather-toggled.png", "Window rain paused", "1440x900");
          await safeClick(page, 'button[aria-label="Resume window rain"]', "Window rain ON toggle", 400);
        }
        if (await safeClick(page, 'button[aria-label="Play Lo-Fi rain audio"]', "Audio ON toggle", 300)) {
          const muteBtn = page.locator('button[aria-label="Mute Lo-Fi rain audio"]').first();
          if (await muteBtn.count()) await muteBtn.hover({ force: true });
          await page.waitForTimeout(220);
          await capture(page, "03-utility-controls", "03-audio-toggle-state.png", "Audio toggle active state & hover tooltip", "1440x900");
          if (await muteBtn.count()) await muteBtn.click({ force: true });
          await page.mouse.move(20, 20);
          await page.waitForTimeout(180);
        }
        await capture(page, "03-utility-controls", "04-component-topbar-crop.png", "Top navigation bar crop", "element", {
          locator: page.locator("section.desk-studio-theme > header").first(),
        });
        await capture(page, "03-utility-controls", "05-component-prop-dock-crop.png", "Bottom 3-zone prop dock crop", "element", {
          locator: page.locator('nav[aria-label="Studio object explorer"]').first(),
        });
        await capture(page, "03-utility-controls", "06-component-utility-rail-crop.png", "Corner Studio Utility Rail crop", "element", {
          locator: page.locator('[role="toolbar"][aria-label="Studio environment controls"]').first(),
        });
      }

      // ── 04-props-and-drawers/ ─────────────────────────────────────────────────
      if (hasGroup("04")) {
        const props = [
          ["Arisu AI", "01-prop-arisu-ai.png"],
          ["CelenganKita", "02-prop-celengankita.png"],
          ["Bip Max", "03-prop-bip-max.png"],
          ["About", "04-prop-about.png"],
          ["Honors", "05-prop-honors.png"],
          ["Career", "06-prop-career.png"],
          ["Hobbies", "07-prop-hobbies.png"],
          ["Say Hi", "08-prop-say-hi.png"],
        ];
        let drawerNavChecked = false;
        for (const [label, file] of props) {
          const btn = page.locator('nav[aria-label="Studio object explorer"] button', { hasText: label }).first();
          try {
            await btn.click({ force: true, timeout: 15000 });
            await page.waitForTimeout(950);
            if (!drawerNavChecked) {
              drawerNavChecked = true;
              const navIssues = await page.evaluate(() => {
                const out = [];
                for (const b of document.querySelectorAll('aside[role="dialog"] nav button')) {
                  const r = b.getBoundingClientRect();
                  if (r.height < 43.5) out.push(`Drawer nav button <44px: "${b.textContent?.trim()}" (${r.height.toFixed(1)}px)`);
                }
                return out;
              });
              for (const issue of navIssues) telemetry.missingControls.push({ target: "Drawer Nav A11y", reason: issue });
              if (navIssues.length === 0) notes.push("v5.0 Drawer Nav A11y PASS: Prev Prop & Next Prop buttons >= 44px.");
            }
            await capture(page, "04-props-and-drawers", file, `Prop inspected: ${label}`, "1440x900");
            if (label === "Arisu AI") {
              await capture(page, "04-props-and-drawers", "10-component-drawer-arisu-crop.png", "Arisu AI Proof Matrix drawer crop", "element", {
                locator: page.locator('aside[role="dialog"]').first(),
              });
            }
            if (label === "CelenganKita") {
              await safeClick(page, 'aside[role="dialog"] button:has-text("+Rp 50rb")', "CelenganKita +Rp 50rb", 400);
              await safeClick(page, 'aside[role="dialog"] button[role="tab"]:has-text("Savings")', "CelenganKita Savings tab", 450);
              await capture(page, "04-props-and-drawers", "02b-prop-celengankita-savings-plus50.png", "CelenganKita Savings tab + simulated +Rp 50rb", "1440x900");
              await safeClick(page, 'aside[role="dialog"] button[role="tab"]:has-text("Quick Log")', "CelenganKita Quick Log tab", 400);
              await capture(page, "04-props-and-drawers", "02c-prop-celengankita-record.png", "CelenganKita Quick Log tab", "1440x900");
            }
            if (label === "Bip Max") {
              for (const [modeLabel, subFile] of [
                ["Sleepy", "03b-prop-bip-max-sleepy.png"],
                ["Zepp OS App", "03c-prop-bip-max-app.png"],
                ["Uji Mic", "03d-prop-bip-max-mic.png"],
              ]) {
                await safeClick(page, `aside[role="dialog"] button:has-text("${modeLabel}")`, `Bip Max mode ${modeLabel}`, 500);
                await capture(page, "04-props-and-drawers", subFile, `Bip Max mode: ${modeLabel}`, "1440x900");
              }
              await safeClick(page, 'aside[role="dialog"] button:has-text("Awake")', "Bip Max back to Awake", 350);
            }
            if (label === "Hobbies") {
              for (const [cartLabel, subFile] of [
                ["Celengan Quest", "07b-prop-hobbies-celengan-quest.png"],
                ["Arisu Link", "07c-prop-hobbies-arisu-link.png"],
                ["PeDaS Arcade", "07d-prop-hobbies-pedas-arcade.png"],
              ]) {
                await safeClick(page, `aside[role="dialog"] button:has-text("${cartLabel}")`, `Handheld cartridge ${cartLabel}`, 400);
                await capture(page, "04-props-and-drawers", subFile, `Handheld cartridge: ${cartLabel}`, "1440x900");
              }
            }
            if (label === "Say Hi") {
              const copyBtn = page.locator('aside[role="dialog"] button:has-text("abyannz2003@gmail.com")').first();
              if (await copyBtn.count()) {
                await copyBtn.click({ force: true });
                await page.waitForTimeout(300);
                await capture(page, "04-props-and-drawers", "09-prop-say-hi-copied-toast.png", "Say Hi email copied checkmark & toast", "1440x900");
              }
            }
            await page.keyboard.press("Escape");
            await page.waitForTimeout(300);
          } catch (err) {
            telemetry.missingControls.push({ target: `Prop ${label}`, reason: String(err) });
          }
        }
      }

      // ── 05-guided-tour/ ───────────────────────────────────────────────────────
      if (hasGroup("05")) {
        await resetToMidnightOverview(page);
        if (await safeClick(page, 'button[aria-label="Start 5-stop guided studio tour"]', "Start Guided Tour", 850)) {
          await capture(page, "05-guided-tour", "01-tour-step-1.png", "Guided Tour 01 / 05 — Overview", "1440x900");
          for (let step = 2; step <= 5; step++) {
            if (await safeClick(page, 'button[aria-label="Next"]', `Tour Next -> ${step}`, 850)) {
              await capture(page, "05-guided-tour", `0${step}-tour-step-${step}.png`, `Guided Tour 0${step} / 05`, "1440x900");
            }
          }
          await safeClick(page, 'button[aria-label="Skip"]', "Exit Guided Tour", 300);
        }
      }

      // ── 06-locales/ ───────────────────────────────────────────────────────────
      if (hasGroup("06")) {
        await page.goto(`${BASE_URL}/ja/desk`, { waitUntil: "domcontentloaded" });
        await waitForDeskReady(page);
        await capture(page, "06-locales", "01-ja-desk-default.png", "/ja/desk default state", "1440x900");
        await page.locator('nav[aria-label="スタジオ項目ナビゲーション"] button', { hasText: "Arisu AI" }).first().click({ force: true, timeout: 15000 });
        await page.waitForTimeout(850);
        await capture(page, "06-locales", "02-ja-desk-arisu-drawer.png", "/ja/desk Arisu AI drawer", "1440x900");
        await page.keyboard.press("Escape");
        await page.waitForTimeout(250);
        if (await safeClick(page, 'button[aria-label="5ステップのガイドツアーを開始"]', "JA Start Tour", 850)) {
          await capture(page, "06-locales", "03-ja-desk-tour-step-1.png", "/ja/desk Guided Tour 01 / 05", "1440x900");
          await page.keyboard.press("Escape");
        }

        await page.goto(`${BASE_URL}/id/desk`, { waitUntil: "domcontentloaded" });
        await waitForDeskReady(page);
        await capture(page, "06-locales", "04-id-desk-default.png", "/id/desk default state", "1440x900");
        await page.locator('nav[aria-label="Penjelajah objek studio"] button', { hasText: "Arisu AI" }).first().click({ force: true, timeout: 15000 });
        await page.waitForTimeout(850);
        await capture(page, "06-locales", "05-id-desk-arisu-drawer.png", "/id/desk Arisu AI drawer", "1440x900");
      }

      await desktopCtx.close();
    }

    // ── 07-mobile-390x844/ ────────────────────────────────────────────────────
    if (hasGroup("07")) {
      const mobileCtx = await browser.newContext({
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
        deviceScaleFactor: DSF,
      });
      const mPage = await mobileCtx.newPage();
      attachTelemetry(mPage, "mobile-390x844");
      await mPage.goto(`${BASE_URL}/en/desk`, { waitUntil: "domcontentloaded" });
      await waitForDeskReady(mPage);
      await capture(mPage, "07-mobile-390x844", "01-mobile-midnight-default.png", "Mobile EN Midnight Lo-Fi default", "390x844");

      if (await safeClick(mPage, 'button[aria-label="Switch to Morning Mist"]', "Mobile Morning Mist", 850)) {
        await capture(mPage, "07-mobile-390x844", "02-mobile-morning-mist.png", "Mobile EN Morning Mist", "390x844");
        await safeClick(mPage, 'button[aria-label="Switch to Midnight Lo-Fi"]', "Mobile Midnight Lo-Fi", 750);
      }

      await mPage.locator('nav[aria-label="Studio object explorer"] button', { hasText: "Arisu AI" }).first().click({ force: true, timeout: 15000 });
      await mPage.waitForTimeout(850);
      await capture(mPage, "07-mobile-390x844", "03-mobile-arisu-bottom-sheet.png", "Mobile EN Arisu AI bottom sheet", "390x844");
      await safeClick(mPage, 'button[aria-label="Close inspector drawer"]', "Close mobile drawer", 300);

      if (await safeClick(mPage, 'button[aria-label="Start 5-stop guided studio tour"]', "Mobile Start Tour", 850)) {
        await capture(mPage, "07-mobile-390x844", "04-mobile-tour-step-1.png", "Mobile EN Guided Tour 01 / 05", "390x844");
      }

      await mPage.goto(`${BASE_URL}/ja/desk`, { waitUntil: "domcontentloaded" });
      await waitForDeskReady(mPage);
      await capture(mPage, "07-mobile-390x844", "05-mobile-ja-default.png", "Mobile JA default state", "390x844");
      await mobileCtx.close();
    }
  } finally {
    await browser.close();
  }

  // ── 08-fallback-and-hygiene/ (WebGL disabled) ───────────────────────────────
  if (hasGroup("08")) {
    const fbBrowser = await chromium.launch({ headless: true, executablePath, args: NO_WEBGL_ARGS });
    try {
      const fbCtx = await fbBrowser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: DSF });
      const fbPage = await fbCtx.newPage();
      attachTelemetry(fbPage, "webgl-disabled");
      await fbPage.goto(`${BASE_URL}/en/desk`, { waitUntil: "domcontentloaded" });
      try {
        await fbPage
          .locator('[role="status"]:has-text("Calm Static Studio View"), [role="alert"]')
          .first()
          .waitFor({ state: "visible", timeout: 9000 });
      } catch {
        notes.push("WebGL fallback message did not match within 9s; captured current state for manual review.");
      }
      await fbPage.waitForTimeout(500);
      await capture(fbPage, "08-fallback-and-hygiene", "01-webgl-disabled-fallback.png", "WebGL-disabled fallback view", "1440x900");
      await fbCtx.close();
    } finally {
      await fbBrowser.close();
    }
  }

  writeReport();
  writeContactSheet();
  createZipBundle();
  console.log(`\nDone: ${results.length} screenshots captured -> ${path.join(OUT_ROOT, "index.html")}`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

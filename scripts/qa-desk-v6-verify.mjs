#!/usr/bin/env node
/**
 * Desk v6.0 Focused Playwright Visual + Telemetry + Framing Verification Suite
 * Runs against a running local Next.js server (default http://localhost:3042).
 */
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const BASE_URL = (process.env.BASE_URL ?? "http://localhost:3042").replace(/\/+$/, "");
const OUT_DIR = path.resolve(
  process.env.QA_OUT_DIR ?? path.join(process.cwd(), "qa-screenshots", "v6"),
);
fs.mkdirSync(OUT_DIR, { recursive: true });

const WEBGL_ARGS = [
  "--use-gl=angle",
  "--use-angle=swiftshader-webgl",
  "--enable-webgl",
  "--ignore-gpu-blocklist",
  "--no-sandbox",
];

async function launchBrowser() {
  for (const opts of [
    { headless: true, channel: "chrome", args: WEBGL_ARGS },
    { headless: true, channel: "msedge", args: WEBGL_ARGS },
    { headless: true, args: WEBGL_ARGS },
  ]) {
    try {
      return await chromium.launch(opts);
    } catch {
      // try next installed browser channel
    }
  }
  throw new Error("No Playwright Chromium, Chrome, or Edge binary available");
}

async function main() {
  const browser = await launchBrowser();
  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];

  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();

    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => pageErrors.push(String(err?.message ?? err)));
    page.on("response", (res) => {
      if (res.status() >= 400) failedRequests.push(`${res.status()} ${res.url()}`);
    });

    // 1. Verify Smart Root Entry: "/" -> "/en/desk" on WebGL2 desktop
    await page.goto(`${BASE_URL}/`, { waitUntil: "domcontentloaded" });
    await page.waitForURL(/\/en\/desk/, { timeout: 15000 });
    const rootRedirectUrl = page.url();
    console.log(`[PASS] Smart root "/" redirected WebGL2 desktop -> ${rootRedirectUrl}`);

    // Wait for v6 GLBs & first frame
    await page.locator("canvas").first().waitFor({ state: "visible", timeout: 15000 });
    await page.locator('[data-v6-ready="true"]').first().waitFor({ state: "attached", timeout: 25000 });
    await page.waitForTimeout(1800);

    // Check Default Theme is Midnight Lo-Fi (dark class present)
    const isDarkDefault = await page.evaluate(() => document.documentElement.classList.contains("dark"));
    console.log(`[CHECK] Default theme is Midnight Lo-Fi (dark): ${isDarkDefault}`);

    // 1. Midnight Overview
    await page.screenshot({ path: path.join(OUT_DIR, "01_midnight_overview.png") });
    const overviewTelemetry = await page.evaluate(() => window.__DESK_V6_TELEMETRY__ ?? null);
    console.log("[TELEMETRY] Overview:", JSON.stringify(overviewTelemetry));

    // 2. Toggle Morning Mist
    const morningBtn = page.locator('button[aria-label="Switch to Morning Mist"]').first();
    if (await morningBtn.isVisible()) {
      await morningBtn.click();
      await page.waitForTimeout(1200);
      await page.screenshot({ path: path.join(OUT_DIR, "02_morning_overview.png") });
      // Toggle back to Midnight Lo-Fi
      await page.locator('button[aria-label="Switch to Midnight Lo-Fi"]').first().click();
      await page.waitForTimeout(1100);
    }

    if (process.env.QA_ONLY_OVERVIEW === "1") {
      await context.close();
      const mobileCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
      const mobilePage = await mobileCtx.newPage();
      mobilePage.on("console", (msg) => { if (msg.type() === "error") consoleErrors.push(`[mobile] ${msg.text()}`); });
      await mobilePage.goto(`${BASE_URL}/en/desk`, { waitUntil: "domcontentloaded" });
      await mobilePage.locator('[data-v6-ready="true"]').first().waitFor({ state: "attached", timeout: 25000 });
      await mobilePage.waitForTimeout(1500);
      await mobilePage.screenshot({ path: path.join(OUT_DIR, "08_mobile_overview.png") });
      await mobileCtx.close();
      console.log(`=== FAST OVERVIEW QA: consoleErrors=${consoleErrors.length}, pageErrors=${pageErrors.length}, failedRequests=${failedRequests.length} ===`);
      if (consoleErrors.length > 0 || pageErrors.length > 0 || failedRequests.length > 0) process.exitCode = 1;
      return;
    }

    // 3. Interactive Portfolio Monitor Focus Mode
    await page.locator('nav[aria-label="Studio object explorer"] button', { hasText: "Portfolio" }).first().click();
    await page.waitForTimeout(900);
    const portalVisible = await page.locator('[role="dialog"][aria-label="Abyan Portfolio Monitor"]').isVisible();
    console.log(`[CHECK] Interactive Monitor Portal visible: ${portalVisible}`);
    await page.screenshot({ path: path.join(OUT_DIR, "03_monitor_portfolio_portal.png") });

    // Switch to Arisu Graph tab inside Monitor Portal
    await page.locator('[role="tab"]', { hasText: "Arisu Graph" }).first().click();
    await page.waitForTimeout(350);
    await page.screenshot({ path: path.join(OUT_DIR, "04_monitor_arisu_graph.png") });

    // Close monitor portal with Escape
    await page.keyboard.press("Escape");
    await page.waitForTimeout(700);

    // 4. Verify Drawer Framing Fix (camera.setViewOffset) on CelenganKita, Bip Max, & Arisu Figurine
    const drawerTests = [
      { label: "CelenganKita", file: "05_celengan_drawer_framing.png" },
      { label: "Bip Max", file: "07_bipmax_drawer_framing.png" },
      { label: "Say Hi", file: "06_arisu_drawer_framing.png" },
    ];
    for (const dt of drawerTests) {
      await page.keyboard.press("Escape");
      await page.waitForTimeout(350);
      await page.locator('nav[aria-label="Studio object explorer"] button', { hasText: dt.label }).first().click();
      await page.waitForTimeout(1100);
      const t = await page.evaluate(() => window.__DESK_V6_TELEMETRY__ ?? null);
      const drawerBox = await page.locator('aside[role="dialog"]').first().boundingBox();
      const drawerLeft = drawerBox ? Math.round(drawerBox.x) : 1000;
      const focusedX = typeof t?.focusedScreenX === "number" ? t.focusedScreenX : -1;
      const clearOfDrawer = focusedX > 40 && focusedX < drawerLeft - 30;
      console.log(
        `[FRAMING] ${dt.label}: focusedScreenX=${focusedX}px, drawerLeft=${drawerLeft}px, viewOffsetX=${t?.viewOffsetX}px -> ${clearOfDrawer ? "CLEAR" : "CHECK"}`,
      );
      await page.screenshot({ path: path.join(OUT_DIR, dt.file) });
    }

    // 5. Verify /?mode=lite redirects to Lite Portfolio (/en)
    await page.goto(`${BASE_URL}/?mode=lite`, { waitUntil: "domcontentloaded" });
    await page.waitForURL(/\/en\/?$/, { timeout: 15000 });
    console.log(`[PASS] Lite override "/?mode=lite" -> ${page.url()}`);

    // 6. Mobile 390x844 Overview
    const mobileCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 1,
    });
    const mobilePage = await mobileCtx.newPage();
    mobilePage.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(`[mobile] ${msg.text()}`);
    });
    await mobilePage.goto(`${BASE_URL}/en/desk`, { waitUntil: "domcontentloaded" });
    await mobilePage.locator('[data-v6-ready="true"]').first().waitFor({ state: "attached", timeout: 25000 });
    await mobilePage.waitForTimeout(1600);
    await mobilePage.screenshot({ path: path.join(OUT_DIR, "08_mobile_overview.png") });
    await mobileCtx.close();

    console.log("=== QA SUMMARY ===");
    console.log(`Console Errors: ${consoleErrors.length}`);
    console.log(`Page Errors: ${pageErrors.length}`);
    console.log(`Failed Requests (>=400): ${failedRequests.length}`);
    if (consoleErrors.length) console.error("Console errors:", consoleErrors);
    if (pageErrors.length) console.error("Page errors:", pageErrors);
    if (failedRequests.length) console.error("Failed requests:", failedRequests);

    if (consoleErrors.length > 0 || pageErrors.length > 0 || failedRequests.length > 0 || !isDarkDefault || !portalVisible) {
      process.exitCode = 1;
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

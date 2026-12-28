import { CanvasTexture, LinearFilter, SRGBColorSpace } from "three";
import type { Locale } from "@/i18n";

export type WatchScreenMode = "awake" | "sleepy" | "app" | "mic";
export type CelenganScreenTab = "dashboard" | "savings" | "record";
export type HandheldCartridgeId = "changhong" | "celengan" | "arisu" | "pedas";

export const WATCH_SCREEN_MODES: readonly WatchScreenMode[] = ["awake", "sleepy", "app", "mic"];
export const CELENGAN_SCREEN_TABS: readonly CelenganScreenTab[] = ["dashboard", "savings", "record"];
export const HANDHELD_CARTRIDGES: readonly HandheldCartridgeId[] = ["changhong", "celengan", "arisu", "pedas"];

export interface DeskScreenState {
  watchMode: WatchScreenMode;
  celenganTab: CelenganScreenTab;
  celenganBonus: number;
  handheldCartridge: HandheldCartridgeId;
  locale: Locale;
}

export interface DeskScreenTextures {
  arisu: CanvasTexture;
  celengan: CanvasTexture;
  amazfit: CanvasTexture;
  handheld: CanvasTexture;
  setState: (next: Partial<DeskScreenState>) => void;
  triggerCelenganPulse: () => void;
  triggerHandheldSwap: () => void;
  update: (elapsed: number, dt: number, isDark: boolean) => void;
  dispose: () => void;
}

interface ScreenCanvas {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  texture: CanvasTexture;
}

const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";
const SANS = "system-ui, -apple-system, BlinkMacSystemFont, sans-serif";
const DAYS_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const DAYS_ID = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"] as const;
const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;
const MONTHS_ID = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"] as const;

const WATCH_URLS: Record<WatchScreenMode, string> = {
  awake: "/textures/desk/watch-awake.webp",
  sleepy: "/textures/desk/watch-sleepy.webp",
  app: "/textures/desk/watch-app.webp",
  mic: "/textures/desk/watch-mic-wip.webp",
};

const CELENGAN_URLS: Record<CelenganScreenTab, string> = {
  dashboard: "/textures/desk/celengan-dashboard.webp",
  savings: "/textures/desk/celengan-savings.webp",
  record: "/textures/desk/celengan-record.webp",
};

const HANDHELD_URLS: Record<HandheldCartridgeId, string> = {
  changhong: "/textures/desk/console-changhong-ar.webp",
  celengan: "/textures/desk/console-celengan-quest.webp",
  arisu: "/textures/desk/console-arisu-link.webp",
  pedas: "/textures/desk/console-pedas-arcade.webp",
};

const CELENGAN_BASE_BALANCE = 2_100_000;
const CELENGAN_SAVINGS_TARGET = 2_500_000;

function formatRupiah(amount: number): string {
  const rounded = Math.max(0, Math.round(amount));
  return `Rp ${rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
}

function makeScreen(width: number, height: number): ScreenCanvas {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not initialize 2D canvas context for desk screen texture");
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.flipY = true;
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return { canvas, ctx, texture };
}

function rrect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

function fillRRect(
  ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number,
  fill: string | CanvasGradient, stroke?: string, lw = 1,
): void {
  ctx.fillStyle = fill;
  rrect(ctx, x, y, w, h, r);
  ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string): void {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function txt(
  ctx: CanvasRenderingContext2D, text: string, x: number, y: number,
  color: string, font: string, align: CanvasTextAlign = "left",
): void {
  ctx.textAlign = align;
  ctx.fillStyle = color;
  ctx.font = font;
  ctx.fillText(text, x, y);
}

function drawArisuScreen(s: ScreenCanvas, isDark: boolean, tick: number): void {
  const { ctx, canvas, texture } = s;
  const { width: w, height: h } = canvas;
  ctx.fillStyle = isDark ? "#08100d" : "#0e1915";
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = isDark ? "#12201b" : "#182922";
  ctx.fillRect(0, 0, w, 38);
  ctx.fillStyle = "rgba(130,212,168,0.14)";
  ctx.fillRect(0, 37, w, 1);
  ["#e56b6f", "#f2b866", "#6dc294"].forEach((c, i) => dot(ctx, 22 + i * 19, 19, 5.5, c));
  txt(ctx, "arisu-mcp  ·  jkt–tyo", 88, 23, "#cde0d6", `600 13px ${MONO}`);
  fillRRect(ctx, w - 122, 9, 106, 20, 10, "rgba(127,166,126,0.18)");
  txt(ctx, "● LOCAL MCP", w - 110, 22, "#7fa67e", `700 10px ${MONO}`);

  fillRRect(ctx, 16, 52, 184, h - 68, 12, "#101c18", "rgba(127,166,126,0.18)");
  txt(ctx, "MCP NODE GRAPH", 30, 74, "#7fa67e", `700 11px ${MONO}`);
  ctx.strokeStyle = "rgba(127,166,126,0.35)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(39, 106);
  ctx.lineTo(39, 212);
  ctx.stroke();

  ([
    ["computer-use", "READY · SOCK", "#7fa67e"],
    ["arisu-flow", "ACTIVE · DAG", "#a3bda2"],
    ["watch-sync", "WIP · ZEPP", "#e8b468"],
  ] as const).forEach(([name, status, c], i) => {
    const y = 88 + i * 54;
    fillRRect(ctx, 48, y, 140, 42, 8, "#172822");
    dot(ctx, 39, y + 21, 4.5, c);
    txt(ctx, name, 58, y + 18, "#edf6f1", `600 12px ${MONO}`);
    txt(ctx, status, 58, y + 33, c, `600 10px ${MONO}`);
  });

  txt(ctx, "LO-FI / ACTIVITY", 30, 274, "#7a9e8d", `600 10px ${MONO}`);
  for (let i = 0; i < 12; i++) {
    const bh = Math.round(10 + (0.28 + 0.72 * Math.abs(Math.sin(tick * 0.65 + i * 0.72))) * 34);
    fillRRect(ctx, 30 + i * 13, 326 - bh, 8, bh, 3, i % 3 === 0 ? "#ffb86b" : "#7fa67e");
  }

  fillRRect(ctx, 214, 52, w - 230, h - 68, 12, "#0b1411", "rgba(127,166,126,0.16)");
  fillRRect(ctx, 214, 52, w - 230, 30, 12, "#13221d");
  ctx.fillRect(214, 70, w - 230, 12);
  txt(ctx, "terminal  ·  arisu-flow/session.ts", 230, 71, "#9bc2b0", `600 11px ${MONO}`);
  ([
    ["$ arisu-mcp start --local", "#ffb86b"],
    ["✓ bridge: unix://arisu.sock ready", "#7fa67e"],
    ["✓ tools: screen · input · workflow", "#7fa67e"],
    ["✓ guardrails: confirm-gate active", "#7fa67e"],
    ["$ arisu flow run study-sync", "#ffb86b"],
    ["  nodes: [computer-use] → [arisu-flow]", "#cde2d8"],
    ["  note: calm craft · Jakarta ↔ Saitama", "#9fc2b2"],
  ] as const).forEach(([line, c], i) => txt(ctx, line, 232, 114 + i * 30, c, `500 14px ${MONO}`));
  txt(ctx, ">", 232, 332, "#ffb86b", `700 14px ${MONO}`);
  if (tick % 4 < 2) { ctx.fillStyle = "#7fa67e"; ctx.fillRect(248, 319, 9, 16); }
  texture.needsUpdate = true;
}

function drawWatchClockOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  now: Date,
  locale: Locale,
  alpha: number,
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;

  // Soft dark lower backdrop blend so digits remain razor-sharp over starry bottom band
  const fade = ctx.createLinearGradient(0, 384, 0, 442);
  fade.addColorStop(0, "rgba(14, 18, 30, 0)");
  fade.addColorStop(1, "rgba(14, 18, 30, 0.88)");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 384, w, 216);

  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const sec = now.getSeconds();
  const cx = w / 2;

  // Live ticking HH:MM centered in the dark lower watchface matching watch-actual-wrist.webp
  const timeY = 474;
  ctx.font = `700 84px ${SANS}`;
  ctx.fillStyle = "#f4f2f8";
  ctx.textAlign = "right";
  ctx.fillText(hh, cx - 18, timeY);
  ctx.textAlign = "left";
  ctx.fillText(mm, cx + 18, timeY);

  // Crisp glowing periwinkle colon dots pulsing gently every second
  const colonAlpha = sec % 2 === 0 ? 0.96 : 0.48;
  ctx.fillStyle = `rgba(122, 152, 245, ${colonAlpha})`;
  dot(ctx, cx, timeY - 40, 5.5, `rgba(122, 152, 245, ${colonAlpha})`);
  dot(ctx, cx, timeY - 16, 5.5, `rgba(122, 152, 245, ${colonAlpha})`);

  // Localized today's date line
  const dayList = locale === "id" ? DAYS_ID : DAYS_EN;
  const monList = locale === "id" ? MONTHS_ID : MONTHS_EN;
  const dateStr = locale === "ja"
    ? `${now.getMonth() + 1}月${now.getDate()}日 · ${DAYS_EN[now.getDay()] ?? "Mon"}`
    : `${dayList[now.getDay()] ?? "Mon"} · ${String(now.getDate()).padStart(2, "0")} ${monList[now.getMonth()] ?? "Dec"}`;
  txt(ctx, dateStr, cx, 509, "#b8c3df", `600 22px ${SANS}`, "center");

  // 3 compact telemetry pills: steps · HR · 85%
  const pillY = 526;
  const pillH = 50;
  const pillW = 146;
  const gap = 12;
  const startX = Math.round((w - (pillW * 3 + gap * 2)) / 2);
  const pillFill = "rgba(24, 32, 54, 0.9)";
  const pillStroke = "rgba(145, 168, 224, 0.24)";

  // Pill 1: Steps
  const x0 = startX;
  fillRRect(ctx, x0, pillY, pillW, pillH, 16, pillFill, pillStroke, 1.5);
  dot(ctx, x0 + 28, pillY + 28, 6.5, "#67c3ff");
  dot(ctx, x0 + 21, pillY + 19, 3, "#67c3ff");
  dot(ctx, x0 + 28, pillY + 16, 3, "#67c3ff");
  dot(ctx, x0 + 35, pillY + 19, 3, "#67c3ff");
  txt(ctx, "1469", x0 + 48, pillY + 33, "#e9eefc", `700 22px ${SANS}`);

  // Pill 2: Heart Rate
  const x1 = x0 + pillW + gap;
  fillRRect(ctx, x1, pillY, pillW, pillH, 16, pillFill, pillStroke, 1.5);
  ctx.fillStyle = "#ef6688";
  const hx = x1 + 36, hy = pillY + 25;
  ctx.beginPath();
  ctx.moveTo(hx, hy + 8);
  ctx.bezierCurveTo(hx - 12, hy, hx - 11, hy - 10, hx - 5, hy - 10);
  ctx.bezierCurveTo(hx - 1.5, hy - 10, hx, hy - 7, hx, hy - 5);
  ctx.bezierCurveTo(hx, hy - 7, hx + 1.5, hy - 10, hx + 5, hy - 10);
  ctx.bezierCurveTo(hx + 11, hy - 10, hx + 12, hy, hx, hy + 8);
  ctx.fill();
  txt(ctx, "77", x1 + 60, pillY + 33, "#e9eefc", `700 22px ${SANS}`);

  // Pill 3: Battery 85%
  const x2 = x1 + pillW + gap;
  fillRRect(ctx, x2, pillY, pillW, pillH, 16, pillFill, pillStroke, 1.5);
  ctx.strokeStyle = "#7ad89a";
  ctx.lineWidth = 2.2;
  rrect(ctx, x2 + 20, pillY + 17, 26, 16, 4);
  ctx.stroke();
  ctx.fillStyle = "#7ad89a";
  ctx.fillRect(x2 + 23, pillY + 20, 17, 10);
  ctx.fillRect(x2 + 47, pillY + 21, 3, 8);
  txt(ctx, "85%", x2 + 60, pillY + 33, "#e9eefc", `700 22px ${SANS}`);

  ctx.textAlign = "left";
  ctx.restore();
}

function drawAmazfitScreen(
  s: ScreenCanvas,
  images: Partial<Record<WatchScreenMode, HTMLImageElement>>,
  mode: WatchScreenMode,
  prevMode: WatchScreenMode,
  blend: number,
  now: Date,
  locale: Locale,
): void {
  const { ctx, canvas, texture } = s;
  const { width: w, height: h } = canvas;
  ctx.fillStyle = "#0e121e";
  ctx.fillRect(0, 0, w, h);

  const curImg = images[mode];
  const prevImg = images[prevMode];
  const showCrossfade = blend < 0.99 && prevMode !== mode;

  if (showCrossfade && prevImg?.complete && prevImg.naturalWidth > 0) {
    ctx.drawImage(prevImg, 0, 0, w, h);
    if (curImg?.complete && curImg.naturalWidth > 0) {
      ctx.save();
      ctx.globalAlpha = blend;
      ctx.drawImage(curImg, 0, 0, w, h);
      ctx.restore();
    }
  } else if (curImg?.complete && curImg.naturalWidth > 0) {
    ctx.drawImage(curImg, 0, 0, w, h);
  }

  const prevHasClock = prevMode === "awake" || prevMode === "sleepy";
  const curHasClock = mode === "awake" || mode === "sleepy";
  const clockAlpha = showCrossfade
    ? (prevHasClock ? (1 - blend) : 0) + (curHasClock ? blend : 0)
    : (curHasClock ? 1 : 0);

  if (clockAlpha > 0.01) {
    drawWatchClockOverlay(ctx, w, now, locale, Math.min(1, clockAlpha));
  }

  texture.needsUpdate = true;
}

function drawCelenganScreen(
  s: ScreenCanvas,
  images: Partial<Record<CelenganScreenTab, HTMLImageElement>>,
  tab: CelenganScreenTab,
  displayBonus: number,
  pulse: number,
): void {
  const { ctx, canvas, texture } = s;
  const { width: w, height: h } = canvas;
  ctx.fillStyle = "#faf7f0";
  ctx.fillRect(0, 0, w, h);

  const img = images[tab];
  if (img?.complete && img.naturalWidth > 0) {
    ctx.drawImage(img, 0, 0, w, h);
  }

  const bonus = Math.round(displayBonus);
  if (bonus > 0 || pulse > 0.01) {
    const balance = CELENGAN_BASE_BALANCE + bonus;
    const saved = bonus;
    const pct = Math.min(100, Math.round((saved / CELENGAN_SAVINGS_TARGET) * 100));

    if (tab === "dashboard") {
      // Live balance card updates aligned with celengan-dashboard.webp (440x860)
      fillRRect(ctx, 56, 118, 224, 24, 6, "#fef8e9");
      txt(ctx, `+${formatRupiah(balance)} bulan ini`, 58, 135, "#1f6142", `700 13.5px ${SANS}`);

      fillRRect(ctx, 36, 146, 260, 44, 8, "#fef6e2");
      txt(ctx, formatRupiah(balance), 40, 179, "#11100e", `800 32px ${SANS}`);

      fillRRect(ctx, 98, 241, 110, 22, 4, "#fbfbf8");
      txt(ctx, `+ ${formatRupiah(balance)}`, 100, 257, "#1e7a4e", `700 12.5px ${SANS}`);

      // Tabungan Bersama card live progress & value
      fillRRect(ctx, 32, 400, 140, 24, 6, "#ffffff");
      txt(ctx, formatRupiah(saved), 36, 418, "#161412", `800 15px ${SANS}`);

      fillRRect(ctx, 226, 400, 180, 24, 6, "#ffffff");
      txt(ctx, `Target ${formatRupiah(CELENGAN_SAVINGS_TARGET)} (${pct}%)`, 404, 418, "#5d5852", `600 12px ${SANS}`, "right");
      ctx.textAlign = "left";

      fillRRect(ctx, 36, 430, 368, 11, 5.5, "#efeae1");
      if (pct > 0) {
        fillRRect(ctx, 36, 430, Math.max(14, Math.round(368 * (pct / 100))), 11, 5.5, "#f09349");
      }
    } else if (tab === "savings") {
      // Dark espresso shared pot card aligned with celengan-savings.webp (440x860)
      fillRRect(ctx, 38, 266, 290, 46, 8, "#211712");
      txt(ctx, formatRupiah(saved), 41, 302, "#fffdf9", `800 34px ${SANS}`);

      fillRRect(ctx, 38, 314, 270, 24, 6, "#211712");
      txt(ctx, `dari target total ${formatRupiah(CELENGAN_SAVINGS_TARGET)}`, 41, 331, "#a9988c", `500 14px ${SANS}`);

      // Animated espresso progress track
      fillRRect(ctx, 40, 360, 360, 12, 6, "#3b2c24");
      if (pct > 0) {
        fillRRect(ctx, 40, 360, Math.max(16, Math.round(360 * (pct / 100))), 12, 6, "#f49c54");
      }

      fillRRect(ctx, 38, 380, 150, 24, 6, "#211712");
      txt(ctx, `${pct}% terkumpul`, 41, 397, "#d9cfc6", `600 13.5px ${SANS}`);

      // Saldo Celengan inner dark pill
      fillRRect(ctx, 50, 465, 148, 24, 6, "#2d211b");
      txt(ctx, formatRupiah(balance), 54, 483, "#fffdf8", `700 16px ${SANS}`);
    } else if (tab === "record") {
      // Catat Belanja Baru screen aligned with celengan-record.webp (440x860)
      fillRRect(ctx, 64, 344, 240, 36, 8, "#fcfbf9");
      txt(ctx, formatRupiah(saved).replace(/^Rp\s*/, ""), 68, 370, "#1c1917", `800 22px ${SANS}`);

      if (pulse > 0.02) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, pulse * 1.4);
        fillRRect(ctx, 90, 398, 72, 46, 12, "rgba(244, 156, 84, 0.24)", "#e67f35", 2.5);
        txt(ctx, "+50rb", 126, 426, "#b84e14", `800 14px ${SANS}`, "center");
        ctx.textAlign = "left";
        ctx.restore();
      }
    }

    // Crisp floating +Rp 50rb feedback badge while animating
    if (pulse > 0.02) {
      ctx.save();
      const lift = (1 - pulse) * 18;
      ctx.globalAlpha = Math.min(1, pulse * 1.5);
      fillRRect(ctx, w - 134, 96 - lift, 114, 32, 16, "#1f6e49", "#8fe0b5", 1.5);
      txt(ctx, "+Rp 50rb", w - 77, 117 - lift, "#ffffff", `700 13px ${MONO}`, "center");
      ctx.textAlign = "left";
      ctx.restore();
    }
  }

  texture.needsUpdate = true;
}

function drawHandheldScreen(
  s: ScreenCanvas,
  images: Partial<Record<HandheldCartridgeId, HTMLImageElement>>,
  cartridge: HandheldCartridgeId,
  swapFlash: number,
): void {
  const { ctx, canvas, texture } = s;
  const { width: w, height: h } = canvas;
  ctx.fillStyle = "#0e1513";
  ctx.fillRect(0, 0, w, h);

  const img = images[cartridge];
  if (img?.complete && img.naturalWidth > 0) {
    ctx.drawImage(img, 0, 0, w, h);
  }

  // Subtle retro LCD scanline sheen
  ctx.fillStyle = "rgba(8, 14, 12, 0.08)";
  for (let y = 0; y < h; y += 4) {
    ctx.fillRect(0, y, w, 1);
  }

  if (swapFlash > 0.01) {
    ctx.save();
    ctx.globalAlpha = swapFlash * 0.45;
    ctx.fillStyle = "#d8f5e3";
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  texture.needsUpdate = true;
}

export function createDeskScreenTextures(
  initialDark: boolean,
  initialLocale: Locale = "en",
): DeskScreenTextures {
  const arisu = makeScreen(640, 384);
  const celengan = makeScreen(440, 860);
  const amazfit = makeScreen(512, 600);
  const handheld = makeScreen(640, 320);

  const state: DeskScreenState = {
    watchMode: "awake",
    celenganTab: "dashboard",
    celenganBonus: 0,
    handheldCartridge: "changhong",
    locale: initialLocale,
  };

  let prevWatchMode: WatchScreenMode = "awake";
  let watchBlend = 1;
  let displayBonus = 0;
  let celenganPulse = 0;
  let handheldFlash = 0;

  let watchDirty = true;
  let celenganDirty = true;
  let handheldDirty = true;
  let lastDark = initialDark;
  let lastSecond = -1;
  let lastTick = -1;
  let disposed = false;

  const watchImages: Partial<Record<WatchScreenMode, HTMLImageElement>> = {};
  const celenganImages: Partial<Record<CelenganScreenTab, HTMLImageElement>> = {};
  const handheldImages: Partial<Record<HandheldCartridgeId, HTMLImageElement>> = {};
  const allImages: HTMLImageElement[] = [];

  const loadImage = <K extends string>(
    target: Partial<Record<K, HTMLImageElement>>,
    key: K,
    url: string,
    onReady: () => void,
  ): void => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      if (disposed) return;
      onReady();
    };
    img.src = url;
    target[key] = img;
    allImages.push(img);
  };

  for (const mode of WATCH_SCREEN_MODES) {
    loadImage(watchImages, mode, WATCH_URLS[mode], () => { watchDirty = true; });
  }
  for (const tab of CELENGAN_SCREEN_TABS) {
    loadImage(celenganImages, tab, CELENGAN_URLS[tab], () => { celenganDirty = true; });
  }
  for (const cart of HANDHELD_CARTRIDGES) {
    loadImage(handheldImages, cart, HANDHELD_URLS[cart], () => { handheldDirty = true; });
  }

  drawArisuScreen(arisu, initialDark, 0);
  drawCelenganScreen(celengan, celenganImages, state.celenganTab, displayBonus, celenganPulse);
  drawAmazfitScreen(amazfit, watchImages, state.watchMode, prevWatchMode, watchBlend, new Date(), state.locale);
  drawHandheldScreen(handheld, handheldImages, state.handheldCartridge, handheldFlash);

  const setState = (next: Partial<DeskScreenState>): void => {
    if (next.watchMode && next.watchMode !== state.watchMode) {
      const isSleepToggle = (state.watchMode === "awake" && next.watchMode === "sleepy")
        || (state.watchMode === "sleepy" && next.watchMode === "awake");
      prevWatchMode = state.watchMode;
      state.watchMode = next.watchMode;
      watchBlend = isSleepToggle ? 0 : 1;
      watchDirty = true;
    }
    if (next.celenganTab && next.celenganTab !== state.celenganTab) {
      state.celenganTab = next.celenganTab;
      celenganDirty = true;
    }
    if (typeof next.celenganBonus === "number" && next.celenganBonus !== state.celenganBonus) {
      state.celenganBonus = next.celenganBonus;
      celenganDirty = true;
    }
    if (next.handheldCartridge && next.handheldCartridge !== state.handheldCartridge) {
      state.handheldCartridge = next.handheldCartridge;
      handheldDirty = true;
    }
    if (next.locale && next.locale !== state.locale) {
      state.locale = next.locale;
      watchDirty = true;
    }
  };

  const triggerCelenganPulse = (): void => {
    celenganPulse = 1;
    celenganDirty = true;
  };

  const triggerHandheldSwap = (): void => {
    handheldFlash = 1;
    handheldDirty = true;
  };

  const update = (elapsed: number, dt: number, isDark: boolean): void => {
    const themeChanged = isDark !== lastDark;
    if (themeChanged) lastDark = isDark;

    // 1. Arisu monitor (4 Hz equalizer + cursor)
    const tick = Math.floor(elapsed * 4);
    if (themeChanged || tick !== lastTick) {
      lastTick = tick;
      drawArisuScreen(arisu, isDark, tick);
    }

    // 2. Amazfit Bip Max (1 Hz live clock + smooth crossfade between awake & sleepy)
    if (watchBlend < 1) {
      watchBlend = Math.min(1, watchBlend + dt / 0.28);
      watchDirty = true;
    }
    const now = new Date();
    const sec = now.getSeconds();
    if (watchDirty || ((state.watchMode === "awake" || state.watchMode === "sleepy") && sec !== lastSecond)) {
      lastSecond = sec;
      watchDirty = false;
      drawAmazfitScreen(amazfit, watchImages, state.watchMode, prevWatchMode, watchBlend, now, state.locale);
    }

    // 3. CelenganKita phone (smoothly animated balance, progress bar & +Rp 50rb pulse)
    if (Math.abs(state.celenganBonus - displayBonus) > 250) {
      displayBonus += (state.celenganBonus - displayBonus) * (1 - Math.exp(-9 * dt));
      celenganDirty = true;
    } else if (displayBonus !== state.celenganBonus) {
      displayBonus = state.celenganBonus;
      celenganDirty = true;
    }
    if (celenganPulse > 0) {
      celenganPulse = Math.max(0, celenganPulse - dt / 1.05);
      celenganDirty = true;
    }
    if (celenganDirty) {
      celenganDirty = false;
      drawCelenganScreen(celengan, celenganImages, state.celenganTab, displayBonus, celenganPulse);
    }

    // 4. Handheld console (4 actual cartridges + subtle swap flash)
    if (handheldFlash > 0) {
      handheldFlash = Math.max(0, handheldFlash - dt / 0.24);
      handheldDirty = true;
    }
    if (handheldDirty) {
      handheldDirty = false;
      drawHandheldScreen(handheld, handheldImages, state.handheldCartridge, handheldFlash);
    }
  };

  const dispose = (): void => {
    disposed = true;
    for (const img of allImages) {
      img.onload = null;
      img.onerror = null;
    }
    allImages.length = 0;
    arisu.texture.dispose();
    celengan.texture.dispose();
    amazfit.texture.dispose();
    handheld.texture.dispose();
  };

  return {
    arisu: arisu.texture,
    celengan: celengan.texture,
    amazfit: amazfit.texture,
    handheld: handheld.texture,
    setState,
    triggerCelenganPulse,
    triggerHandheldSwap,
    update,
    dispose,
  };
}

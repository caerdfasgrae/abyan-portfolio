import { CanvasTexture, LinearFilter, SRGBColorSpace } from "three";

export interface DeskScreenTextures {
  arisu: CanvasTexture;
  celengan: CanvasTexture;
  amazfit: CanvasTexture;
  handheld: CanvasTexture;
  update: (elapsed: number, isDark: boolean) => void;
  dispose: () => void;
}

interface ScreenCanvas {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  texture: CanvasTexture;
}

const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";
const SANS = "system-ui, -apple-system, sans-serif";
const DAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"] as const;
const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"] as const;

function makeScreen(width: number, height: number): ScreenCanvas {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not initialize 2D canvas context for desk screen texture");
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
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

  // macOS window header bar
  ctx.fillStyle = isDark ? "#12201b" : "#182922";
  ctx.fillRect(0, 0, w, 38);
  ctx.fillStyle = "rgba(130,212,168,0.14)";
  ctx.fillRect(0, 37, w, 1);
  ["#e56b6f", "#f2b866", "#6dc294"].forEach((c, i) => dot(ctx, 22 + i * 19, 19, 5.5, c));
  txt(ctx, "arisu-mcp  ·  jkt–tyo", 88, 23, "#cde0d6", `600 13px ${MONO}`);
  fillRRect(ctx, w - 122, 9, 106, 20, 10, "rgba(127,166,126,0.18)");
  txt(ctx, "● LOCAL MCP", w - 110, 22, "#7fa67e", `700 10px ${MONO}`);

  // Left MCP node graph sidebar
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

  // Animated activity equalizer bars
  txt(ctx, "LO-FI / ACTIVITY", 30, 274, "#7a9e8d", `600 10px ${MONO}`);
  for (let i = 0; i < 12; i++) {
    const bh = Math.round(10 + (0.28 + 0.72 * Math.abs(Math.sin(tick * 0.65 + i * 0.72))) * 34);
    fillRRect(ctx, 30 + i * 13, 326 - bh, 8, bh, 3, i % 3 === 0 ? "#ffb86b" : "#7fa67e");
  }

  // Right terminal / IDE pane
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

function drawCelenganScreen(s: ScreenCanvas): void {
  const { ctx, canvas, texture } = s;
  const { width: w, height: h } = canvas;
  ctx.fillStyle = "#FFFDF8";
  ctx.fillRect(0, 0, w, h);

  txt(ctx, "09:41", 24, 34, "#1d2e26", `700 13px ${SANS}`);
  fillRRect(ctx, w / 2 - 46, 14, 92, 24, 12, "#111614");
  dot(ctx, w / 2 + 26, 26, 4.5, "#24352d");
  fillRRect(ctx, w - 44, 24, 20, 10, 3, "#1d2e26");
  txt(ctx, "CelenganKita", 22, 74, "#1a4231", `800 22px ${SANS}`);
  txt(ctx, "Shared household vault", 22, 94, "#697a70", `500 13px ${SANS}`);

  const grad = ctx.createLinearGradient(20, 112, w - 20, 272);
  grad.addColorStop(0, "#173c2e");
  grad.addColorStop(1, "#235440");
  fillRRect(ctx, 20, 112, w - 40, 158, 22, grad);
  txt(ctx, "SHARED BALANCE", 38, 142, "#a8d2bf", `600 11px ${SANS}`);
  fillRRect(ctx, w - 92, 126, 54, 24, 12, "rgba(240,138,60,0.24)");
  txt(ctx, "76%", w - 77, 143, "#ffbc78", `700 13px ${MONO}`);
  txt(ctx, "Rp 6.450.000", 38, 186, "#fffdf8", `800 30px ${SANS}`);
  txt(ctx, "Monthly goal · Rp 8.500.000", 38, 212, "#b9dbc9", `500 12px ${SANS}`);
  fillRRect(ctx, 38, 230, w - 76, 12, 6, "rgba(255,255,255,0.18)");
  fillRRect(ctx, 38, 230, Math.round((w - 76) * 0.76), 12, 6, "#ef8a3c");

  txt(ctx, "RECENT OCR RECEIPTS", 24, 304, "#5f7067", `700 12px ${SANS}`);
  ([
    ["Grocery Receipt", "OCR · Verified today", "-48rb", "#c85630", "#f4dfd4"],
    ["Dream Savings", "Shared auto-transfer", "+500rb", "#1d734b", "#d9efe3"],
    ["Matcha & Bento", "OCR · Split 50/50", "-62rb", "#c85630", "#f4dfd4"],
  ] as const).forEach(([title, sub, amt, c, bg], i) => {
    const y = 320 + i * 82;
    fillRRect(ctx, 20, y, w - 40, 68, 16, "#f5f0e5");
    dot(ctx, 48, y + 34, 13, bg);
    dot(ctx, 48, y + 34, 4.5, c);
    txt(ctx, title, 72, y + 30, "#1c2c24", `700 14px ${SANS}`);
    txt(ctx, sub, 72, y + 49, "#6e7e75", `500 12px ${SANS}`);
    txt(ctx, amt, w - 34, y + 40, c, `700 15px ${MONO}`, "right");
  });
  ctx.textAlign = "left";
  fillRRect(ctx, w / 2 - 48, h - 20, 96, 5, 2.5, "#d5cfc1");
  texture.needsUpdate = true;
}

function fmtOffsetClock(now: Date, offsetHours: number): string {
  const shifted = new Date(now.getTime() + offsetHours * 3600000);
  const hh = String(shifted.getUTCHours()).padStart(2, "0");
  const mm = String(shifted.getUTCMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

function drawAmazfitScreen(s: ScreenCanvas, now: Date): void {
  const { ctx, canvas, texture } = s;
  const { width: w, height: h } = canvas;
  const cx = w / 2, cy = h / 2 - 6, r = 116;
  ctx.fillStyle = "#080b0a";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "#1c2e24";
  ctx.lineWidth = 3;
  rrect(ctx, 8, 8, w - 16, h - 16, 40);
  ctx.stroke();

  const sec = now.getSeconds();
  const start = -Math.PI / 2, end = start + (sec / 60) * Math.PI * 2;
  ctx.lineWidth = 8;
  ctx.strokeStyle = "#17241d";
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "#7fa67e";
  ctx.lineCap = "round";
  ctx.beginPath(); ctx.arc(cx, cy, r, start, Math.max(start + 0.06, end)); ctx.stroke();
  dot(ctx, cx + Math.cos(end) * r, cy + Math.sin(end) * r, 4.5, "#ece9e2");

  const wib = fmtOffsetClock(now, 7);
  const jst = fmtOffsetClock(now, 9);
  const ss = String(sec).padStart(2, "0");
  const dateStr = `${DAYS[now.getDay()] ?? "MON"} · ${String(now.getDate()).padStart(2, "0")} ${MONTHS[now.getMonth()] ?? "DEC"}`;

  txt(ctx, "ARISU · WIB", cx, 86, "#9ab698", `600 13px ${MONO}`, "center");
  txt(ctx, wib, cx, 152, "#ece9e2", `700 54px ${MONO}`, "center");
  txt(ctx, `:${ss}  ·  JST ${jst}`, cx, 186, "#7fa67e", `600 16px ${MONO}`, "center");
  txt(ctx, dateStr, cx, 214, "#8a9490", `600 11px ${MONO}`, "center");
  fillRRect(ctx, cx - 72, 236, 144, 28, 14, "rgba(217,102,76,0.22)", "#c9624c", 1.5);
  txt(ctx, "WIP · ZEPP OS", cx, 254, "#f4cfc4", `700 12px ${MONO}`, "center");
  ctx.textAlign = "left";
  texture.needsUpdate = true;
}

function drawHandheldScreen(s: ScreenCanvas, isDark: boolean): void {
  const { ctx, canvas, texture } = s;
  const { width: w, height: h } = canvas;
  const px = 6, sunX = 258, sunY = 74;
  // Strictly zero purple/violet — warm slate, deep pine, and tungsten amber bands
  const bands = isDark
    ? ["#12181c", "#1a252a", "#2f3f3a", "#5c4a39", "#9b6b42", "#d9a45f"]
    : ["#2e4d45", "#476c60", "#769482", "#b4ad84", "#d6b07c", "#ecd2a0"];
  bands.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(0, i * 18, w, 20); });

  ctx.fillStyle = isDark ? "#f7d794" : "#fff4d6";
  for (let dy = -24; dy <= 24; dy += px) {
    const span = Math.floor(Math.sqrt(Math.max(0, 576 - dy * dy)) / px) * px;
    ctx.fillRect(sunX - span, sunY + dy, span * 2, px);
  }
  ctx.fillStyle = isDark ? "#1a2422" : "#2f4d43";
  ctx.fillRect(0, 108, w, 30);
  ctx.fillStyle = isDark ? "#e5aa60" : "#f7dfa4";
  for (let row = 0; row < 4; row++) ctx.fillRect(sunX - (22 - row * 4) + (row % 2) * 4, 112 + row * 6, 44 - row * 8, 4);

  const hill = (baseY: number, amp: number, freq: number, phase: number, color: string) => {
    ctx.fillStyle = color;
    for (let x = 0; x < w; x += px) {
      const y = Math.round((baseY - Math.sin(x * freq + phase) * amp) / px) * px;
      ctx.fillRect(x, y, px, h - y);
    }
  };
  hill(114, 22, 0.014, 0.4, isDark ? "#28393a" : "#3a6354");
  hill(138, 16, 0.019, 2.2, isDark ? "#1a2b27" : "#274d3e");
  hill(156, 10, 0.026, 4.1, "#101e1a");
  ctx.fillStyle = "#0a1411";
  [44, 72, 116, 314, 344].forEach((tx, i) => {
    const th = 24 + (i % 3) * 8;
    ctx.fillRect(tx, 152 - th, 6, th);
    ctx.fillRect(tx - 6, 158 - th, 18, 12);
    ctx.fillRect(tx - 12, 166 - th, 30, 10);
  });

  fillRRect(ctx, 12, 10, 224, 28, 7, "rgba(8,16,13,0.74)");
  txt(ctx, "CHANGHONG AR · UNITY", 24, 29, "#ffd98a", `700 12px ${MONO}`);
  fillRRect(ctx, 12, h - 32, 174, 22, 6, "rgba(8,16,13,0.74)");
  txt(ctx, "▶ INSPECT 3D BUILD", 22, h - 17, "#8ce0b2", `700 11px ${MONO}`);
  texture.needsUpdate = true;
}

export function createDeskScreenTextures(initialDark: boolean): DeskScreenTextures {
  const arisu = makeScreen(640, 384), celengan = makeScreen(320, 600);
  const amazfit = makeScreen(288, 320), handheld = makeScreen(384, 192);
  let lastDark = initialDark, lastSecond = -1, lastTick = -1;

  drawArisuScreen(arisu, initialDark, 0);
  drawCelenganScreen(celengan);
  drawAmazfitScreen(amazfit, new Date());
  drawHandheldScreen(handheld, initialDark);

  const update = (elapsed: number, isDark: boolean): void => {
    const themeChanged = isDark !== lastDark;
    if (themeChanged) { lastDark = isDark; drawHandheldScreen(handheld, isDark); }
    const tick = Math.floor(elapsed * 4);
    if (themeChanged || tick !== lastTick) { lastTick = tick; drawArisuScreen(arisu, isDark, tick); }
    const now = new Date(), sec = now.getSeconds();
    if (themeChanged || sec !== lastSecond) { lastSecond = sec; drawAmazfitScreen(amazfit, now); }
  };

  const dispose = (): void => {
    arisu.texture.dispose(); celengan.texture.dispose();
    amazfit.texture.dispose(); handheld.texture.dispose();
  };

  return { arisu: arisu.texture, celengan: celengan.texture, amazfit: amazfit.texture, handheld: handheld.texture, update, dispose };
}

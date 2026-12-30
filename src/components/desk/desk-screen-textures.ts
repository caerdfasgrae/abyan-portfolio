import { CanvasTexture, LinearFilter, SRGBColorSpace } from "three";
import { withDeskAssetVersion } from "@/components/desk/desk-asset-version";
import type { Locale } from "@/i18n";

export type WatchScreenMode = "awake" | "sleepy" | "app" | "mic";
export type CelenganScreenTab = "dashboard" | "savings" | "record";
export type MonitorTabId = "overview" | "projects" | "architecture" | "career";

export const WATCH_SCREEN_MODES: readonly WatchScreenMode[] = ["awake", "sleepy", "app", "mic"];
export const CELENGAN_SCREEN_TABS: readonly CelenganScreenTab[] = ["dashboard", "savings", "record"];

export interface DeskScreenState {
  watchMode: WatchScreenMode;
  celenganTab: CelenganScreenTab;
  celenganBonus: number;
  monitorTab: MonitorTabId;
  locale: Locale;
}

export interface DeskScreenTextures {
  arisu: CanvasTexture;
  celengan: CanvasTexture;
  amazfit: CanvasTexture;
  setState: (next: Partial<DeskScreenState>) => void;
  setAnisotropy?: (maxAniso: number) => void;
  triggerCelenganPulse: () => void;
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
  awake: withDeskAssetVersion("/textures/desk/watch-awake.webp"),
  sleepy: withDeskAssetVersion("/textures/desk/watch-sleepy.webp"),
  app: withDeskAssetVersion("/textures/desk/watch-app.webp"),
  mic: withDeskAssetVersion("/textures/desk/watch-mic-wip.webp"),
};

const CELENGAN_URLS: Record<CelenganScreenTab, string> = {
  dashboard: withDeskAssetVersion("/textures/desk/celengan-dashboard.webp"),
  savings: withDeskAssetVersion("/textures/desk/celengan-savings.webp"),
  record: withDeskAssetVersion("/textures/desk/celengan-record.webp"),
};

const MONITOR_COPY: Record<
  Locale,
  {
    tabs: [string, string, string, string];
    role: string;
    line1: string;
    line2: string;
    featured: string;
    celenganSub1: string;
    celenganSub2: string;
    arisuSub1: string;
    arisuSub2: string;
    flowTitle: string;
    flowHint: string;
    ctaTitle: string;
    ctaSub: string;
    projectsHeading: string;
    careerHeading: string;
    careerLine1: string;
    careerLine2: string;
    careerLine3: string;
  }
> = {
  en: {
    tabs: ["Overview", "Projects", "Flowcharts", "Career"],
    role: "00 / IT STUDENT & JUNIOR DEV",
    line1: "Practical web apps, Java Spring Boot,",
    line2: "and open-source MCP automation tools.",
    featured: "01 / FEATURED PROJECTS",
    celenganSub1: "Shared household savings & receipt OCR tracker",
    celenganSub2: "with real-time sync for couples & families.",
    arisuSub1: "Desktop automation MCP server, Arisu Lens",
    arisuSub2: "zero-credit web reader & YAML workflows.",
    flowTitle: "PROJECT FLOWCHARTS",
    flowHint: "Click monitor to browse all 7 project diagrams",
    ctaTitle: "CLICK MONITOR TO EXPLORE",
    ctaSub: "Browse tabs right here · Expand full view ↗",
    projectsHeading: "01 / SELECTED PROJECTS",
    careerHeading: "02 / HONORS & EXPERIENCE",
    careerLine1: "PeDaS 2026 — #1 National (APTIKOMFEST × PANDI)",
    careerLine2: "PT Softem — Java Spring Boot & QA Intern",
    careerLine3: "Unsada — GPA 3.83 · B.Sc. Information Tech",
  },
  id: {
    tabs: ["Ringkasan", "Proyek", "Diagram", "Karier"],
    role: "00 / MAHASISWA IT & JUNIOR DEV",
    line1: "Aplikasi web harian, Java Spring Boot,",
    line2: "dan tools otomasi MCP open-source.",
    featured: "01 / PROYEK UTAMA",
    celenganSub1: "Aplikasi catat pengeluaran & celengan berdua",
    celenganSub2: "lengkap dengan OCR struk dan sinkronisasi live.",
    arisuSub1: "Server MCP kontrol Windows, Arisu Lens",
    arisuSub2: "baca web gratis & runner workflow YAML.",
    flowTitle: "DIAGRAM ALUR PROYEK",
    flowHint: "Klik monitor untuk lihat 7 alur proyek",
    ctaTitle: "KLIK MONITOR UNTUK JELAJAH",
    ctaSub: "Buka tab di layar · Perbesar tampilan ↗",
    projectsHeading: "01 / PROYEK PILIHAN",
    careerHeading: "02 / PRESTASI & PENGALAMAN",
    careerLine1: "PeDaS 2026 — Juara 1 Nasional (APTIKOMFEST × PANDI)",
    careerLine2: "PT Softem — Magang Java Spring Boot & QA",
    careerLine3: "Unsada — IPK 3,83 · S1 Teknologi Informasi",
  },
  ja: {
    tabs: ["概要", "作品", "構成図", "経歴"],
    role: "00 / IT学生・ジュニア開発者",
    line1: "日常で使うWebアプリ・Java Spring Boot・",
    line2: "OSSのMCP自動化ツールを作っています。",
    featured: "01 / 主なプロジェクト",
    celenganSub1: "レシートOCRと共同貯金に対応した",
    celenganSub2: "ふたり向けの家計管理PWA / Androidアプリ。",
    arisuSub1: "Windows MCP制御、Arisu Lens抽出、",
    arisuSub2: "YAMLワークフロー自動化ツール。",
    flowTitle: "システム構成図",
    flowHint: "クリックして7つのプロジェクト構成を確認",
    ctaTitle: "クリックして画面を操作",
    ctaSub: "モニター内で切替 · フル画面表示も可 ↗",
    projectsHeading: "01 / 制作実績",
    careerHeading: "02 / 受賞・経験",
    careerLine1: "PeDaS 2026 — 全国1位 (APTIKOMFEST × PANDI)",
    careerLine2: "PT Softem — Java Spring Boot / QAインターン",
    careerLine3: "Unsada — GPA 3.83 · 情報工学学士課程",
  },
};

const TAB_ORDER: readonly MonitorTabId[] = ["overview", "projects", "architecture", "career"];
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

function drawArisuScreen(
  s: ScreenCanvas,
  isDark: boolean,
  tick: number,
  locale: Locale,
  monitorTab: MonitorTabId,
): void {
  const { ctx, canvas, texture } = s;
  const { width: w, height: h } = canvas;
  const copy = MONITOR_COPY[locale];

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, isDark ? "#0a1310" : "#101c17");
  bg.addColorStop(1, isDark ? "#0d1714" : "#15241e");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Top chrome bar
  ctx.fillStyle = isDark ? "#12201b" : "#182922";
  ctx.fillRect(0, 0, w, 50);
  ctx.fillStyle = "rgba(130,212,168,0.16)";
  ctx.fillRect(0, 49, w, 1.5);
  ["#e56b6f", "#f2b866", "#6dc294"].forEach((c, i) => dot(ctx, 28 + i * 22, 25, 6.5, c));
  txt(ctx, "abyan.studio  ·  IT STUDENT & JUNIOR DEV", 104, 30, "#d8eae0", `600 14px ${MONO}`);

  copy.tabs.forEach((label, i) => {
    const tx = 444 + i * 104;
    const active = TAB_ORDER[i] === monitorTab;
    fillRRect(
      ctx, tx, 12, 96, 26, 8,
      active ? "rgba(127,166,126,0.28)" : "rgba(255,255,255,0.03)",
      active ? "rgba(127,166,126,0.55)" : "rgba(255,255,255,0.06)",
    );
    txt(ctx, label, tx + 48, 29, active ? "#edf6f1" : "#8da89a", `600 11.5px ${SANS}`, "center");
  });
  ctx.textAlign = "left";

  fillRRect(ctx, w - 150, 12, 128, 26, 13, "rgba(127,166,126,0.18)");
  txt(ctx, "● PORTFOLIO", w - 134, 29, "#8ec18d", `700 11px ${MONO}`);

  if (monitorTab === "architecture") {
    txt(ctx, copy.flowTitle, 36, 92, "#8ec18d", `700 14px ${MONO}`);
    txt(ctx, copy.flowHint, 36, 118, "#aec4b8", `500 14px ${SANS}`);
    const boxes = [
      ["INPUT", "App / Agent", 48, 230],
      ["PROCESS", "OCR / MCP / CV", 288, 230],
      ["LOGIC", "Flow / Rules", 528, 230],
      ["OUTPUT", "DB / Alerts", 768, 230],
    ] as const;
    ctx.strokeStyle = "rgba(127,166,126,0.55)";
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      const bx = boxes[i]![2] + 190;
      ctx.beginPath();
      ctx.moveTo(bx, 275);
      ctx.lineTo(bx + 50, 275);
      ctx.stroke();
      dot(ctx, bx + 48, 275, 4.5, "#ffb86b");
    }
    boxes.forEach(([tag, title, x, y]) => {
      fillRRect(ctx, x, y, 190, 92, 14, "#12211c", "rgba(127,166,126,0.4)", 1.5);
      txt(ctx, tag, x + 20, y + 32, "#ffb86b", `700 12px ${MONO}`);
      txt(ctx, title, x + 20, y + 64, "#edf6f1", `700 18px ${SANS}`);
    });
    fillRRect(ctx, 48, 390, w - 96, 92, 14, "#101c18", "rgba(127,166,126,0.22)");
    txt(ctx, "CelenganKita · Arisu Automation · Watch · PeDaS 2026 · Changhong AR · Spring Boot · Drive Switch", w / 2, 443, "#c4d8cc", `600 14.5px ${MONO}`, "center");
    ctx.textAlign = "left";
  } else if (monitorTab === "projects") {
    txt(ctx, copy.projectsHeading, 36, 90, "#8ec18d", `700 13px ${MONO}`);
    const cards = [
      ["CelenganKita", "PWA · OCR · Supabase", "#7fa67e", 36, 110],
      ["Arisu Automation", "MCP · CDP · YAML Flows", "#ffb86b", 522, 110],
      ["PeDaS 2026", "#1 National · Data", "#e8b468", 36, 294],
      ["Changhong AR", "Unity · ARCore AR", "#8ec18d", 522, 294],
    ] as const;
    cards.forEach(([name, sub, col, cx, cy]) => {
      fillRRect(ctx, cx, cy, 466, 166, 16, "#111e19", "rgba(127,166,126,0.25)", 1.2);
      txt(ctx, sub, cx + 26, cy + 44, col, `700 12px ${MONO}`);
      txt(ctx, name, cx + 26, cy + 92, "#ffffff", `700 28px ${SANS}`);
      fillRRect(ctx, cx + 26, cy + 118, 128, 28, 8, "rgba(127,166,126,0.16)");
      txt(ctx, "VIEW ↗", cx + 90, cy + 137, "#cde3d6", `700 11.5px ${MONO}`, "center");
      ctx.textAlign = "left";
    });
  } else if (monitorTab === "career") {
    txt(ctx, copy.careerHeading, 36, 90, "#ffb86b", `700 13px ${MONO}`);
    const rows = [copy.careerLine1, copy.careerLine2, copy.careerLine3];
    rows.forEach((line, i) => {
      const ry = 118 + i * 116;
      fillRRect(ctx, 36, ry, w - 72, 94, 16, "#111e19", i === 0 ? "rgba(255,184,107,0.35)" : "rgba(127,166,126,0.22)", 1.3);
      txt(ctx, `0${i + 1}`, 66, ry + 55, i === 0 ? "#ffb86b" : "#7fa67e", `700 22px ${MONO}`);
      txt(ctx, line, 122, ry + 55, "#eef6f1", `600 20px ${SANS}`);
    });
  } else {
    // Overview layout
    fillRRect(ctx, 24, 68, 412, 272, 16, "#101c18", "rgba(127,166,126,0.22)", 1.2);
    txt(ctx, copy.role, 44, 102, "#8ec18d", `700 12px ${MONO}`);
    txt(ctx, "Abyan Nandana", 44, 146, "#f4f9f6", `700 34px ${SANS}`);
    txt(ctx, "Zachary", 44, 184, "#cde3d6", `600 32px ${SANS}`);
    txt(ctx, copy.line1, 44, 218, "#9fb8ab", `500 14.5px ${SANS}`);
    txt(ctx, copy.line2, 44, 240, "#9fb8ab", `500 14px ${SANS}`);

    const stats = [
      ["PeDaS 2026", locale === "id" ? "Juara 1" : locale === "ja" ? "全国1位" : "#1 National", "#ffb86b"],
      ["PT Softem", "Spring Boot", "#7fa67e"],
      [locale === "id" ? "IPK 3,83" : "GPA 3.83", "Unsada", "#a3bda2"],
    ] as const;
    stats.forEach(([k, v, c], i) => {
      const sx = 44 + i * 126;
      fillRRect(ctx, sx, 262, 116, 58, 10, "#15251f", "rgba(255,255,255,0.08)");
      txt(ctx, k, sx + 12, 286, c, `700 13px ${MONO}`);
      txt(ctx, v, sx + 12, 306, "#dbeae1", `600 12px ${SANS}`);
    });

    fillRRect(ctx, 24, 356, 412, 220, 16, "#0d1713", "rgba(127,166,126,0.18)", 1.2);
    txt(ctx, copy.flowTitle, 44, 386, "#7fa67e", `700 12px ${MONO}`);
    const nodes = [
      ["computer-use", "MCP", "#7fa67e"],
      ["arisu-flow", "YAML", "#a3bda2"],
      ["watch-sync", "WIP", "#e8b468"],
    ] as const;
    ctx.strokeStyle = "rgba(127,166,126,0.4)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(96, 424);
    ctx.lineTo(356, 424);
    ctx.stroke();
    nodes.forEach(([name, st, col], i) => {
      const nx = 44 + i * 128;
      fillRRect(ctx, nx, 404, 118, 46, 9, "#152620", "rgba(127,166,126,0.22)");
      dot(ctx, nx + 14, 427, 4.5, col);
      txt(ctx, name, nx + 26, 423, "#eaf4ef", `600 11px ${MONO}`);
      txt(ctx, st, nx + 26, 439, col, `600 10px ${MONO}`);
    });

    txt(ctx, "$ arisu-mcp --status  ·  ready", 44, 480, "#ffb86b", `500 13px ${MONO}`);
    for (let i = 0; i < 18; i++) {
      const bh = Math.round(12 + (0.26 + 0.74 * Math.abs(Math.sin(tick * 0.65 + i * 0.64))) * 46);
      fillRRect(ctx, 44 + i * 20, 554 - bh, 12, bh, 4, i % 4 === 0 ? "#ffb86b" : "#7fa67e");
    }

    txt(ctx, copy.featured, 458, 92, "#8ec18d", `700 12.5px ${MONO}`);
    fillRRect(ctx, 456, 106, w - 480, 178, 16, "#111e19", "rgba(127,166,126,0.22)", 1.2);
    fillRRect(ctx, 476, 126, 146, 24, 12, "rgba(127,166,126,0.18)");
    txt(ctx, "FULL-STACK PWA · OCR", 488, 142, "#8ec18d", `700 10.5px ${MONO}`);
    txt(ctx, "CelenganKita", 476, 180, "#ffffff", `700 26px ${SANS}`);
    txt(ctx, copy.celenganSub1, 476, 208, "#aec4b8", `500 14.5px ${SANS}`);
    txt(ctx, copy.celenganSub2, 476, 230, "#9ab2a5", `500 13.5px ${SANS}`);
    ["Next.js", "TypeScript", "Supabase", "OCR"].forEach((tag, i) => {
      const tx = 476 + i * 96;
      fillRRect(ctx, tx, 246, 86, 24, 7, "rgba(255,255,255,0.06)");
      txt(ctx, tag, tx + 43, 262, "#cde0d5", `600 11.5px ${MONO}`, "center");
    });
    ctx.textAlign = "left";

    fillRRect(ctx, 456, 300, w - 480, 178, 16, "#111e19", "rgba(255,184,107,0.24)", 1.2);
    fillRRect(ctx, 476, 320, 152, 24, 12, "rgba(255,184,107,0.16)");
    txt(ctx, "MCP · AGENT TOOLING", 488, 336, "#ffb86b", `700 10.5px ${MONO}`);
    txt(ctx, "Arisu Automation", 476, 374, "#ffffff", `700 26px ${SANS}`);
    txt(ctx, copy.arisuSub1, 476, 402, "#aec4b8", `500 14.5px ${SANS}`);
    txt(ctx, copy.arisuSub2, 476, 424, "#9ab2a5", `500 13.5px ${SANS}`);
    ["Python", "MCP", "CDP", "YAML"].forEach((tag, i) => {
      const tx = 476 + i * 96;
      fillRRect(ctx, tx, 440, 86, 24, 7, "rgba(255,255,255,0.06)");
      txt(ctx, tag, tx + 43, 456, "#cde0d5", `600 11.5px ${MONO}`, "center");
    });
    ctx.textAlign = "left";
  }

  // Bottom prompt banner across all tabs
  fillRRect(ctx, monitorTab === "overview" ? 456 : 36, 496, monitorTab === "overview" ? w - 480 : w - 72, 78, 16, "#162921", "rgba(127,166,126,0.45)", 1.5);
  const bx = monitorTab === "overview" ? 480 : 62;
  txt(ctx, copy.ctaTitle, bx, 529, "#edf7f2", `700 15px ${MONO}`);
  txt(ctx, copy.ctaSub, bx, 554, "#9cc7a1", `500 13.5px ${SANS}`);
  dot(ctx, w - 58, 535, 7, tick % 4 < 2 ? "#ffb86b" : "#7fa67e");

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

  const fade = ctx.createLinearGradient(0, 384, 0, 442);
  fade.addColorStop(0, "rgba(14, 18, 30, 0)");
  fade.addColorStop(1, "rgba(14, 18, 30, 0.88)");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 384, w, 216);

  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const sec = now.getSeconds();
  const cx = w / 2;

  const timeY = 474;
  ctx.font = `700 84px ${SANS}`;
  ctx.fillStyle = "#f4f2f8";
  ctx.textAlign = "right";
  ctx.fillText(hh, cx - 18, timeY);
  ctx.textAlign = "left";
  ctx.fillText(mm, cx + 18, timeY);

  const colonAlpha = sec % 2 === 0 ? 0.96 : 0.48;
  ctx.fillStyle = `rgba(122, 152, 245, ${colonAlpha})`;
  dot(ctx, cx, timeY - 40, 5.5, `rgba(122, 152, 245, ${colonAlpha})`);
  dot(ctx, cx, timeY - 16, 5.5, `rgba(122, 152, 245, ${colonAlpha})`);

  const dayList = locale === "id" ? DAYS_ID : DAYS_EN;
  const monList = locale === "id" ? MONTHS_ID : MONTHS_EN;
  const dateStr = locale === "ja"
    ? `${now.getMonth() + 1}月${now.getDate()}日 · ${DAYS_EN[now.getDay()] ?? "Mon"}`
    : `${dayList[now.getDay()] ?? "Mon"} · ${String(now.getDate()).padStart(2, "0")} ${monList[now.getMonth()] ?? "Dec"}`;
  txt(ctx, dateStr, cx, 509, "#b8c3df", `600 22px ${SANS}`, "center");

  const pillY = 526;
  const pillH = 50;
  const pillW = 146;
  const gap = 12;
  const startX = Math.round((w - (pillW * 3 + gap * 2)) / 2);
  const pillFill = "rgba(24, 32, 54, 0.9)";
  const pillStroke = "rgba(145, 168, 224, 0.24)";

  const x0 = startX;
  fillRRect(ctx, x0, pillY, pillW, pillH, 16, pillFill, pillStroke, 1.5);
  dot(ctx, x0 + 28, pillY + 28, 6.5, "#67c3ff");
  dot(ctx, x0 + 21, pillY + 19, 3, "#67c3ff");
  dot(ctx, x0 + 28, pillY + 16, 3, "#67c3ff");
  dot(ctx, x0 + 35, pillY + 19, 3, "#67c3ff");
  txt(ctx, "1469", x0 + 48, pillY + 33, "#e9eefc", `700 22px ${SANS}`);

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
  isDark: boolean,
): void {
  const { ctx, canvas, texture } = s;
  const { width: w, height: h } = canvas;
  ctx.fillStyle = "#ebe6dc";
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
      fillRRect(ctx, 56, 118, 224, 24, 6, "#fef8e9");
      txt(ctx, `+${formatRupiah(balance)} bulan ini`, 58, 135, "#1f6142", `700 13.5px ${SANS}`);

      fillRRect(ctx, 36, 146, 260, 44, 8, "#fef6e2");
      txt(ctx, formatRupiah(balance), 40, 179, "#11100e", `800 32px ${SANS}`);

      fillRRect(ctx, 98, 241, 110, 22, 4, "#fbfbf8");
      txt(ctx, `+ ${formatRupiah(balance)}`, 100, 257, "#1e7a4e", `700 12.5px ${SANS}`);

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
      fillRRect(ctx, 38, 266, 290, 46, 8, "#211712");
      txt(ctx, formatRupiah(saved), 41, 302, "#fffdf9", `800 34px ${SANS}`);

      fillRRect(ctx, 38, 314, 270, 24, 6, "#211712");
      txt(ctx, `dari target total ${formatRupiah(CELENGAN_SAVINGS_TARGET)}`, 41, 331, "#a9988c", `500 14px ${SANS}`);

      fillRRect(ctx, 40, 360, 360, 12, 6, "#3b2c24");
      if (pct > 0) {
        fillRRect(ctx, 40, 360, Math.max(16, Math.round(360 * (pct / 100))), 12, 6, "#f49c54");
      }

      fillRRect(ctx, 38, 380, 150, 24, 6, "#211712");
      txt(ctx, `${pct}% terkumpul`, 41, 397, "#d9cfc6", `600 13.5px ${SANS}`);

      fillRRect(ctx, 50, 465, 148, 24, 6, "#2d211b");
      txt(ctx, formatRupiah(balance), 54, 483, "#fffdf8", `700 16px ${SANS}`);
    } else if (tab === "record") {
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

  if (tab !== "savings") {
    ctx.fillStyle = isDark ? "rgba(18, 17, 15, 0.30)" : "rgba(22, 24, 22, 0.10)";
    ctx.fillRect(0, 0, w, h);
  }

  texture.needsUpdate = true;
}

export function createDeskScreenTextures(
  initialDark: boolean,
  initialLocale: Locale = "en",
): DeskScreenTextures {
  const arisu = makeScreen(1024, 600);
  const celengan = makeScreen(440, 860);
  const amazfit = makeScreen(512, 600);

  const state: DeskScreenState = {
    watchMode: "awake",
    celenganTab: "dashboard",
    celenganBonus: 0,
    monitorTab: "overview",
    locale: initialLocale,
  };

  let prevWatchMode: WatchScreenMode = "awake";
  let watchBlend = 1;
  let displayBonus = 0;
  let celenganPulse = 0;

  let watchDirty = true;
  let celenganDirty = true;
  let arisuDirty = true;
  let lastDark = initialDark;
  let lastSecond = -1;
  let lastTick = -1;
  let disposed = false;

  const watchImages: Partial<Record<WatchScreenMode, HTMLImageElement>> = {};
  const celenganImages: Partial<Record<CelenganScreenTab, HTMLImageElement>> = {};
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

  drawArisuScreen(arisu, initialDark, 0, state.locale, state.monitorTab);
  drawCelenganScreen(celengan, celenganImages, state.celenganTab, displayBonus, celenganPulse, initialDark);
  drawAmazfitScreen(amazfit, watchImages, state.watchMode, prevWatchMode, watchBlend, new Date(), state.locale);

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
    if (next.monitorTab && next.monitorTab !== state.monitorTab) {
      state.monitorTab = next.monitorTab;
      arisuDirty = true;
    }
    if (next.locale && next.locale !== state.locale) {
      state.locale = next.locale;
      watchDirty = true;
      arisuDirty = true;
    }
  };

  const triggerCelenganPulse = (): void => {
    celenganPulse = 1;
    celenganDirty = true;
  };

  const update = (elapsed: number, dt: number, isDark: boolean): void => {
    const themeChanged = isDark !== lastDark;
    if (themeChanged) lastDark = isDark;

    const tick = Math.floor(elapsed * 4);
    if (themeChanged || arisuDirty || tick !== lastTick) {
      lastTick = tick;
      arisuDirty = false;
      drawArisuScreen(arisu, isDark, tick, state.locale, state.monitorTab);
    }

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
    if (celenganDirty || themeChanged) {
      celenganDirty = false;
      drawCelenganScreen(celengan, celenganImages, state.celenganTab, displayBonus, celenganPulse, isDark);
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
  };

  return {
    arisu: arisu.texture,
    celengan: celengan.texture,
    amazfit: amazfit.texture,
    setState,
    setAnisotropy: (maxAniso: number) => {
      const a = Math.max(1, Math.min(8, Math.floor(maxAniso || 4)));
      arisu.texture.anisotropy = a;
      celengan.texture.anisotropy = a;
      amazfit.texture.anisotropy = a;
      arisu.texture.needsUpdate = true;
      celengan.texture.needsUpdate = true;
      amazfit.texture.needsUpdate = true;
    },
    triggerCelenganPulse,
    update,
    dispose,
  };
}

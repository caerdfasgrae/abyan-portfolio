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

function makeScreen(width: number, height: number): ScreenCanvas {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Could not initialize 2D canvas context for desk screen texture");
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  texture.needsUpdate = true;
  return { canvas, ctx, texture };
}

function roundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawArisuScreen(s: ScreenCanvas, isDark: boolean, blinkOn: boolean): void {
  const { ctx, canvas, texture } = s;
  const { width: w, height: h } = canvas;
  ctx.fillStyle = isDark ? "#0d1614" : "#f4f7f5";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = isDark ? "#162420" : "#dde7e2";
  ctx.fillRect(0, 0, w, 34);
  ["#e57373", "#f0b96a", "#6fb58f"].forEach((color, idx) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(20 + idx * 18, 17, 5, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = isDark ? "#b8d0c5" : "#254037";
  ctx.font = "600 13px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillText("arisu-mcp  ·  local-first study", 84, 21);

  ctx.fillStyle = isDark ? "#13201c" : "#e7efeb";
  roundedRect(ctx, 16, 48, 148, h - 64, 10);
  ctx.fill();
  ctx.fillStyle = isDark ? "#87c9a7" : "#236b4a";
  ctx.font = "700 12px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillText("NODES", 28, 72);
  [["computer-use", "READY"], ["arisu-flow", "IDLE"], ["watch-sync", "WIP"]].forEach(([name, status], i) => {
    const y = 98 + i * 48;
    ctx.fillStyle = isDark ? "#1b2e28" : "#d8e5de";
    roundedRect(ctx, 26, y, 128, 36, 7);
    ctx.fill();
    ctx.fillStyle = isDark ? "#e2eee8" : "#182923";
    ctx.font = "600 11px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText(name ?? "", 34, y + 16);
    ctx.fillStyle = status === "WIP" ? "#e8b468" : "#67c294";
    ctx.font = "600 10px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText(status ?? "", 34, y + 30);
  });

  ctx.fillStyle = isDark ? "#0a120f" : "#ffffff";
  roundedRect(ctx, 178, 48, w - 194, h - 64, 10);
  ctx.fill();
  const lines = [
    "$ arisu flow status",
    "✓ MCP bridge: local socket ready",
    "✓ Tools: screen, input, shell",
    "✓ Guardrails: active",
    "",
    '$ echo "Tokyo ↔ Jakarta"',
    "  Calm software, warm matcha.",
  ];
  lines.forEach((line, idx) => {
    ctx.fillStyle =
      idx === 0 || idx === 5
        ? (isDark ? "#ffb96a" : "#b56a1c")
        : line.startsWith("✓")
          ? (isDark ? "#7fd3a6" : "#1d7a4f")
          : (isDark ? "#cfe0d7" : "#273b33");
    ctx.font = "500 13px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText(line, 194, 82 + idx * 28);
  });
  ctx.fillStyle = isDark ? "#ffb96a" : "#254037";
  ctx.fillText(blinkOn ? "> _" : ">", 194, 282);
  texture.needsUpdate = true;
}

function drawCelenganScreen(s: ScreenCanvas, isDark: boolean): void {
  const { ctx, canvas, texture } = s;
  const { width: w, height: h } = canvas;
  ctx.fillStyle = isDark ? "#101a16" : "#f7f5f0";
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = isDark ? "#7fd3a6" : "#1d6b47";
  ctx.font = "700 18px system-ui, -apple-system, sans-serif";
  ctx.fillText("CelenganKita", 22, 46);
  ctx.fillStyle = isDark ? "#93ada0" : "#5c7066";
  ctx.font = "500 12px system-ui, -apple-system, sans-serif";
  ctx.fillText("Shared monthly goals", 22, 66);

  // Balance card
  ctx.fillStyle = isDark ? "#1a2d25" : "#1e4b38";
  roundedRect(ctx, 20, 88, w - 40, 112, 16);
  ctx.fill();
  ctx.fillStyle = "#b9d7c8";
  ctx.font = "500 12px system-ui, -apple-system, sans-serif";
  ctx.fillText("SHARED BALANCE", 36, 118);
  ctx.fillStyle = "#f5f8f6";
  ctx.font = "700 28px system-ui, -apple-system, sans-serif";
  ctx.fillText("78% Saved", 36, 158);
  ctx.fillStyle = "#8de0b3";
  ctx.font = "500 12px system-ui, -apple-system, sans-serif";
  ctx.fillText("On track this month", 36, 182);

  // Progress bars
  const goals: Array<[string, number, string]> = [
    ["Kyoto Trip", 0.82, "#7fd3a6"],
    ["Home Fund", 0.64, "#f2b86d"],
    ["Emergency", 0.91, "#7cc0d8"],
  ];
  goals.forEach(([label, pct, color], i) => {
    const y = 236 + i * 74;
    ctx.fillStyle = isDark ? "#172620" : "#ebe8e0";
    roundedRect(ctx, 20, y, w - 40, 58, 12);
    ctx.fill();
    ctx.fillStyle = isDark ? "#dfece5" : "#1e2e27";
    ctx.font = "600 13px system-ui, -apple-system, sans-serif";
    ctx.fillText(label, 34, y + 24);
    ctx.fillStyle = isDark ? "#9cb5a9" : "#566b60";
    ctx.fillText(`${Math.round(pct * 100)}%`, w - 66, y + 24);
    ctx.fillStyle = isDark ? "#263d33" : "#d3dfd8";
    roundedRect(ctx, 34, y + 36, w - 68, 9, 4.5);
    ctx.fill();
    ctx.fillStyle = color;
    roundedRect(ctx, 34, y + 36, Math.max(12, (w - 68) * pct), 9, 4.5);
    ctx.fill();
  });
  texture.needsUpdate = true;
}

function drawAmazfitScreen(s: ScreenCanvas, isDark: boolean, now: Date): void {
  const { ctx, canvas, texture } = s;
  const { width: w, height: h } = canvas;
  ctx.fillStyle = isDark ? "#070b0a" : "#111b18";
  ctx.fillRect(0, 0, w, h);

  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const ss = String(now.getSeconds()).padStart(2, "0");

  ctx.strokeStyle = isDark ? "#2d4c3e" : "#4f856b";
  ctx.lineWidth = 4;
  roundedRect(ctx, 10, 10, w - 20, h - 20, 34);
  ctx.stroke();

  ctx.fillStyle = "#e8b468";
  ctx.font = "700 13px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.textAlign = "center";
  ctx.fillText("WIP · ZEPP OS", w / 2, 54);

  ctx.fillStyle = "#f2faf5";
  ctx.font = "700 54px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillText(`${hh}:${mm}`, w / 2, 146);

  ctx.fillStyle = "#7fd3a6";
  ctx.font = "600 28px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillText(`:${ss}`, w / 2, 190);

  ctx.fillStyle = "#95b2a4";
  ctx.font = "500 14px system-ui, -apple-system, sans-serif";
  ctx.fillText("Arisu Watch Concept", w / 2, 236);
  ctx.textAlign = "left";
  texture.needsUpdate = true;
}

function drawHandheldScreen(s: ScreenCanvas, isDark: boolean): void {
  const { ctx, canvas, texture } = s;
  const { width: w, height: h } = canvas;
  const grad = ctx.createLinearGradient(0, 0, w, h);
  if (isDark) {
    grad.addColorStop(0, "#102421");
    grad.addColorStop(1, "#1e3a33");
  } else {
    grad.addColorStop(0, "#245443");
    grad.addColorStop(1, "#3b755d");
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "rgba(255, 214, 153, 0.45)";
  ctx.lineWidth = 3;
  roundedRect(ctx, 14, 14, w - 28, h - 28, 12);
  ctx.stroke();

  ctx.fillStyle = "#ffd38f";
  ctx.font = "700 13px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillText("UNITY · AR SHOWCASE", 30, 56);

  ctx.fillStyle = "#f2faf5";
  ctx.font = "700 28px system-ui, -apple-system, sans-serif";
  ctx.fillText("Changhong AR", 30, 102);

  ctx.fillStyle = "#b8d9c8";
  ctx.font = "500 14px system-ui, -apple-system, sans-serif";
  ctx.fillText("Interactive 3D product preview", 30, 134);

  ctx.fillStyle = "#7fd3a6";
  ctx.font = "700 12px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillText("PRESS TO INSPECT", 30, 162);
  texture.needsUpdate = true;
}

export function createDeskScreenTextures(initialDark: boolean): DeskScreenTextures {
  const arisu = makeScreen(512, 320);
  const celengan = makeScreen(256, 512);
  const amazfit = makeScreen(256, 288);
  const handheld = makeScreen(384, 192);

  let lastDark = initialDark;
  let lastSecond = -1;
  let lastBlink = true;

  drawArisuScreen(arisu, initialDark, true);
  drawCelenganScreen(celengan, initialDark);
  drawAmazfitScreen(amazfit, initialDark, new Date());
  drawHandheldScreen(handheld, initialDark);

  const update = (elapsed: number, isDark: boolean): void => {
    const themeChanged = isDark !== lastDark;
    if (themeChanged) {
      lastDark = isDark;
      drawCelenganScreen(celengan, isDark);
      drawHandheldScreen(handheld, isDark);
    }

    const blinkOn = Math.floor(elapsed * 2) % 2 === 0;
    if (themeChanged || blinkOn !== lastBlink) {
      lastBlink = blinkOn;
      drawArisuScreen(arisu, isDark, blinkOn);
    }

    const now = new Date();
    const sec = now.getSeconds();
    if (themeChanged || sec !== lastSecond) {
      lastSecond = sec;
      drawAmazfitScreen(amazfit, isDark, now);
    }
  };

  const dispose = (): void => {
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
    update,
    dispose,
  };
}

import { CanvasTexture, SRGBColorSpace } from "three";
import { seededRand } from "./leaf-geometry";

/**
 * Generates procedural veined botanical tea-leaf albedo + bump CanvasTextures
 * with distinct chlorophyll palettes (mature emerald, spring ichibancha, olive-sage).
 */
export function createTeaLeafTextureSet(palette: {
  base: string;
  mid: string;
  tip: string;
  vein: string;
  seed: number;
}): { map: CanvasTexture; bumpMap: CanvasTexture } {
  const size = 256;
  const cCanvas = document.createElement("canvas");
  cCanvas.width = size;
  cCanvas.height = size;
  const cCtx = cCanvas.getContext("2d");

  const bCanvas = document.createElement("canvas");
  bCanvas.width = size;
  bCanvas.height = size;
  const bCtx = bCanvas.getContext("2d");

  if (cCtx && bCtx) {
    const grad = cCtx.createLinearGradient(0, size, 0, 0);
    grad.addColorStop(0, palette.base);
    grad.addColorStop(0.52, palette.mid);
    grad.addColorStop(1, palette.tip);
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, size, size);

    const edgeGrad = cCtx.createLinearGradient(0, 0, size, 0);
    edgeGrad.addColorStop(0, "rgba(10, 32, 16, 0.34)");
    edgeGrad.addColorStop(0.24, "rgba(10, 32, 16, 0)");
    edgeGrad.addColorStop(0.76, "rgba(10, 32, 16, 0)");
    edgeGrad.addColorStop(1, "rgba(10, 32, 16, 0.34)");
    cCtx.fillStyle = edgeGrad;
    cCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, size, size);

    for (let i = 0; i < 200; i++) {
      const rx = seededRand(i * 3.1 + palette.seed) * size;
      const ry = seededRand(i * 7.3 + palette.seed) * size;
      const r = 2.5 + seededRand(i * 11.7 + palette.seed) * 7.0;
      const bright = seededRand(i * 5.9 + palette.seed) > 0.5;
      cCtx.fillStyle = bright ? "rgba(210, 245, 180, 0.065)" : "rgba(10, 34, 18, 0.07)";
      cCtx.beginPath();
      cCtx.arc(rx, ry, r, 0, Math.PI * 2);
      cCtx.fill();

      bCtx.fillStyle = bright ? "rgba(215, 215, 215, 0.08)" : "rgba(55, 55, 55, 0.08)";
      bCtx.beginPath();
      bCtx.arc(rx, ry, r * 0.7, 0, Math.PI * 2);
      bCtx.fill();
    }

    cCtx.strokeStyle = palette.vein;
    cCtx.lineWidth = 3.8;
    cCtx.lineCap = "round";
    cCtx.beginPath();
    cCtx.moveTo(size * 0.5, size * 0.98);
    cCtx.lineTo(size * 0.5, size * 0.04);
    cCtx.stroke();

    bCtx.strokeStyle = "#e4e4e4";
    bCtx.lineWidth = 4.2;
    bCtx.beginPath();
    bCtx.moveTo(size * 0.5, size * 0.98);
    bCtx.lineTo(size * 0.5, size * 0.04);
    bCtx.stroke();

    for (let v = 1; v <= 8; v++) {
      const startY = size * (0.9 - v * 0.09);
      const reach = size * (0.37 - Math.abs(v - 4.5) * 0.035);
      const lift = size * 0.11;
      for (const dir of [-1, 1]) {
        const endX = size * 0.5 + dir * reach;
        const ctrlX = size * 0.5 + dir * reach * 0.58;
        const ctrlY = startY - lift * 0.34;
        const endY = startY - lift;

        cCtx.strokeStyle = palette.vein;
        cCtx.globalAlpha = 0.55;
        cCtx.lineWidth = Math.max(0.9, 1.8 - v * 0.11);
        cCtx.beginPath();
        cCtx.moveTo(size * 0.5, startY);
        cCtx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
        cCtx.stroke();
        cCtx.globalAlpha = 1;

        bCtx.strokeStyle = "rgba(220, 220, 220, 0.55)";
        bCtx.lineWidth = Math.max(1.0, 2.0 - v * 0.12);
        bCtx.beginPath();
        bCtx.moveTo(size * 0.5, startY);
        bCtx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
        bCtx.stroke();
      }
    }
  }

  const map = new CanvasTexture(cCanvas);
  map.colorSpace = SRGBColorSpace;
  map.needsUpdate = true;

  const bumpMap = new CanvasTexture(bCanvas);
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

export function createPetalTexture(): CanvasTexture {
  const size = 192;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const grad = ctx.createLinearGradient(0, size, 0, 0);
    grad.addColorStop(0, "#d97a92");
    grad.addColorStop(0.45, "#f0b9c7");
    grad.addColorStop(1, "#fdf5f6");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = "rgba(218, 122, 146, 0.28)";
    ctx.lineWidth = 1.2;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(size * 0.5, size);
      ctx.quadraticCurveTo(size * (0.5 + i * 0.08), size * 0.5, size * (0.5 + i * 0.13), 0);
      ctx.stroke();
    }
  }

  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

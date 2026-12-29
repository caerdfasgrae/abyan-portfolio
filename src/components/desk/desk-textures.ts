import { CanvasTexture, NoColorSpace, RepeatWrapping, SRGBColorSpace } from "three";

export interface DeskProceduralTextures {
  woodMap: CanvasTexture;
  woodBump: CanvasTexture;
  plasterMap: CanvasTexture;
  plasterBump: CanvasTexture;
  feltMap: CanvasTexture;
  bambooCulmMap: CanvasTexture;
  bambooCulmBump: CanvasTexture;
  bambooLeafMap: CanvasTexture;
  contactShadow: CanvasTexture;
  softGlow: CanvasTexture;
  selectionHalo: CanvasTexture;
  matchaFoam: CanvasTexture;
  plaquePlate: CanvasTexture;
  notebookPages: CanvasTexture;
  studioPoster: CanvasTexture;
  figurineFace: CanvasTexture;
  dispose: () => void;
}

const hash = (n: number): number => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};

function makeTex(
  w: number, h: number, srgb: boolean, repeat: boolean,
  paint: (ctx: CanvasRenderingContext2D) => void,
): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (ctx) paint(ctx);
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = srgb ? SRGBColorSpace : NoColorSpace;
  if (repeat) tex.wrapS = tex.wrapT = RepeatWrapping;
  tex.anisotropy = srgb ? 4 : 2;
  tex.needsUpdate = true;
  return tex;
}

function buildWoodPair(): { woodMap: CanvasTexture; woodBump: CanvasTexture } {
  const cColor = document.createElement("canvas"), cBump = document.createElement("canvas");
  cColor.width = cBump.width = cColor.height = cBump.height = 512;
  const ctx = cColor.getContext("2d"), bCtx = cBump.getContext("2d");
  if (ctx && bCtx) {
    const planks = ["#6b4933", "#5e3e2a", "#755038", "#64422d"];
    bCtx.fillStyle = "#888888"; bCtx.fillRect(0, 0, 512, 512);
    for (let p = 0; p < 4; p++) {
      const y0 = p * 128;
      ctx.fillStyle = planks[p] ?? "#684631"; ctx.fillRect(0, y0, 512, 128);
      const grad = ctx.createLinearGradient(0, y0, 0, y0 + 128);
      grad.addColorStop(0, "rgba(38,22,13,0.16)"); grad.addColorStop(0.5, "rgba(182,132,88,0.08)"); grad.addColorStop(1, "rgba(32,18,11,0.22)");
      ctx.fillStyle = grad; ctx.fillRect(0, y0, 512, 128);
      for (let i = 0; i < 46; i++) {
        const baseY = y0 + (i / 46) * 128, amp = 1.6 + hash(p * 71 + i) * 4.0;
        const freq = 0.012 + hash(p * 37 + i) * 0.016, phase = hash(p * 19 + i) * Math.PI * 2, dark = i % 3 === 0;
        ctx.strokeStyle = dark ? "rgba(44,26,16,0.28)" : "rgba(154,108,72,0.18)";
        ctx.lineWidth = dark ? 1.5 : 1.0;
        bCtx.strokeStyle = dark ? "rgba(58,58,58,0.34)" : "rgba(170,170,170,0.2)"; bCtx.lineWidth = 1.2;
        ctx.beginPath(); bCtx.beginPath();
        for (let x = 0; x <= 512; x += 16) {
          const wy = baseY + Math.sin(x * freq + phase) * amp;
          if (x === 0) { ctx.moveTo(x, wy); bCtx.moveTo(x, wy); } else { ctx.lineTo(x, wy); bCtx.lineTo(x, wy); }
        }
        ctx.stroke(); bCtx.stroke();
      }
      ctx.fillStyle = "rgba(28,16,9,0.45)"; ctx.fillRect(0, y0, 512, 1.5);
      bCtx.fillStyle = "#3a3a3a"; bCtx.fillRect(0, y0, 512, 2);
    }
    for (const [kx, ky, kr] of [[148, 192, 15], [374, 326, 12]] as const) {
      for (let r = kr; r > 2; r -= 3) {
        ctx.strokeStyle = r < 6 ? "rgba(32,18,10,0.6)" : "rgba(52,31,18,0.32)"; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(kx, ky, r * 1.9, r * 0.72, 0.08, 0, Math.PI * 2); ctx.stroke();
      }
      bCtx.fillStyle = "rgba(45,45,45,0.45)";
      bCtx.beginPath(); bCtx.ellipse(kx, ky, kr * 1.3, kr * 0.55, 0.08, 0, Math.PI * 2); bCtx.fill();
    }
    for (let i = 0; i < 400; i++) {
      const px = hash(i * 13 + 3) * 512, py = hash(i * 29 + 7) * 512, pw = 5 + hash(i * 41) * 16;
      ctx.fillStyle = "rgba(30,17,10,0.2)"; ctx.fillRect(px, py, pw, 1);
      bCtx.fillStyle = "rgba(55,55,55,0.38)"; bCtx.fillRect(px, py, pw, 1);
    }
  }
  const woodMap = new CanvasTexture(cColor);
  woodMap.colorSpace = SRGBColorSpace; woodMap.wrapS = woodMap.wrapT = RepeatWrapping; woodMap.anisotropy = 4;
  const woodBump = new CanvasTexture(cBump);
  woodBump.colorSpace = NoColorSpace; woodBump.wrapS = woodBump.wrapT = RepeatWrapping; woodBump.anisotropy = 4;
  return { woodMap, woodBump };
}

function buildPlasterPair(): { plasterMap: CanvasTexture; plasterBump: CanvasTexture } {
  const cCol = document.createElement("canvas"), cBump = document.createElement("canvas");
  cCol.width = cBump.width = cCol.height = cBump.height = 512;
  const ctx = cCol.getContext("2d"), bCtx = cBump.getContext("2d");
  if (ctx && bCtx) {
    ctx.fillStyle = "#ece6da"; ctx.fillRect(0, 0, 512, 512);
    bCtx.fillStyle = "#808080"; bCtx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 42; i++) {
      const x = hash(i * 17 + 1) * 512, y = hash(i * 31 + 5) * 512, r = 42 + hash(i * 43 + 9) * 95;
      const g = ctx.createRadialGradient(x, y, 4, x, y, r);
      g.addColorStop(0, i % 2 === 0 ? "rgba(214,200,178,0.24)" : "rgba(255,252,244,0.22)");
      g.addColorStop(1, "rgba(236,230,218,0)");
      ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);

      const bg = bCtx.createRadialGradient(x, y, 6, x, y, r);
      bg.addColorStop(0, i % 2 === 0 ? "rgba(102,102,102,0.34)" : "rgba(162,162,162,0.30)");
      bg.addColorStop(1, "rgba(128,128,128,0)");
      bCtx.fillStyle = bg; bCtx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    // Hand-troweled Shikkui plaster sweeping arcs
    ctx.strokeStyle = "rgba(170,158,140,0.14)"; ctx.lineWidth = 10;
    bCtx.strokeStyle = "rgba(168,168,168,0.26)"; bCtx.lineWidth = 9;
    for (let i = 0; i < 24; i++) {
      const cx = hash(i * 23) * 512, cy = hash(i * 59) * 512, rad = 38 + hash(i * 11) * 52;
      ctx.beginPath(); ctx.arc(cx, cy, rad, 0.2, 1.9); ctx.stroke();
      bCtx.beginPath(); bCtx.arc(cx, cy, rad, 0.2, 1.9); bCtx.stroke();
    }
    for (let i = 0; i < 1100; i++) {
      const px = hash(i * 7 + 2) * 512, py = hash(i * 19 + 4) * 512;
      ctx.fillStyle = i % 3 === 0 ? "rgba(126,114,96,0.12)" : "rgba(255,252,246,0.16)";
      ctx.fillRect(px, py, 1.6, 1.6);
      bCtx.fillStyle = i % 2 === 0 ? "rgba(96,96,96,0.28)" : "rgba(162,162,162,0.24)";
      bCtx.fillRect(px, py, 1.8, 1.8);
    }
  }
  const plasterMap = new CanvasTexture(cCol);
  plasterMap.colorSpace = SRGBColorSpace; plasterMap.wrapS = plasterMap.wrapT = RepeatWrapping; plasterMap.anisotropy = 4;
  const plasterBump = new CanvasTexture(cBump);
  plasterBump.colorSpace = NoColorSpace; plasterBump.wrapS = plasterBump.wrapT = RepeatWrapping; plasterBump.anisotropy = 2;
  return { plasterMap, plasterBump };
}

function buildBambooPair(): { bambooCulmMap: CanvasTexture; bambooCulmBump: CanvasTexture; bambooLeafMap: CanvasTexture } {
  const cCulm = document.createElement("canvas"), bCulm = document.createElement("canvas");
  cCulm.width = bCulm.width = 256; cCulm.height = bCulm.height = 512;
  const ctx = cCulm.getContext("2d"), bCtx = bCulm.getContext("2d");
  if (ctx && bCtx) {
    // Rich waxy bamboo culm gradient with 6 subtle internode shading bands + pale chalky node rings
    const bg = ctx.createLinearGradient(0, 0, 256, 0);
    bg.addColorStop(0, "#355537"); bg.addColorStop(0.38, "#4b7148");
    bg.addColorStop(0.72, "#3f6340"); bg.addColorStop(1, "#355537");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 256, 512);
    bCtx.fillStyle = "#808080"; bCtx.fillRect(0, 0, 256, 512);

    // Fine vertical fibrous striations
    for (let x = 0; x < 256; x += 2) {
      const s = hash(x * 13 + 7);
      ctx.fillStyle = s > 0.5 ? `rgba(156,194,132,${0.06 + s * 0.08})` : `rgba(22,42,24,${0.08 + s * 0.09})`;
      ctx.fillRect(x, 0, 1.5, 512);
      bCtx.fillStyle = s > 0.5 ? "rgba(154,154,154,0.32)" : "rgba(102,102,102,0.32)";
      bCtx.fillRect(x, 0, 1.5, 512);
    }

    // 8 natural internodes along 2.70m culm: subtle olive gradient + delicate hairline nodal rings (no stark white cut-line)
    const nodes = 8;
    const step = 512 / nodes;
    for (let i = 0; i < nodes; i++) {
      const ny = i * step;
      const internodeGrad = ctx.createLinearGradient(0, ny, 0, ny + step);
      internodeGrad.addColorStop(0.0, "rgba(176,194,150,0.16)");
      internodeGrad.addColorStop(0.10, "rgba(138,168,118,0.08)");
      internodeGrad.addColorStop(0.88, "rgba(22,42,24,0.16)");
      internodeGrad.addColorStop(1.0, "rgba(16,30,18,0.46)");
      ctx.fillStyle = internodeGrad; ctx.fillRect(0, ny, 256, step);
      ctx.fillStyle = "rgba(178,192,152,0.28)"; ctx.fillRect(0, ny + 1.5, 256, 2);
      ctx.fillStyle = "rgba(20,34,20,0.52)"; ctx.fillRect(0, ny, 256, 1.8);
      bCtx.fillStyle = "#c4c4c4"; bCtx.fillRect(0, ny + 1.5, 256, 3);
      bCtx.fillStyle = "#3e3e3e"; bCtx.fillRect(0, ny, 256, 2);
    }
    // Natural architectural shade darkening along lower half of culm behind windowsill
    const baseShade = ctx.createLinearGradient(0, 260, 0, 512);
    baseShade.addColorStop(0, "rgba(14,24,16,0)");
    baseShade.addColorStop(1, "rgba(14,24,16,0.42)");
    ctx.fillStyle = baseShade; ctx.fillRect(0, 260, 256, 252);
  }
  const bambooCulmMap = new CanvasTexture(cCulm);
  bambooCulmMap.colorSpace = SRGBColorSpace; bambooCulmMap.wrapS = bambooCulmMap.wrapT = RepeatWrapping; bambooCulmMap.anisotropy = 4;
  const bambooCulmBump = new CanvasTexture(bCulm);
  bambooCulmBump.colorSpace = NoColorSpace; bambooCulmBump.wrapS = bambooCulmBump.wrapT = RepeatWrapping; bambooCulmBump.anisotropy = 2;

  const bambooLeafMap = makeTex(256, 64, true, false, (lctx) => {
    const g = lctx.createLinearGradient(0, 0, 256, 0);
    g.addColorStop(0, "#2f5336"); g.addColorStop(0.42, "#467248");
    g.addColorStop(0.82, "#578652"); g.addColorStop(1, "#6c985e");
    lctx.fillStyle = g; lctx.fillRect(0, 0, 256, 64);
    // Parallel bamboo leaf venation + crisp pale central midrib
    lctx.strokeStyle = "rgba(170,210,148,0.22)"; lctx.lineWidth = 1;
    for (const dy of [-18, -11, -5, 5, 11, 18]) {
      lctx.beginPath(); lctx.moveTo(0, 32 + dy * 0.4); lctx.quadraticCurveTo(128, 32 + dy, 256, 32 + dy * 0.2); lctx.stroke();
    }
    lctx.strokeStyle = "rgba(206,232,178,0.55)"; lctx.lineWidth = 2;
    lctx.beginPath(); lctx.moveTo(0, 32); lctx.lineTo(256, 32); lctx.stroke();
  });

  return { bambooCulmMap, bambooCulmBump, bambooLeafMap };
}

export function createDeskProceduralTextures(): DeskProceduralTextures {
  const { woodMap, woodBump } = buildWoodPair();
  const { plasterMap, plasterBump } = buildPlasterPair();
  const { bambooCulmMap, bambooCulmBump, bambooLeafMap } = buildBambooPair();

  const feltMap = makeTex(512, 256, true, true, (ctx) => {
    ctx.fillStyle = "#263e35";
    ctx.fillRect(0, 0, 512, 256);
    for (let y = 0; y < 256; y += 3) {
      ctx.fillStyle = y % 6 === 0 ? "rgba(255,255,255,0.035)" : "rgba(10,18,15,0.09)";
      ctx.fillRect(0, y, 512, 1.5);
    }
    for (let x = 0; x < 512; x += 3) {
      ctx.fillStyle = x % 6 === 0 ? "rgba(148,196,174,0.04)" : "rgba(8,16,13,0.08)";
      ctx.fillRect(x, 0, 1.5, 256);
    }
    for (let i = 0; i < 1000; i++) {
      ctx.fillStyle = i % 2 === 0 ? "rgba(182,216,198,0.09)" : "rgba(14,24,20,0.18)";
      ctx.fillRect(hash(i * 13 + 1) * 512, hash(i * 29 + 3) * 256, 2.5, 1);
    }
    ctx.strokeStyle = "rgba(128,168,146,0.52)";
    ctx.lineWidth = 1.6;
    ctx.setLineDash([7, 5]);
    ctx.strokeRect(12, 12, 488, 232);
    ctx.setLineDash([]);
  });

  const contactShadow = makeTex(256, 256, false, false, (ctx) => {
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(8,12,10,0.9)");
    g.addColorStop(0.42, "rgba(8,12,10,0.52)");
    g.addColorStop(0.74, "rgba(8,12,10,0.16)");
    g.addColorStop(1, "rgba(8,12,10,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  });

  const softGlow = makeTex(128, 128, false, false, (ctx) => {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.34, "rgba(255,255,255,0.54)");
    g.addColorStop(0.7, "rgba(255,255,255,0.14)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  });

  const selectionHalo = makeTex(256, 256, true, false, (ctx) => {
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(127,166,126,0)");
    g.addColorStop(0.56, "rgba(127,166,126,0)");
    g.addColorStop(0.72, "rgba(148,198,146,0.22)");
    g.addColorStop(0.81, "rgba(162,214,160,0.82)");
    g.addColorStop(0.86, "rgba(148,198,146,0.34)");
    g.addColorStop(0.95, "rgba(127,166,126,0.06)");
    g.addColorStop(1, "rgba(127,166,126,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  });

  const matchaFoam = makeTex(256, 256, true, false, (ctx) => {
    const g = ctx.createRadialGradient(118, 118, 10, 128, 128, 128);
    g.addColorStop(0, "#a8cf82"); g.addColorStop(0.45, "#6ea04f");
    g.addColorStop(0.82, "#467534"); g.addColorStop(1, "#2b4d22");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = "rgba(214,238,186,0.42)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let a = 0; a < Math.PI * 6; a += 0.14) {
      const r = 8 + a * 5.2;
      const sx = 128 + Math.cos(a) * r, sy = 128 + Math.sin(a) * r;
      if (a === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
    for (let i = 0; i < 85; i++) {
      const ang = hash(i * 19) * Math.PI * 2, dist = 14 + hash(i * 37) * 96;
      const br = 1.6 + hash(i * 53) * 4.2;
      ctx.fillStyle = "rgba(220,242,196,0.36)";
      ctx.beginPath();
      ctx.arc(128 + Math.cos(ang) * dist, 128 + Math.sin(ang) * dist, br, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  const plaquePlate = makeTex(256, 320, true, false, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 256, 320);
    g.addColorStop(0, "#ebd089"); g.addColorStop(0.35, "#cfa252");
    g.addColorStop(0.68, "#f0d795"); g.addColorStop(1, "#b48236");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 320);
    for (let y = 0; y < 320; y += 2) {
      ctx.fillStyle = y % 4 === 0 ? "rgba(255,248,220,0.09)" : "rgba(86,56,16,0.06)";
      ctx.fillRect(0, y, 256, 1);
    }
    ctx.strokeStyle = "#362511";
    ctx.lineWidth = 3; ctx.strokeRect(14, 14, 228, 292);
    ctx.lineWidth = 1.2; ctx.strokeRect(22, 22, 212, 276);
    ctx.fillStyle = "#2b1c0b"; ctx.textAlign = "center";
    ctx.font = "700 13px Georgia, serif"; ctx.fillText("★  FIRST PLACE  ★", 128, 66);
    ctx.font = "800 28px Georgia, serif"; ctx.fillText("#1 NATIONAL", 128, 124);
    ctx.fillRect(62, 144, 132, 2);
    ctx.font = "700 24px ui-sans-serif, system-ui, sans-serif"; ctx.fillText("PeDaS 2026", 128, 188);
    ctx.font = "600 14px ui-sans-serif, system-ui, sans-serif"; ctx.fillText("APTIKOM × PANDI", 128, 224);
    ctx.fillStyle = "rgba(43,28,11,0.75)";
    ctx.font = "600 10px ui-monospace, monospace"; ctx.fillText("DATA & AI ENGINEERING", 128, 266);
  });

  const notebookPages = makeTex(512, 384, true, false, (ctx) => {
    ctx.fillStyle = "#f5efe2"; ctx.fillRect(0, 0, 512, 384);
    ctx.fillStyle = "rgba(95,112,98,0.22)";
    for (let x = 22; x < 236; x += 14) for (let y = 26; y < 358; y += 14) ctx.fillRect(x, y, 1.5, 1.5);
    ctx.strokeStyle = "#2f6c4e"; ctx.lineWidth = 2;
    const nodes: Array<[number, number, number, number, string]> = [
      [34, 52, 82, 34, "MCP Core"], [144, 52, 78, 34, "Arisu Lens"],
      [88, 132, 92, 34, "arisu-flow"], [38, 212, 80, 32, "Celengan"], [142, 212, 80, 32, "Bip Max"],
    ];
    for (const [nx, ny, nw, nh, label] of nodes) {
      ctx.fillStyle = "#e6efe8"; ctx.fillRect(nx, ny, nw, nh); ctx.strokeRect(nx, ny, nw, nh);
      ctx.fillStyle = "#1d352a"; ctx.font = "600 10px ui-monospace, monospace"; ctx.fillText(label, nx + 8, ny + 21);
    }
    ctx.beginPath();
    ctx.moveTo(116, 69); ctx.lineTo(144, 69); ctx.moveTo(132, 86); ctx.lineTo(132, 132);
    ctx.moveTo(112, 166); ctx.lineTo(78, 212); ctx.moveTo(156, 166); ctx.lineTo(182, 212);
    ctx.stroke();
    ctx.fillStyle = "#2b674b"; ctx.fillRect(284, 34, 192, 8);
    ctx.fillStyle = "#1d2a24"; ctx.font = "700 14px Georgia, serif"; ctx.fillText("ABYAN · NOTES", 284, 64);
    for (const [title, sy] of [["AI & MCP TOOLS", 98], ["WEB & 3D APPS", 184], ["JAVA & MOBILE", 270]] as const) {
      ctx.fillStyle = "#2f6c4e"; ctx.fillRect(284, sy - 9, 8, 8);
      ctx.font = "700 10px ui-monospace, monospace"; ctx.fillText(title, 298, sy - 1);
      ctx.fillStyle = "rgba(44,58,50,0.34)";
      ctx.fillRect(284, sy + 12, 182, 4); ctx.fillRect(284, sy + 24, 156, 4); ctx.fillRect(284, sy + 36, 168, 4);
    }
    const gutter = ctx.createLinearGradient(236, 0, 276, 0);
    gutter.addColorStop(0, "rgba(62,48,34,0)"); gutter.addColorStop(0.5, "rgba(56,42,28,0.22)"); gutter.addColorStop(1, "rgba(62,48,34,0)");
    ctx.fillStyle = gutter; ctx.fillRect(236, 0, 40, 384);
  });

  const studioPoster = makeTex(256, 340, true, false, (ctx) => {
    ctx.fillStyle = "#f2ebdc"; ctx.fillRect(0, 0, 256, 340);
    const sky = ctx.createLinearGradient(0, 18, 0, 240);
    sky.addColorStop(0, "#bfd1c8"); sky.addColorStop(0.58, "#e3dfd0"); sky.addColorStop(1, "#eccca8");
    ctx.fillStyle = sky; ctx.fillRect(18, 18, 220, 286);
    ctx.fillStyle = "#d96a4d"; ctx.beginPath(); ctx.arc(166, 108, 34, 0, Math.PI * 2); ctx.fill();
    for (const [color, baseY, amp] of [["#5e7f6b", 184, 24], ["#3b5c4a", 218, 20], ["#223a2e", 252, 16]] as const) {
      ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(18, 304);
      for (let x = 18; x <= 238; x += 10) ctx.lineTo(x, baseY + Math.sin(x * 0.028 + baseY) * amp);
      ctx.lineTo(238, 304); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = "#d65246";
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      ctx.beginPath(); ctx.arc(72 + Math.cos(a) * 11, 254 + Math.sin(a) * 11, 10, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "#f4cb66"; ctx.beginPath(); ctx.arc(72, 254, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#b83c32"; ctx.fillRect(204, 272, 20, 20);
    ctx.fillStyle = "#f2ebdc"; ctx.font = "700 12px serif"; ctx.fillText("茶", 208, 286);
  });

  const figurineFace = makeTex(256, 256, true, false, (ctx) => {
    ctx.fillStyle = "#f4dec9"; ctx.fillRect(0, 0, 256, 256);
    for (const cx of [82, 174]) {
      ctx.fillStyle = "#1f2a31"; ctx.beginPath(); ctx.ellipse(cx, 126, 20, 26, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#4c8067"; ctx.beginPath(); ctx.ellipse(cx, 134, 13, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.beginPath();
      ctx.arc(cx - 7, 117, 6.5, 0, Math.PI * 2); ctx.arc(cx + 6, 137, 3.2, 0, Math.PI * 2); ctx.fill();
    }
    for (const bx of [60, 196]) {
      const blush = ctx.createRadialGradient(bx, 158, 2, bx, 158, 22);
      blush.addColorStop(0, "rgba(232,126,118,0.42)"); blush.addColorStop(1, "rgba(232,126,118,0)");
      ctx.fillStyle = blush; ctx.fillRect(bx - 24, 136, 48, 44);
    }
    ctx.strokeStyle = "#4d352a"; ctx.lineWidth = 4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(128, 160, 14, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();
  });

  const all = [
    woodMap, woodBump, plasterMap, plasterBump, feltMap,
    bambooCulmMap, bambooCulmBump, bambooLeafMap,
    contactShadow, softGlow, selectionHalo, matchaFoam, plaquePlate, notebookPages, studioPoster, figurineFace,
  ];
  return {
    woodMap, woodBump, plasterMap, plasterBump, feltMap,
    bambooCulmMap, bambooCulmBump, bambooLeafMap,
    contactShadow, softGlow, selectionHalo, matchaFoam, plaquePlate, notebookPages, studioPoster, figurineFace,
    dispose: () => { for (const tex of all) tex.dispose(); },
  };
}

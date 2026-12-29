#!/usr/bin/env node
/**
 * Desk v7.0 Asset Optimization & Budget Gate Pipeline
 * Uses @gltf-transform + Meshopt (EXT_meshopt_compression) + WebP via sharp.
 * Usage: node scripts/optimize-desk-assets.mjs [--dir public/models/desk]
 */
import fs from "node:fs";
import path from "node:path";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { dedup, meshopt, prune, textureCompress, weld } from "@gltf-transform/functions";
import { MeshoptEncoder, MeshoptDecoder } from "meshoptimizer";
import sharp from "sharp";

const MAX_NEW_V6_TRIS = 42_000;
const MAX_TOTAL_TRIS = 80_000;
const MAX_TOTAL_BYTES = 4.0 * 1024 * 1024;

function countSceneTriangles(doc) {
  let tris = 0;
  for (const mesh of doc.getRoot().listMeshes()) {
    for (const prim of mesh.listPrimitives()) {
      const indices = prim.getIndices();
      if (indices) {
        tris += Math.floor(indices.getCount() / 3);
      } else {
        const pos = prim.getAttribute("POSITION");
        if (pos) tris += Math.floor(pos.getCount() / 3);
      }
    }
  }
  return tris;
}

async function main() {
  const dirArgIdx = process.argv.indexOf("--dir");
  const modelsDir = path.resolve(
    process.cwd(),
    dirArgIdx >= 0 && process.argv[dirArgIdx + 1] ? process.argv[dirArgIdx + 1] : "public/models/desk",
  );

  if (!fs.existsSync(modelsDir)) {
    console.error(`Models directory not found: ${modelsDir}`);
    process.exit(1);
  }

  await MeshoptEncoder.ready;
  await MeshoptDecoder.ready;

  const io = new NodeIO()
    .registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({
      "meshopt.decoder": MeshoptDecoder,
      "meshopt.encoder": MeshoptEncoder,
    });

  const glbFiles = fs
    .readdirSync(modelsDir)
    .filter((f) => f.toLowerCase().endsWith(".glb"))
    .sort();

  const report = [];
  let totalTris = 0;
  let totalBytes = 0;

  for (const file of glbFiles) {
    const filePath = path.join(modelsDir, file);
    const beforeBytes = fs.statSync(filePath).size;
    const doc = await io.read(filePath);

    await doc.transform(
      dedup(),
      prune({ keepAttributes: true, keepLeaves: true }),
      weld({ tolerance: 0.0001 }),
      textureCompress({
        encoder: sharp,
        targetFormat: "webp",
        resize: [1024, 1024],
        quality: 83,
      }),
      meshopt({ encoder: MeshoptEncoder, level: "medium" }),
    );

    await io.write(filePath, doc);
    const afterBytes = fs.statSync(filePath).size;
    const tris = countSceneTriangles(doc);
    totalTris += tris;
    totalBytes += afterBytes;

    const nodes = doc.getRoot().listNodes().map((n) => n.getName()).filter(Boolean);
    const hasUv1 = doc.getRoot().listMeshes().some((m) =>
      m.listPrimitives().some((p) => Boolean(p.getAttribute("TEXCOORD_1"))),
    );

    report.push({
      file,
      beforeKB: Number((beforeBytes / 1024).toFixed(1)),
      afterKB: Number((afterBytes / 1024).toFixed(1)),
      tris,
      hasUv1,
      keyNodes: nodes.filter((n) => n.startsWith("DESK_") || n.startsWith("SCREEN_") || n.startsWith("SHELL_")),
    });
  }

  // Also include baked AO, lightmaps & HDRIs in total transfer budget
  const texturesDir = path.resolve(process.cwd(), "public/textures/desk");
  let auxBytes = 0;
  if (fs.existsSync(texturesDir)) {
    for (const f of fs.readdirSync(texturesDir)) {
      if (f.startsWith("lightmap-") || f.startsWith("ao-") || f.startsWith("env-")) {
        auxBytes += fs.statSync(path.join(texturesDir, f)).size;
      }
    }
  }
  const combinedBytes = totalBytes + auxBytes;

  const newV6Tris = report
    .filter((r) => r.file === "studio-craft-shell.glb" || r.file === "desk-hero-props-v6.glb")
    .reduce((sum, r) => sum + r.tris, 0);

  console.log("=== DESK v7.0 ASSET OPTIMIZATION REPORT ===");
  console.table(report);
  console.log(
    `Totals: ${totalTris.toLocaleString()} tris (v7 shell+props: ${newV6Tris.toLocaleString()} <= ${MAX_NEW_V6_TRIS.toLocaleString()}, total <= ${MAX_TOTAL_TRIS.toLocaleString()}) | ` +
    `GLBs ${(totalBytes / 1024).toFixed(1)} KB + AO/Lightmaps/HDRIs ${(auxBytes / 1024).toFixed(1)} KB = ` +
    `${(combinedBytes / (1024 * 1024)).toFixed(2)} MB (budget <= ${(MAX_TOTAL_BYTES / (1024 * 1024)).toFixed(1)} MB)`,
  );

  const shellReport = report.find((r) => r.file === "studio-craft-shell.glb");
  if (shellReport && !shellReport.hasUv1) {
    console.error("CONTRACT VIOLATION: studio-craft-shell.glb is missing TEXCOORD_1 (UV1 lightmap/AO channel)!");
    process.exit(1);
  }
  if (newV6Tris > MAX_NEW_V6_TRIS) {
    console.error(`BUDGET EXCEEDED: v7 shell+props triangles ${newV6Tris} > ${MAX_NEW_V6_TRIS}`);
    process.exit(1);
  }
  if (totalTris > MAX_TOTAL_TRIS) {
    console.error(`BUDGET EXCEEDED: total triangles ${totalTris} > ${MAX_TOTAL_TRIS}`);
    process.exit(1);
  }
  if (combinedBytes > MAX_TOTAL_BYTES) {
    console.error(`BUDGET EXCEEDED: combined payload ${combinedBytes} > ${MAX_TOTAL_BYTES}`);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

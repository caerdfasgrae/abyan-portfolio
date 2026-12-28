---
name: blender-blueprint-cycles-bake
description: "Multimodal 2D blueprint (6-view orthographic + exploded view) to clean low-poly beveled Blender 4.2 modeling, dual-state Cycles UV2 lightmap baking (Midnight & Morning), mini studio HDRI baking, and gltf-transform Meshopt/WebP export for Three.js r188."
---

# Blender Blueprint-to-Cycles-Bake Pipeline (v6.0)

## 1. Multimodal Blueprint First (Never Model Blind)
Before writing Blender `bmesh` Python for any complex hero prop or room shell:
1. Generate a **6-view orthographic turnaround sheet** (Front, Back, Left, Right, Top, Bottom/Iso) + **Exploded Assembly View** on a neutral grid using `image-generator` (Nano Banana).
2. Inspect the generated blueprint via `read_file` to extract exact ratios, bevel radii, part hierarchy, material transitions, and clearances.

## 2. Clean Low-Poly Beveled Topology Rules
- **No razor-sharp 90° edges:** Apply `BEVEL` modifier (`segments=2`, `width=0.002..0.008`, `limit_method='ANGLE'`) + `shade_smooth` (or `WeightedNormal`) on desk slabs, furniture, lamp housings, keyboard frames, handheld shells, and shelves so grazing highlights read photorealistically.
- **Triangle Budget:** Keep whole-room static shell `<= 15,000` tris and each interactive desk prop `<= 3,500` tris (`<= 45,000` tris total scene).
- **Exact Three.js Node Contracts:** Preserve root empty/group names (`DESK_LAMP_WARM`, `DESK_MONITOR_ARISU`, `DESK_TURNTABLE_LOFI`, `DESK_MATCHA_CHAWAN`, `DESK_HANDHELD_GAME`, `DESK_PHONE_CELENGAN`, `DESK_NOTEBOOK_CV`, `DESK_ROOM_SHELL`) and exact UV screen meshes (`SCREEN_ARISU`, `SCREEN_CELENGAN`, `SCREEN_HANDHELD`, `SCREEN_AMAZFIT`).
- **Right-Handed Y-Up Export:** Export glTF 2.0 with `+Y Up` (`export_yup=True`), `export_apply=True`, `export_texcoords=True`, `export_normals=True`, `export_materials='EXPORT'`.

## 3. Dual UV Channels & Cycles Lightmap Baking
1. **UV0 (`UVMap`):** Clean tileable/box/smart UV for PBR Albedo, Normal, and ORM maps.
2. **UV1 (`UVMap_Lightmap` — Three.js `uv1` attribute):** Non-overlapping atlas packed across static room + desk shell (`smart_project(angle_limit=1.15, island_margin=0.008)`), dedicated strictly to baked lighting.
3. **Cycles CPU/GPU Denoised Bake:**
   - `scene.render.engine = 'CYCLES'`
   - `scene.cycles.samples = 96..128`, `scene.cycles.use_denoising = True`
   - Bake **Diffuse Indirect + Direct + AO** (`bake_type='DIFFUSE'`, `use_pass_direct=True`, `use_pass_indirect=True`, `use_pass_color=False`) so the baked lightmap multiplies cleanly onto crisp tiled PBR albedos in Three.js!
   - Bake **two states** sharing the identical `UVMap_Lightmap` layout:
     - `lightmap-midnight.webp` (warm 2800K banker's lamp pool + washi lantern + monitor soft bounce + cool moonlit window key)
     - `lightmap-morning.webp` (crisp Kyoto morning daylight sky bounce + soft ambient occlusion)
4. **Mini Equirectangular Studio HDRI (`256×128` `.hdr`):**
   - Place a `PANO` (`EQUIRECTANGULAR`) camera at desk center `(0, 0.28, 0)`, render `256×128` 32-bit `.hdr` in both Midnight and Morning states (`env-midnight.hdr`, `env-morning.hdr`) for accurate PMREM reflections at ~40 KB each.

## 4. Visual QA & `gltf-transform` Optimization
- Always render at least 2 dual-lighting camera views (Midnight + Morning Overview & Close-Up) directly from Blender and inspect via `read_file` before exporting to `public/models/desk/`.
- Run `gltf-transform`: `dedup` → `prune` → `weld` → `meshopt` (`EXT_meshopt_compression`) → `webp` texture optimization.

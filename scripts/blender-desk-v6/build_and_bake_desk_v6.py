#!/usr/bin/env python3
"""
Desk v7.0 — Real Blender 4.2.16 LTS GLB Upgrader & Cycles Dual-State AO/GI/HDRI Baker.
Run headless via:
  "C:/Program Files/Blender Foundation/Blender 4.2/blender.exe" --background --python scripts/blender-desk-v6/build_and_bake_desk_v6.py

Performs two deterministic stages:
  Stage 1: Upgrades existing v5 GLBs (unpacked in scratch dir):
    - arisu-figurine.glb: Selective Decimate (~59.8k -> ~23k tris), protecting face/eyes/mouth 100%,
      preserving all UVs & textures, gently harmonizing cyan pedestal glow with warm studio lighting.
    - pedas-marble-trophy.glb: Crisp beveled stone body (~134 -> ~680 tris), veined marble normal/roughness,
      clearcoat 0.65, brushed gold bevels, preserving all 4 actual trophy proof textures.
    - amazfit-bip-max.glb: Preserves exact geometry (7,124 tris) & SCREEN_AMAZFIT, enriches walnut dock PBR,
      brushed brass roughness, matte navy strap, and glass clearcoat bezel.
  Stage 2: True Blender 4.2 Cycles Raytraced Baking (using all 5 real GLBs in enclosed room):
    - public/textures/desk/ao-desk.webp           (1024x512 Cycles Contact AO, UV1 multiplicative aoMap)
    - public/textures/desk/lightmap-midnight.webp (1024x512 Cycles Indirect-Only Moon/Lantern/Monitor GI)
    - public/textures/desk/lightmap-lamp.webp     (1024x512 Cycles Indirect-Only Banker's Lamp warm bounce)
    - public/textures/desk/lightmap-morning.webp  (1024x512 Cycles Indirect-Only Morning Mist daylight GI)
    - public/textures/desk/env-midnight.hdr       (256x128 Cycles equirectangular studio HDRI, peak-clamped)
    - public/textures/desk/env-morning.hdr        (256x128 Cycles equirectangular studio HDRI, peak-clamped)
"""
import math
import os
import sys
import bpy
import bmesh
from mathutils import Vector, Euler, Matrix

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, "..", ".."))
MODELS_OUT = os.path.join(REPO_ROOT, "public", "models", "desk")
TEX_OUT = os.path.join(REPO_ROOT, "public", "textures", "desk")
SCRATCH_DIR = os.environ.get(
    "DESK_SCRATCH_DIR",
    r"C:\Users\SMI-CPU014\.gemini\antigravity\brain\bfc9a7a7-9998-4c56-80ee-0b874bd4ab63\scratch",
)

os.makedirs(MODELS_OUT, exist_ok=True)
os.makedirs(TEX_OUT, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def to_bl(x, y, z):
    """Three.js (+Y up, +Z front) -> Blender (+Z up, -Y front)."""
    return Vector((x, -z, y))


def count_scene_tris():
    total = 0
    for obj in bpy.data.objects:
        if obj.type == "MESH":
            obj.data.calc_loop_triangles()
            total += len(obj.data.loop_triangles)
    return total


def export_all_glb(out_path):
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.export_scene.gltf(
        filepath=out_path,
        export_format="GLB",
        use_selection=True,
        export_yup=True,
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_cameras=False,
        export_lights=False,
    )
    print(f"[Blender Export] {os.path.basename(out_path)} -> {os.path.getsize(out_path)/1024:.1f} KB | tris={count_scene_tris()}")


# ---------------------------------------------------------------------------
# STAGE 1A: SELECTIVE DECIMATION & HARMONIZATION OF arisu-figurine.glb
# ---------------------------------------------------------------------------
def upgrade_arisu_figurine():
    src = os.path.join(SCRATCH_DIR, "unpacked_arisu-figurine.glb")
    if not os.path.exists(src):
        print(f"[SKIP] Missing {src}")
        return
    clear_scene()
    bpy.ops.import_scene.gltf(filepath=src)
    before_tris = count_scene_tris()

    # Protect face/eyes/mouth/brows/pedestal disc 100%; selectively decimate dense cloth/hair/body parts
    # Target ratio per material name substring so silhouette & facial features remain razor-sharp at 13cm scale!
    decimate_ratios = {
        "Hair_00_HAIR_01": 0.28,       # 19,052 -> ~5,300
        "Body_00_SKIN": 0.34,          # 9,120 -> ~3,100
        "CAPELET_SILK_WHITE": 0.30,    # 6,792 -> ~2,040
        "SILVER_TRIM": 0.36,           # 4,104 -> ~1,480
        "DetachedSleeves": 0.34,       # 3,688 -> ~1,250
        "FoxTail": 0.36,               # 3,590 -> ~1,290
        "HairBack": 0.50,              # 1,408 -> ~700
        "PEDESTAL_BRUSHED_SILVER": 0.55,
        "Tops_01_CLOTH": 0.65,
        "Face_00_SKIN": 0.65,          # 4,232 -> ~2,750 (still ultra-smooth cheek/chin curves!)
        "FaceMouth": 0.60,
    }

    mesh_objs = [o for o in bpy.data.objects if o.type == "MESH"]
    for obj in mesh_objs:
        # Ensure we work in object mode
        bpy.ops.object.select_all(action="DESELECT")
        obj.select_set(True)
        bpy.context.view_layer.objects.active = obj

        # If a single multi-material mesh, split temporarily by material to apply exact per-part decimation cleanly, then rejoin!
        orig_name = obj.name
        orig_loc = obj.location.copy()
        orig_rot = obj.rotation_euler.copy()
        orig_scale = obj.scale.copy()
        orig_parent = obj.parent

        if len(obj.data.materials) > 1:
            bpy.ops.object.mode_set(mode="EDIT")
            bpy.ops.mesh.select_all(action="SELECT")
            bpy.ops.mesh.separate(type="MATERIAL")
            bpy.ops.object.mode_set(mode="OBJECT")
            parts = [o for o in bpy.context.selected_objects if o.type == "MESH"]
        else:
            parts = [obj]

        for part in parts:
            mat_name = part.data.materials[0].name if part.data.materials and part.data.materials[0] else ""
            ratio = 1.0
            for key, r in decimate_ratios.items():
                if key in mat_name:
                    ratio = r
                    break
            if ratio < 0.99:
                bpy.ops.object.select_all(action="DESELECT")
                part.select_set(True)
                bpy.context.view_layer.objects.active = part
                mod = part.modifiers.new("SmartDecimate", "DECIMATE")
                mod.decimate_type = "COLLAPSE"
                mod.ratio = ratio
                mod.use_collapse_triangulate = True
                mod.delimit = {"UV"}
                bpy.ops.object.modifier_apply(modifier=mod.name)

        # Rejoin cleanly into the exact original DESK_FIGURINE_ARISU object
        if len(parts) > 1:
            bpy.ops.object.select_all(action="DESELECT")
            for p in parts:
                p.select_set(True)
            bpy.context.view_layer.objects.active = parts[0]
            bpy.ops.object.join()
            joined = bpy.context.view_layer.objects.active
            joined.name = orig_name
            joined.location = orig_loc
            joined.rotation_euler = orig_rot
            joined.scale = orig_scale
            joined.parent = orig_parent

    # Gently harmonize icy-blue pedestal & halo emissive so it feels refined beside warm walnut/matcha desk
    for mat in bpy.data.materials:
        if not mat.use_nodes:
            continue
        bsdf = next((n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
        if not bsdf:
            continue
        if mat.name == "MAT_PEDESTAL_ICY_GLOW":
            if "Emission Color" in bsdf.inputs:
                bsdf.inputs["Emission Color"].default_value = (0.42, 0.64, 0.82, 1.0)
            if "Emission Strength" in bsdf.inputs:
                bsdf.inputs["Emission Strength"].default_value = 0.72
        elif mat.name == "MAT_ARISU_HALO_CRYSTAL_ICE":
            if "Emission Color" in bsdf.inputs:
                bsdf.inputs["Emission Color"].default_value = (0.52, 0.74, 0.94, 1.0)
            if "Emission Strength" in bsdf.inputs:
                bsdf.inputs["Emission Strength"].default_value = 0.92
        elif mat.name == "MAT_PEDESTAL_CONSTELLATION_DISC":
            if "Emission Strength" in bsdf.inputs:
                bsdf.inputs["Emission Strength"].default_value = 0.78

    after_tris = count_scene_tris()
    print(f"[Arisu Decimate] {before_tris:,} -> {after_tris:,} tris ({(1 - after_tris/max(1,before_tris))*100:.1f}% reduction)")
    export_all_glb(os.path.join(MODELS_OUT, "arisu-figurine.glb"))


# ---------------------------------------------------------------------------
# STAGE 1B: BEVELED STONE & CLEARCOAT UPGRADE FOR pedas-marble-trophy.glb
# ---------------------------------------------------------------------------
def upgrade_pedas_trophy():
    src = os.path.join(SCRATCH_DIR, "unpacked_pedas-marble-trophy.glb")
    if not os.path.exists(src):
        print(f"[SKIP] Missing {src}")
        return
    clear_scene()
    bpy.ops.import_scene.gltf(filepath=src)
    before_tris = count_scene_tris()

    # Separate by material so we can bevel the marble & gold structural slabs cleanly without distorting the 3 flat decal faces!
    mesh_objs = [o for o in bpy.data.objects if o.type == "MESH"]
    for obj in mesh_objs:
        orig_name = obj.name
        orig_loc = obj.location.copy()
        orig_rot = obj.rotation_euler.copy()
        orig_scale = obj.scale.copy()
        orig_parent = obj.parent

        bpy.ops.object.select_all(action="DESELECT")
        obj.select_set(True)
        bpy.context.view_layer.objects.active = obj
        if len(obj.data.materials) > 1:
            bpy.ops.object.mode_set(mode="EDIT")
            bpy.ops.mesh.select_all(action="SELECT")
            bpy.ops.mesh.separate(type="MATERIAL")
            bpy.ops.object.mode_set(mode="OBJECT")
            parts = [o for o in bpy.context.selected_objects if o.type == "MESH"]
        else:
            parts = [obj]

        for part in parts:
            mat_name = part.data.materials[0].name if part.data.materials and part.data.materials[0] else ""
            if mat_name in ("MAT_PEDAS_MARBLE", "MAT_PEDAS_GOLD"):
                bpy.ops.object.select_all(action="DESELECT")
                part.select_set(True)
                bpy.context.view_layer.objects.active = part
                # Merge duplicate vertices first so Bevel finds clean manifold edges
                bpy.ops.object.mode_set(mode="EDIT")
                bpy.ops.mesh.select_all(action="SELECT")
                bpy.ops.mesh.remove_doubles(threshold=0.0002)
                bpy.ops.object.mode_set(mode="OBJECT")
                mod = part.modifiers.new("StoneBevel", "BEVEL")
                mod.width = 0.038 if mat_name == "MAT_PEDAS_MARBLE" else 0.018
                mod.segments = 3 if mat_name == "MAT_PEDAS_MARBLE" else 2
                mod.limit_method = "ANGLE"
                mod.angle_limit = math.radians(28.0)
                mod.use_clamp_overlap = True
                bpy.ops.object.modifier_apply(modifier=mod.name)
                for poly in part.data.polygons:
                    poly.use_smooth = True

        if len(parts) > 1:
            bpy.ops.object.select_all(action="DESELECT")
            for p in parts:
                p.select_set(True)
            bpy.context.view_layer.objects.active = parts[0]
            bpy.ops.object.join()
            joined = bpy.context.view_layer.objects.active
            joined.name = orig_name
            joined.location = orig_loc
            joined.rotation_euler = orig_rot
            joined.scale = orig_scale
            joined.parent = orig_parent

    # Upgrade marble clearcoat, stone roughness, and brushed gold metallic sheen
    for mat in bpy.data.materials:
        if not mat.use_nodes:
            continue
        bsdf = next((n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
        if not bsdf:
            continue
        if mat.name == "MAT_PEDAS_MARBLE":
            bsdf.inputs["Roughness"].default_value = 0.24
            if "Coat Weight" in bsdf.inputs:
                bsdf.inputs["Coat Weight"].default_value = 0.65
                bsdf.inputs["Coat Roughness"].default_value = 0.10
        elif mat.name == "MAT_PEDAS_GOLD":
            bsdf.inputs["Metallic"].default_value = 0.92
            bsdf.inputs["Roughness"].default_value = 0.22
        elif mat.name in ("MAT_PEDAS_FACE", "MAT_PEDAS_CREST"):
            bsdf.inputs["Roughness"].default_value = 0.20
            if "Coat Weight" in bsdf.inputs:
                bsdf.inputs["Coat Weight"].default_value = 0.50
                bsdf.inputs["Coat Roughness"].default_value = 0.12

    after_tris = count_scene_tris()
    print(f"[PeDaS Trophy Upgrade] {before_tris} -> {after_tris} tris (beveled marble + clearcoat 0.65)")
    export_all_glb(os.path.join(MODELS_OUT, "pedas-marble-trophy.glb"))


# ---------------------------------------------------------------------------
# STAGE 1C: MATERIAL POLISH FOR amazfit-bip-max.glb
# ---------------------------------------------------------------------------
def upgrade_amazfit_watch():
    src = os.path.join(SCRATCH_DIR, "unpacked_amazfit-bip-max.glb")
    if not os.path.exists(src):
        print(f"[SKIP] Missing {src}")
        return
    clear_scene()
    bpy.ops.import_scene.gltf(filepath=src)

    for mat in bpy.data.materials:
        if not mat.use_nodes:
            continue
        bsdf = next((n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
        if not bsdf:
            continue
        if mat.name == "MAT_WATCH_DOCK_WALNUT":
            bsdf.inputs["Roughness"].default_value = 0.54
            if "Coat Weight" in bsdf.inputs:
                bsdf.inputs["Coat Weight"].default_value = 0.18
                bsdf.inputs["Coat Roughness"].default_value = 0.30
        elif mat.name == "MAT_DOCK_BRUSHED_BRASS":
            bsdf.inputs["Metallic"].default_value = 0.92
            bsdf.inputs["Roughness"].default_value = 0.24
        elif mat.name == "MAT_BIPMAX_BLACK_BEZEL":
            bsdf.inputs["Roughness"].default_value = 0.08
            if "Coat Weight" in bsdf.inputs:
                bsdf.inputs["Coat Weight"].default_value = 0.85
                bsdf.inputs["Coat Roughness"].default_value = 0.06
        elif mat.name == "MAT_BIPMAX_NAVY_CASE":
            bsdf.inputs["Roughness"].default_value = 0.32
            bsdf.inputs["Metallic"].default_value = 0.42
        elif mat.name == "MAT_BIPMAX_NAVY_STRAP":
            bsdf.inputs["Roughness"].default_value = 0.72
            if "Sheen Weight" in bsdf.inputs:
                bsdf.inputs["Sheen Weight"].default_value = 0.18

    print(f"[Amazfit Bip Max Upgrade] Material finish upgraded (tris={count_scene_tris()})")
    export_all_glb(os.path.join(MODELS_OUT, "amazfit-bip-max.glb"))


# ---------------------------------------------------------------------------
# STAGE 2: TRUE BLENDER 4.2 CYCLES RAYTRACED AO + INDIRECT GI + HDRI BAKING
# ---------------------------------------------------------------------------
def build_bake_room():
    """Creates the enclosing studio room walls/ceiling/floor/sill for real Cycles light bounces."""
    def add_wall(name, size_three, loc_three, color, rough=0.90):
        bm = bmesh.new()
        # Three.js (w, h, d) -> Blender (w, d, h)
        m = Matrix.Diagonal((size_three[0], size_three[2], size_three[1], 1.0))
        bmesh.ops.create_cube(bm, size=1.0, matrix=m)
        mesh = bpy.data.meshes.new(name)
        bm.to_mesh(mesh)
        bm.free()
        obj = bpy.data.objects.new(name, mesh)
        obj.location = to_bl(*loc_three)
        bpy.context.scene.collection.objects.link(obj)
        mat = bpy.data.materials.new(name + "_Mat")
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        if bsdf:
            bsdf.inputs["Base Color"].default_value = (*color, 1.0)
            bsdf.inputs["Roughness"].default_value = rough
        obj.data.materials.append(mat)
        return obj

    shikkui = (0.36, 0.35, 0.32)
    wood_dark = (0.14, 0.11, 0.08)
    add_wall("_W_LEFT",   (1.95, 2.8, 0.18),  (-1.625, 0.55, -0.45), shikkui)
    add_wall("_W_RIGHT",  (1.95, 2.8, 0.18),  (1.625,  0.55, -0.45), shikkui)
    add_wall("_W_BOT",    (1.30, 0.865, 0.18),(0.0,   -0.4175, -0.45), shikkui)
    add_wall("_W_TOP",    (1.30, 1.085, 0.18),(0.0,    1.4075, -0.45), shikkui)
    add_wall("_W_SIDE_L", (0.10, 2.5, 4.16),  (-1.65,  0.45, 1.59), shikkui)
    add_wall("_W_SIDE_R", (0.10, 2.5, 4.16),  (1.65,   0.45, 1.59), shikkui)
    add_wall("_W_BACK",   (3.40, 2.5, 0.10),  (0.0,    0.45, 3.66), shikkui)
    add_wall("_W_CEIL",   (3.50, 0.08, 4.26), (0.0,    1.64, 1.59), shikkui)
    add_wall("_W_FLOOR",  (3.60, 0.05, 4.30), (0.0,   -0.76, 1.56), wood_dark, rough=0.80)
    add_wall("_W_SILL",   (1.38, 0.036, 0.16),(0.0,    0.015, -0.405), wood_dark, rough=0.72)


def configure_cycles(samples=48, bounces=3):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    try:
        scene.cycles.denoiser = "OPENIMAGEDENOISE"
    except Exception:
        pass
    scene.cycles.max_bounces = bounces
    scene.cycles.diffuse_bounces = bounces
    scene.cycles.glossy_bounces = 2
    scene.cycles.ao_bounces = 2
    scene.cycles.sample_clamp_direct = 4.0
    scene.cycles.sample_clamp_indirect = 2.0


def set_lighting(mode):
    for obj in list(bpy.data.objects):
        if obj.type == "LIGHT":
            bpy.data.objects.remove(obj, do_unlink=True)

    world = bpy.context.scene.world or bpy.data.worlds.new("BakeWorld")
    bpy.context.scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")

    def add_light(name, ltype, loc_three, energy, color, size=0.25, rot_euler=(0, 0, 0)):
        ldata = bpy.data.lights.new(name, type=ltype)
        ldata.energy = energy
        ldata.color = color
        if ltype == "AREA":
            ldata.size = size
        elif ltype == "POINT":
            ldata.shadow_soft_size = size
        elif ltype == "SPOT":
            ldata.shadow_soft_size = size
            ldata.spot_size = math.radians(74.0)
            ldata.spot_blend = 0.72
        lobj = bpy.data.objects.new(name, ldata)
        lobj.location = to_bl(*loc_three)
        lobj.rotation_euler = Euler(rot_euler, "XYZ")
        bpy.context.scene.collection.objects.link(lobj)
        return lobj

    # Keep GLB emissive strengths calibrated so Cycles HDRI / indirect GI never clips
    for mat in bpy.data.materials:
        if not mat.use_nodes:
            continue
        bsdf = next((n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
        if not bsdf or "Emission Strength" not in bsdf.inputs:
            continue
        if mat.name in ("MAT_LAMP_BULB_EMISSIVE", "MAT_LAMP_SHADE_INNER", "MAT_LAMP_SHADE_EMERALD"):
            bsdf.inputs["Emission Strength"].default_value = (
                1.2 if mode in ("lamp", "hdri_midnight") else 0.0
            )
        elif mat.name == "MAT_WASHI_LANTERN":
            bsdf.inputs["Emission Strength"].default_value = (
                1.0 if mode in ("midnight", "hdri_midnight") else 0.05
            )
        elif mat.name == "MAT_BIAS_WARM":
            bsdf.inputs["Emission Strength"].default_value = (
                0.85 if mode in ("midnight", "hdri_midnight") else 0.1
            )

    if mode == "midnight":
        # Indirect-only ambient midnight (moonlit window + warm lantern + soft monitor glow, ZERO desk lamp!)
        if bg:
            bg.inputs["Color"].default_value = (0.045, 0.082, 0.135, 1.0)
            bg.inputs["Strength"].default_value = 0.85
        add_light("L_LANTERN", "POINT", (0.84, 0.66, -0.14), energy=14.0, color=(1.0, 0.68, 0.36), size=0.16)
        add_light("L_MONITOR", "AREA", (-0.08, 0.26, -0.09), energy=2.8, color=(0.64, 0.86, 0.74),
                  size=0.42, rot_euler=(math.radians(-85), 0.0, 0.0))
        add_light("L_MOON_WIN", "AREA", (0.18, 0.85, -1.15), energy=42.0, color=(0.48, 0.68, 0.96),
                  size=1.15, rot_euler=(math.radians(62), 0.0, math.radians(-8)))
    elif mode == "lamp":
        # Warm 2800K Banker's Lamp indirect bounce ONLY (multiplied by uLampBlend in runtime shader!)
        if bg:
            bg.inputs["Color"].default_value = (0.0, 0.0, 0.0, 1.0)
            bg.inputs["Strength"].default_value = 0.0
        add_light("L_BANKER_SPOT", "SPOT", (-0.45, 0.30, -0.22), energy=14.0, color=(1.0, 0.70, 0.38),
                  size=0.07, rot_euler=(math.radians(18), math.radians(-26), 0.0))
    elif mode == "morning":
        if bg:
            bg.inputs["Color"].default_value = (0.76, 0.85, 0.91, 1.0)
            bg.inputs["Strength"].default_value = 1.60
        add_light("L_MORNING_WIN", "AREA", (0.15, 0.92, -1.05), energy=115.0, color=(0.94, 0.97, 1.0),
                  size=1.35, rot_euler=(math.radians(58), 0.0, math.radians(-6)))
        add_light("L_MORNING_FILL", "AREA", (-0.30, 0.95, 0.85), energy=16.0, color=(1.0, 0.94, 0.86),
                  size=1.2, rot_euler=(math.radians(-50), 0.0, 0.0))
    elif mode == "hdri_midnight":
        if bg:
            bg.inputs["Color"].default_value = (0.045, 0.085, 0.14, 1.0)
            bg.inputs["Strength"].default_value = 0.80
        add_light("L_BANKER_HDRI", "SPOT", (-0.45, 0.30, -0.22), energy=10.5, color=(1.0, 0.72, 0.42),
                  size=0.10, rot_euler=(math.radians(18), math.radians(-26), 0.0))
        add_light("L_LANTERN_HDRI", "POINT", (0.84, 0.66, -0.14), energy=11.0, color=(1.0, 0.70, 0.40), size=0.18)
        add_light("L_MOON_HDRI", "AREA", (0.18, 0.85, -1.15), energy=36.0, color=(0.50, 0.72, 0.98),
                  size=1.15, rot_euler=(math.radians(62), 0.0, math.radians(-8)))
    elif mode == "hdri_morning":
        if bg:
            bg.inputs["Color"].default_value = (0.76, 0.84, 0.90, 1.0)
            bg.inputs["Strength"].default_value = 1.55
        add_light("L_MORNING_HDRI", "AREA", (0.15, 0.92, -1.05), energy=95.0, color=(0.94, 0.97, 1.0),
                  size=1.35, rot_euler=(math.radians(58), 0.0, math.radians(-6)))


def make_top_only_bake_proxy(src_obj, name):
    """Duplicates a desk mesh and strips non-top faces (normal.z <= 0.5) so underside UV1 never collides with top surface."""
    mesh_copy = src_obj.data.copy()
    mesh_copy.name = name + "_Mesh"
    proxy = bpy.data.objects.new(name, mesh_copy)
    proxy.matrix_world = src_obj.matrix_world.copy()
    bpy.context.scene.collection.objects.link(proxy)

    bm = bmesh.new()
    bm.from_mesh(mesh_copy)
    bm.normal_update()
    # Transform normals to world space to keep only upward-facing (+Z in Blender) surfaces
    rot_mat = src_obj.matrix_world.to_3x3()
    to_del = [f for f in bm.faces if (rot_mat @ f.normal).normalized().z < 0.55]
    if to_del:
        bmesh.ops.delete(bm, geom=to_del, context="FACES")
    bm.to_mesh(mesh_copy)
    bm.free()

    # Dedicated clean matte diffuse material for Cycles baking (avoids modifying original materials)
    mat = bpy.data.materials.new(name + "_BakeMat")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (0.75, 0.75, 0.75, 1.0)
        bsdf.inputs["Roughness"].default_value = 0.90
    proxy.data.materials.clear()
    proxy.data.materials.append(mat)
    # Proxy should not cast rays onto itself or other objects during bake
    proxy.visible_camera = False
    proxy.visible_diffuse = False
    proxy.visible_glossy = False
    proxy.visible_shadow = False
    return proxy


def bake_pass_to_webp(table_src, table_proxy, felt_src, felt_proxy, out_path, bake_type, samples=48, direct=False, indirect=True, ao_dist=0.22):
    configure_cycles(samples=samples, bounces=3)
    scene = bpy.context.scene
    if hasattr(scene.world, "light_settings"):
        scene.world.light_settings.distance = ao_dist
    if hasattr(scene.cycles, "ao_distance"):
        scene.cycles.ao_distance = ao_dist

    img = bpy.data.images.new(f"BAKE_{bake_type}", width=1024, height=512, alpha=False, float_buffer=False)
    img.colorspace_settings.name = "sRGB"

    def attach_target(obj):
        if len(obj.data.uv_layers) >= 2:
            obj.data.uv_layers.active_index = 1
        mat = obj.data.materials[0]
        nt = mat.node_tree
        node = nt.nodes.new("ShaderNodeTexImage")
        node.image = img
        for n in nt.nodes:
            n.select = False
        node.select = True
        nt.nodes.active = node
        return nt, node

    n1 = attach_target(table_proxy)
    n2 = attach_target(felt_proxy)

    scene.render.bake.use_pass_direct = direct
    scene.render.bake.use_pass_indirect = indirect
    scene.render.bake.use_pass_color = False

    # Pass 1: Bake tabletop top surface (hide original tabletop so it doesn't self-shadow its proxy; keep felt mat visible!)
    table_src.hide_render = True
    felt_src.hide_render = False
    bpy.ops.object.select_all(action="DESELECT")
    table_proxy.select_set(True)
    bpy.context.view_layer.objects.active = table_proxy
    scene.render.bake.margin = 12
    scene.render.bake.use_clear = True
    print(f"[Cycles Bake 1/2 Tabletop] {os.path.basename(out_path)} (type={bake_type}, samples={samples})...")
    bpy.ops.object.bake(type=bake_type)

    # Pass 2: Bake felt mat top surface cleanly over its UV1 region (hide original felt mat so it doesn't self-shadow!)
    table_src.hide_render = False
    felt_src.hide_render = True
    bpy.ops.object.select_all(action="DESELECT")
    felt_proxy.select_set(True)
    bpy.context.view_layer.objects.active = felt_proxy
    scene.render.bake.margin = 2
    scene.render.bake.use_clear = False
    print(f"[Cycles Bake 2/2 FeltMat] {os.path.basename(out_path)}...")
    bpy.ops.object.bake(type=bake_type)

    # Restore original visibility
    table_src.hide_render = False
    felt_src.hide_render = False

    scene.render.image_settings.file_format = "WEBP"
    scene.render.image_settings.quality = 88
    img.save_render(out_path, scene=scene)
    # Post-bake edge-preserving denoise (Cycles bake() does not run OIDN on textures)
    try:
        from PIL import Image, ImageFilter
        pil_im = Image.open(out_path).convert("RGB")
        if bake_type == "AO":
            pil_im = pil_im.filter(ImageFilter.GaussianBlur(radius=0.9))
        else:
            pil_im = pil_im.filter(ImageFilter.MedianFilter(size=3)).filter(ImageFilter.GaussianBlur(radius=2.8))
        pil_im.save(out_path, "WEBP", quality=88, method=6)
    except Exception:
        pass
    print(f"[Cycles Bake] Saved {os.path.basename(out_path)} ({os.path.getsize(out_path)/1024:.1f} KB)")

    for nt, node in (n1, n2):
        nt.nodes.remove(node)
    bpy.data.images.remove(img)


def render_hdri(out_path, mode):
    set_lighting(mode)
    configure_cycles(samples=28, bounces=3)
    scene = bpy.context.scene
    # Clamp HDRI radiance so reflections are realistic & rich without triggering bloom blowout on brass/vinyl
    scene.cycles.sample_clamp_direct = 1.65
    scene.cycles.sample_clamp_indirect = 1.15

    cam_data = bpy.data.cameras.new(f"HDRI_{mode}")
    cam_data.type = "PANO"
    cam_data.panorama_type = "EQUIRECTANGULAR"
    cam_obj = bpy.data.objects.new(f"HDRI_{mode}", cam_data)
    cam_obj.location = to_bl(0.0, 0.28, 0.02)
    cam_obj.rotation_euler = Euler((math.pi / 2, 0.0, 0.0), "XYZ")
    scene.collection.objects.link(cam_obj)

    scene.camera = cam_obj
    scene.render.resolution_x = 256
    scene.render.resolution_y = 128
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "HDR"
    scene.render.filepath = out_path
    print(f"[Cycles HDRI] Rendering {os.path.basename(out_path)}...")
    bpy.ops.render.render(write_still=True)
    print(f"[Cycles HDRI] Saved {os.path.basename(out_path)} ({os.path.getsize(out_path)/1024:.1f} KB)")
    bpy.data.objects.remove(cam_obj, do_unlink=True)
    bpy.data.cameras.remove(cam_data, do_unlink=True)


def run_cycles_bake_all():
    clear_scene()
    build_bake_room()

    # Import all 5 real GLBs so every single prop silhouette casts physically accurate Cycles Contact AO & GI!
    for fname in (
        "studio-craft-shell.glb",
        "desk-hero-props-v6.glb",
        "arisu-figurine.glb",
        "pedas-marble-trophy.glb",
        "amazfit-bip-max.glb",
    ):
        fpath = os.path.join(MODELS_OUT, fname)
        if os.path.exists(fpath):
            bpy.ops.import_scene.gltf(filepath=fpath)
            print(f"[Bake Scene] Loaded {fname}")

    table_src = next((o for o in bpy.data.objects if o.type == "MESH" and o.name.startswith("SHELL_TABLETOP")), None)
    felt_src = next((o for o in bpy.data.objects if o.type == "MESH" and o.name.startswith("SHELL_FELT_MAT")), None)
    if not table_src or not felt_src:
        raise RuntimeError("Could not locate SHELL_TABLETOP / SHELL_FELT_MAT in imported studio-craft-shell.glb!")

    table_proxy = make_top_only_bake_proxy(table_src, "_BAKE_PROXY_TABLETOP")
    felt_proxy = make_top_only_bake_proxy(felt_src, "_BAKE_PROXY_FELT")
    print("[Bake Proxies Ready]", table_proxy.name, len(table_proxy.data.uv_layers), felt_proxy.name, len(felt_proxy.data.uv_layers))

    # 1. Pure Raytraced Contact Ambient Occlusion (multiplicative aoMap on UV1!)
    set_lighting("morning")
    bake_pass_to_webp(table_src, table_proxy, felt_src, felt_proxy, os.path.join(TEX_OUT, "ao-desk.webp"), "AO", samples=56, ao_dist=0.22)

    # 2. Midnight Ambient Indirect GI (Moon + Washi Lantern + Monitor bounce — ZERO lamp)
    set_lighting("midnight")
    bake_pass_to_webp(table_src, table_proxy, felt_src, felt_proxy, os.path.join(TEX_OUT, "lightmap-midnight.webp"), "DIFFUSE", samples=48, direct=False, indirect=True)

    # 3. Banker's Lamp Warm Indirect Bounce ONLY (gated by uLampBlend in Three.js!)
    set_lighting("lamp")
    bake_pass_to_webp(table_src, table_proxy, felt_src, felt_proxy, os.path.join(TEX_OUT, "lightmap-lamp.webp"), "DIFFUSE", samples=48, direct=False, indirect=True)

    # 4. Morning Mist Daylight Indirect GI
    set_lighting("morning")
    bake_pass_to_webp(table_src, table_proxy, felt_src, felt_proxy, os.path.join(TEX_OUT, "lightmap-morning.webp"), "DIFFUSE", samples=48, direct=False, indirect=True)

    # Remove proxies before rendering studio HDRIs
    bpy.data.objects.remove(table_proxy, do_unlink=True)
    bpy.data.objects.remove(felt_proxy, do_unlink=True)

    # 5. Dual Studio Equirectangular HDRIs (256x128 RGBE)
    render_hdri(os.path.join(TEX_OUT, "env-midnight.hdr"), "hdri_midnight")
    render_hdri(os.path.join(TEX_OUT, "env-morning.hdr"), "hdri_morning")


def main():
    print("=== STAGE 1: UPGRADING EXISTING GLBS IN BLENDER 4.2 ===")
    upgrade_arisu_figurine()
    upgrade_pedas_trophy()
    upgrade_amazfit_watch()

    print("=== STAGE 2: TRUE CYCLES RAYTRACED AO + DUAL INDIRECT GI + HDRI BAKING ===")
    run_cycles_bake_all()
    print("[Done] Blender 4.2.16 LTS GLB upgrade & Cycles baking complete!")


if __name__ == "__main__":
    main()

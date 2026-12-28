"""
Desk v6.0 — Clean Low-Poly Beveled Studio Room + Hero Props + Cycles Dual-State Lightmap & Mini-HDRI Baker
Run headless via:
  "C:/Program Files/Blender Foundation/Blender 4.2/blender.exe" --background --python scripts/blender-desk-v6/build_and_bake_desk_v6.py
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
QA_OUT = os.environ.get(
    "DESK_V6_QA_DIR",
    os.path.join(REPO_ROOT, "qa-screenshots", "blender-v6"),
)

os.makedirs(MODELS_OUT, exist_ok=True)
os.makedirs(TEX_OUT, exist_ok=True)
os.makedirs(QA_OUT, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def to_bl(x, y, z):
    """Convert Three.js right-handed (+Y up, +Z front) to Blender (+Z up, -Y front)."""
    return Vector((x, -z, y))


def ensure_collection(name, parent=None):
    col = bpy.data.collections.new(name)
    if parent is None:
        bpy.context.scene.collection.children.link(col)
    else:
        parent.children.link(col)
    return col


def link_to_col(obj, col):
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)


def make_empty(name, loc_three=(0, 0, 0), rot_y_three=0.0, col=None, parent=None):
    emp = bpy.data.objects.new(name, None)
    emp.empty_display_size = 0.04
    emp.location = to_bl(*loc_three)
    emp.rotation_euler = Euler((0.0, 0.0, rot_y_three), "XYZ")
    if col is not None:
        col.objects.link(emp)
    else:
        bpy.context.scene.collection.objects.link(emp)
    if parent is not None:
        emp.parent = parent
    return emp


def set_smooth_weighted(obj, bevel_width=0.0, segments=2):
    if bevel_width > 0.0:
        mod = obj.modifiers.new("Bevel", "BEVEL")
        mod.width = bevel_width
        mod.segments = segments
        mod.limit_method = "ANGLE"
        mod.angle_limit = math.radians(32.0)
        mod.harden_normals = False
    for poly in obj.data.polygons:
        poly.use_smooth = True


def add_uv_box_project(mesh, scale=2.0):
    bm = bmesh.new()
    bm.from_mesh(mesh)
    uv_layer = bm.loops.layers.uv.verify()
    for face in bm.faces:
        n = face.normal
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        for loop in face.loops:
            co = loop.vert.co
            if az >= ax and az >= ay:
                u, v = co.x * scale, co.y * scale
            elif ax >= ay and ax >= az:
                u, v = co.y * scale, co.z * scale
            else:
                u, v = co.x * scale, co.z * scale
            loop[uv_layer].uv = (u, v)
    bm.to_mesh(mesh)
    bm.free()


def make_mesh_obj(name, bm, mat, col, parent=None, loc=(0, 0, 0), rot=(0, 0, 0),
                  bevel=0.0, segments=2, uv_scale=2.5, smooth=True):
    mesh = bpy.data.meshes.new(name + "_Mesh")
    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()
    add_uv_box_project(mesh, scale=uv_scale)
    obj = bpy.data.objects.new(name, mesh)
    obj.location = Vector(loc)
    obj.rotation_euler = Euler(rot, "XYZ")
    col.objects.link(obj)
    if parent is not None:
        obj.parent = parent
    if mat is not None:
        obj.data.materials.append(mat)
    if smooth:
        set_smooth_weighted(obj, bevel_width=bevel, segments=segments)
    elif bevel > 0.0:
        mod = obj.modifiers.new("Bevel", "BEVEL")
        mod.width = bevel
        mod.segments = segments
        mod.limit_method = "ANGLE"
        mod.angle_limit = math.radians(32.0)
    return obj


def bm_box(sx, sy, sz, center=(0, 0, 0)):
    bm = bmesh.new()
    m = Matrix.Translation(Vector(center)) @ Matrix.Diagonal((sx, sy, sz, 1.0))
    bmesh.ops.create_cube(bm, size=1.0, matrix=m)
    return bm


def bm_cyl(r1, r2, h, segs=24, center=(0, 0, 0), cap=True):
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm,
        cap_ends=cap,
        cap_tris=False,
        segments=segs,
        radius1=r1,
        radius2=r2,
        depth=h,
        matrix=Matrix.Translation(Vector(center)),
    )
    return bm


def bm_uv_sphere(radius, u_segs=20, v_segs=14, center=(0, 0, 0), scale=(1, 1, 1)):
    bm = bmesh.new()
    m = Matrix.Translation(Vector(center)) @ Matrix.Diagonal((scale[0], scale[1], scale[2], 1.0))
    bmesh.ops.create_uvsphere(bm, u_segments=u_segs, v_segments=v_segs, radius=radius, matrix=m)
    return bm


def bm_lathe(profile_rz, segs=32):
    """Profile list of (radius, z) spun around Z axis."""
    bm = bmesh.new()
    rings = []
    for r, z in profile_rz:
        if r <= 1e-6:
            v = bm.verts.new((0.0, 0.0, z))
            rings.append([v])
        else:
            ring = []
            for i in range(segs):
                a = (i / segs) * math.tau
                ring.append(bm.verts.new((math.cos(a) * r, math.sin(a) * r, z)))
            rings.append(ring)
    for k in range(len(rings) - 1):
        r0, r1 = rings[k], rings[k + 1]
        if len(r0) == 1 and len(r1) > 1:
            c = r0[0]
            for i in range(segs):
                bm.faces.new((c, r1[i], r1[(i + 1) % segs]))
        elif len(r0) > 1 and len(r1) == 1:
            c = r1[0]
            for i in range(segs):
                bm.faces.new((r0[i], c, r0[(i + 1) % segs]))
        elif len(r0) > 1 and len(r1) > 1:
            for i in range(segs):
                j = (i + 1) % segs
                bm.faces.new((r0[i], r0[j], r1[j], r1[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm


def bm_tube_along_points(points, radius, segs=10, cap=True):
    """Sweep a circular cross-section cleanly along a 3D polyline."""
    bm = bmesh.new()
    pts = [Vector(p) for p in points]
    rings = []
    for idx, p in enumerate(pts):
        if idx == 0:
            tangent = (pts[1] - pts[0]).normalized()
        elif idx == len(pts) - 1:
            tangent = (pts[-1] - pts[-2]).normalized()
        else:
            tangent = ((pts[idx + 1] - pts[idx]).normalized() + (pts[idx] - pts[idx - 1]).normalized()).normalized()
        up = Vector((0, 0, 1)) if abs(tangent.z) < 0.92 else Vector((1, 0, 0))
        side = tangent.cross(up).normalized()
        binorm = side.cross(tangent).normalized()
        ring = []
        for s in range(segs):
            a = (s / segs) * math.tau
            offset = (side * math.cos(a) + binorm * math.sin(a)) * radius
            ring.append(bm.verts.new(p + offset))
        rings.append(ring)
    for k in range(len(rings) - 1):
        r0, r1 = rings[k], rings[k + 1]
        for s in range(segs):
            sn = (s + 1) % segs
            bm.faces.new((r0[s], r0[sn], r1[sn], r1[s]))
    if cap and len(rings) >= 2:
        bm.faces.new(list(reversed(rings[0])))
        bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm


def make_screen_plane(name, w, h, mat, col, parent, loc_bl, rot_bl=(math.pi / 2, 0.0, 0.0)):
    """Upright 0..1 UV plane facing -Y in Blender (+Z in Three.js) with V=0 bottom, V=1 top."""
    bm = bmesh.new()
    hw, hh = w * 0.5, h * 0.5
    v0 = bm.verts.new((-hw, -hh, 0.0))
    v1 = bm.verts.new((hw, -hh, 0.0))
    v2 = bm.verts.new((hw, hh, 0.0))
    v3 = bm.verts.new((-hw, hh, 0.0))
    face = bm.faces.new((v0, v1, v2, v3))
    uv_layer = bm.loops.layers.uv.verify()
    uvs = [(0.0, 0.0), (1.0, 0.0), (1.0, 1.0), (0.0, 1.0)]
    for loop, uv in zip(face.loops, uvs):
        loop[uv_layer].uv = uv
    mesh = bpy.data.meshes.new(name + "_Mesh")
    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = Vector(loc_bl)
    obj.rotation_euler = Euler(rot_bl, "XYZ")
    col.objects.link(obj)
    obj.parent = parent
    obj.data.materials.append(mat)
    return obj


# ---------------------------------------------------------------------------
# MATERIALS (Clean PBR tuned for glTF 2.0 + Cycles Baking)
# ---------------------------------------------------------------------------
def make_pbr_mat(name, base_color, roughness=0.5, metallic=0.0, coat=0.0,
                 coat_rough=0.15, emission=None, emission_strength=0.0,
                 sheen=0.0, alpha=1.0, wood_grain=False, plaster_grain=False,
                 brushed_metal=False):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = (*base_color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if "Coat Weight" in bsdf.inputs and coat > 0.0:
        bsdf.inputs["Coat Weight"].default_value = coat
        bsdf.inputs["Coat Roughness"].default_value = coat_rough
    if "Sheen Weight" in bsdf.inputs and sheen > 0.0:
        bsdf.inputs["Sheen Weight"].default_value = sheen
    if emission is not None and emission_strength > 0.0:
        bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
        mat.blend_method = "BLEND"

    # Subtle procedural detail only for Cycles render / baking richness;
    # glTF exports clean PBR factors so GLB stays super compact!
    if wood_grain:
        tc = nt.nodes.new("ShaderNodeTexCoord")
        mp = nt.nodes.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = (1.6, 12.0, 2.0)
        noise = nt.nodes.new("ShaderNodeTexNoise")
        noise.inputs["Scale"].default_value = 6.0
        noise.inputs["Detail"].default_value = 6.0
        noise.inputs["Distortion"].default_value = 0.8
        ramp = nt.nodes.new("ShaderNodeValToRGB")
        ramp.color_ramp.elements[0].position = 0.25
        ramp.color_ramp.elements[0].color = (base_color[0] * 0.65, base_color[1] * 0.65, base_color[2] * 0.65, 1.0)
        ramp.color_ramp.elements[1].position = 0.78
        ramp.color_ramp.elements[1].color = (min(1.0, base_color[0] * 1.18), min(1.0, base_color[1] * 1.16), min(1.0, base_color[2] * 1.12), 1.0)
        nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
        nt.links.new(mp.outputs["Vector"], noise.inputs["Vector"])
        nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
        nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])

        bump = nt.nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = 0.06
        bump.inputs["Distance"].default_value = 0.002
        nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
        nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])

    elif plaster_grain:
        tc = nt.nodes.new("ShaderNodeTexCoord")
        noise = nt.nodes.new("ShaderNodeTexNoise")
        noise.inputs["Scale"].default_value = 26.0
        noise.inputs["Detail"].default_value = 5.0
        bump = nt.nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = 0.04
        bump.inputs["Distance"].default_value = 0.0015
        nt.links.new(tc.outputs["Object"], noise.inputs["Vector"])
        nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
        nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])

    elif brushed_metal:
        tc = nt.nodes.new("ShaderNodeTexCoord")
        mp = nt.nodes.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = (4.0, 40.0, 4.0)
        noise = nt.nodes.new("ShaderNodeTexNoise")
        noise.inputs["Scale"].default_value = 12.0
        noise.inputs["Detail"].default_value = 3.0
        mr = nt.nodes.new("ShaderNodeMapRange")
        mr.inputs["To Min"].default_value = max(0.12, roughness - 0.08)
        mr.inputs["To Max"].default_value = min(0.75, roughness + 0.1)
        nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
        nt.links.new(mp.outputs["Vector"], noise.inputs["Vector"])
        nt.links.new(noise.outputs["Fac"], mr.inputs["Value"])
        nt.links.new(mr.outputs["Result"], bsdf.inputs["Roughness"])

    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def create_material_library():
    return {
        "walnut": make_pbr_mat("MAT_WALNUT", (0.21, 0.125, 0.075), roughness=0.58, coat=0.14, coat_rough=0.32, wood_grain=True),
        "walnut_dark": make_pbr_mat("MAT_WALNUT_DARK", (0.11, 0.07, 0.045), roughness=0.66, coat=0.08, wood_grain=True),
        "cedar": make_pbr_mat("MAT_CEDAR", (0.39, 0.27, 0.165), roughness=0.68, wood_grain=True),
        "birch": make_pbr_mat("MAT_BIRCH_PEGBOARD", (0.58, 0.44, 0.28), roughness=0.62, wood_grain=True),
        "felt": make_pbr_mat("MAT_WOOL_FELT", (0.10, 0.19, 0.14), roughness=0.92, sheen=0.45),
        "shikkui": make_pbr_mat("MAT_SHIKKUI_PLASTER", (0.72, 0.69, 0.63), roughness=0.90, plaster_grain=True),
        "brass": make_pbr_mat("MAT_BRUSHED_BRASS", (0.78, 0.57, 0.26), roughness=0.26, metallic=0.92, brushed_metal=True),
        "brass_dark": make_pbr_mat("MAT_AGED_BRASS", (0.52, 0.37, 0.18), roughness=0.34, metallic=0.88),
        "aluminum": make_pbr_mat("MAT_BRUSHED_ALUM", (0.74, 0.76, 0.75), roughness=0.25, metallic=0.90, brushed_metal=True),
        "anodized": make_pbr_mat("MAT_ANODIZED_BLACK", (0.055, 0.062, 0.07), roughness=0.32, metallic=0.78),
        "titanium": make_pbr_mat("MAT_DARK_TITANIUM", (0.13, 0.15, 0.17), roughness=0.28, metallic=0.84),
        "charcoal": make_pbr_mat("MAT_CHARCOAL_MATTE", (0.07, 0.075, 0.082), roughness=0.76, metallic=0.04),
        "leather": make_pbr_mat("MAT_STITCHED_LEATHER", (0.06, 0.062, 0.068), roughness=0.52, coat=0.08, sheen=0.25),
        "emerald_shade": make_pbr_mat("MAT_LAMP_SHADE_EMERALD", (0.045, 0.24, 0.145), roughness=0.14, metallic=0.05, coat=0.85, coat_rough=0.08),
        "shade_inner": make_pbr_mat("MAT_LAMP_SHADE_INNER", (0.86, 0.68, 0.34), roughness=0.28, metallic=0.78, emission=(1.0, 0.72, 0.36), emission_strength=0.95),
        "bulb_emissive": make_pbr_mat("MAT_LAMP_BULB_EMISSIVE", (1.0, 0.94, 0.80), roughness=0.15, emission=(1.0, 0.74, 0.40), emission_strength=3.2),
        "washi": make_pbr_mat("MAT_WASHI_LANTERN", (0.95, 0.89, 0.76), roughness=0.86, emission=(1.0, 0.66, 0.32), emission_strength=1.55),
        "ceramic": make_pbr_mat("MAT_CHAWAN_CERAMIC", (0.075, 0.14, 0.11), roughness=0.22, metallic=0.06, coat=0.72, coat_rough=0.12),
        "matcha_foam": make_pbr_mat("MAT_MATCHA_CREMA", (0.30, 0.49, 0.22), roughness=0.66, sheen=0.2),
        "bamboo": make_pbr_mat("MAT_BAMBOO_CHASEN", (0.74, 0.59, 0.36), roughness=0.64),
        "vinyl": make_pbr_mat("MAT_VINYL_BLACK", (0.025, 0.028, 0.032), roughness=0.16, metallic=0.22, coat=0.55, coat_rough=0.14),
        "vinyl_groove": make_pbr_mat("MAT_VINYL_GROOVE", (0.07, 0.08, 0.09), roughness=0.14, metallic=0.65),
        "matcha_key": make_pbr_mat("MAT_KEY_MATCHA", (0.34, 0.48, 0.36), roughness=0.58),
        "cream_key": make_pbr_mat("MAT_KEY_CREAM", (0.83, 0.79, 0.71), roughness=0.56),
        "terracotta": make_pbr_mat("MAT_KEY_TERRACOTTA", (0.64, 0.24, 0.18), roughness=0.56),
        "sage_shell": make_pbr_mat("MAT_HANDHELD_SAGE", (0.43, 0.59, 0.48), roughness=0.36, coat=0.22, coat_rough=0.24),
        "screen_placeholder": make_pbr_mat("MAT_SCREEN_PLACEHOLDER", (0.04, 0.08, 0.06), roughness=0.12),
        "led_green": make_pbr_mat("MAT_LED_GREEN", (0.36, 0.94, 0.62), roughness=0.2, emission=(0.30, 0.90, 0.55), emission_strength=2.6),
        "bias_warm": make_pbr_mat("MAT_BIAS_WARM", (1.0, 0.82, 0.56), roughness=0.3, emission=(1.0, 0.72, 0.40), emission_strength=1.8),
        "paper_cream": make_pbr_mat("MAT_PAPER_CREAM", (0.90, 0.86, 0.77), roughness=0.86),
    }


# ---------------------------------------------------------------------------
# HERO PROP BUILDERS (Grounded in Nano Banana 3 6-View + Exploded Blueprints)
# ---------------------------------------------------------------------------
def build_bankers_lamp(mats, col):
    """Articulated Brass Banker's Desk Lamp matching ref_lamp_turntable_ortho."""
    root = make_empty("DESK_LAMP_WARM", (-0.58, 0.0, -0.24), rot_y_three=-0.16, col=col)

    # Weighted stepped circular brass base (lathe)
    base_prof = [
        (0.0, 0.0), (0.076, 0.0), (0.076, 0.008), (0.070, 0.014),
        (0.056, 0.018), (0.045, 0.026), (0.022, 0.032), (0.016, 0.042), (0.0, 0.042),
    ]
    make_mesh_obj("LAMP_BASE", bm_lathe(base_prof, 28), mats["brass"], col, parent=root, smooth=True)
    # Knurled toggle switch on base
    make_mesh_obj("LAMP_SWITCH", bm_cyl(0.004, 0.0055, 0.015, 12), mats["brass_dark"], col,
                  parent=root, loc=(0.044, -0.016, 0.021), rot=(0.2, 0.35, 0.0))

    # Articulated twin brass arms & spherical tension knuckles
    make_mesh_obj("LAMP_ARM_LOWER", bm_tube_along_points([(0.0, 0.0, 0.036), (-0.028, 0.0, 0.228)], 0.0075, 14),
                  mats["brass"], col, parent=root)
    make_mesh_obj("LAMP_KNUCKLE_LOW", bm_uv_sphere(0.0135, 16, 12), mats["brass_dark"], col,
                  parent=root, loc=(0.0, 0.0, 0.044))
    make_mesh_obj("LAMP_KNUCKLE_MID", bm_uv_sphere(0.0145, 16, 12), mats["brass"], col,
                  parent=root, loc=(-0.028, 0.0, 0.228))
    # Tension screw knob at mid knuckle
    make_mesh_obj("LAMP_KNUCKLE_SCREW", bm_cyl(0.008, 0.008, 0.034, 14), mats["brass_dark"], col,
                  parent=root, loc=(-0.028, 0.0, 0.228), rot=(math.pi / 2, 0.0, 0.0))
    make_mesh_obj("LAMP_ARM_UPPER", bm_tube_along_points([(-0.028, 0.0, 0.228), (0.106, 0.0, 0.356)], 0.0065, 14),
                  mats["brass"], col, parent=root)
    make_mesh_obj("LAMP_KNUCKLE_TOP", bm_uv_sphere(0.012, 14, 10), mats["brass"], col,
                  parent=root, loc=(0.106, 0.0, 0.356))

    # Classic Curved Emerald Banker's Shade (cylindrical barrel arch + beveled endcaps)
    shade_grp = make_empty("LAMP_SHADE_PIVOT", (0.0, 0.0, 0.0), col=col, parent=root)
    shade_grp.location = Vector((0.122, 0.0, 0.326))
    shade_grp.rotation_euler = Euler((0.0, 0.34, 0.0), "XYZ")

    # Sculpted curved banker's hood using extruded arch along Y (length 0.165m)
    def make_banker_hood(radius_x, radius_z, length_y, thickness=0.005):
        bm = bmesh.new()
        arc_segs = 14
        outer_front, outer_back, inner_front, inner_back = [], [], [], []
        hy = length_y * 0.5
        for i in range(arc_segs + 1):
            t = i / arc_segs
            ang = math.radians(-18.0 + t * 216.0)
            ox = math.cos(ang) * radius_x
            oz = math.sin(ang) * radius_z
            ix = math.cos(ang) * (radius_x - thickness)
            iz = math.sin(ang) * (radius_z - thickness)
            outer_front.append(bm.verts.new((ox, -hy, oz)))
            outer_back.append(bm.verts.new((ox, hy, oz)))
            inner_front.append(bm.verts.new((ix, -hy, iz)))
            inner_back.append(bm.verts.new((ix, hy, iz)))
        for i in range(arc_segs):
            bm.faces.new((outer_front[i], outer_back[i], outer_back[i + 1], outer_front[i + 1]))
            bm.faces.new((inner_front[i + 1], inner_back[i + 1], inner_back[i], inner_front[i]))
            bm.faces.new((outer_front[i + 1], inner_front[i + 1], inner_front[i], outer_front[i]))
            bm.faces.new((outer_back[i], inner_back[i], inner_back[i + 1], outer_back[i + 1]))
        # Bottom lips
        bm.faces.new((outer_front[0], inner_front[0], inner_back[0], outer_back[0]))
        bm.faces.new((outer_back[-1], inner_back[-1], inner_front[-1], outer_front[-1]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        return bm

    make_mesh_obj("LAMP_SHADE_OUTER", make_banker_hood(0.064, 0.056, 0.158, 0.005),
                  mats["emerald_shade"], col, parent=shade_grp, bevel=0.002, segments=2)
    make_mesh_obj("LAMP_SHADE_INNER", make_banker_hood(0.058, 0.050, 0.150, 0.002),
                  mats["shade_inner"], col, parent=shade_grp, smooth=True)
    # Brass yoke side pins & top rail
    for sy in (-0.082, 0.082):
        make_mesh_obj(f"LAMP_YOKE_CAP_{'L' if sy < 0 else 'R'}",
                      bm_cyl(0.011, 0.011, 0.009, 14), mats["brass"], col,
                      parent=shade_grp, loc=(0.0, sy, 0.012), rot=(math.pi / 2, 0.0, 0.0))

    # Teardrop Edison Bulb (exact name LAMP_BULB_EMISSIVE)
    bulb_prof = [
        (0.0, 0.022), (0.009, 0.022), (0.010, 0.010), (0.018, -0.004),
        (0.021, -0.018), (0.015, -0.032), (0.0, -0.038),
    ]
    make_mesh_obj("LAMP_BULB_EMISSIVE", bm_lathe(bulb_prof, 18), mats["bulb_emissive"], col,
                  parent=shade_grp, loc=(0.0, 0.0, 0.008), smooth=True)
    return root


def build_turntable(mats, col):
    """Compact Walnut Direct-Drive Vinyl Turntable matching ref_lamp_turntable_ortho."""
    root = make_empty("DESK_TURNTABLE_LOFI", (-0.50, 0.0, -0.12), rot_y_three=0.12, col=col)

    # 4 Brass Isolation Feet with rubber rings
    for fx, fy in ((-0.118, -0.088), (0.118, -0.088), (-0.118, 0.088), (0.118, 0.088)):
        make_mesh_obj("TT_FOOT", bm_cyl(0.014, 0.011, 0.008, 16), mats["brass"], col,
                      parent=root, loc=(fx, fy, 0.004))

    # Chamfered dark walnut plinth + black recessed deck plate
    make_mesh_obj("TT_PLINTH", bm_box(0.284, 0.224, 0.034), mats["walnut"], col,
                  parent=root, loc=(0.0, 0.0, 0.025), bevel=0.0035, segments=2)
    make_mesh_obj("TT_SUB_BASE", bm_box(0.268, 0.208, 0.008), mats["charcoal"], col,
                  parent=root, loc=(0.0, 0.0, 0.010), bevel=0.001)
    make_mesh_obj("TT_TOP_INLAY", bm_box(0.264, 0.204, 0.0025), mats["charcoal"], col,
                  parent=root, loc=(0.0, 0.0, 0.0425))

    # Brushed aluminum beveled platter
    platter_prof = [
        (0.0, 0.0), (0.101, 0.0), (0.103, 0.003), (0.099, 0.010), (0.096, 0.010), (0.0, 0.010),
    ]
    make_mesh_obj("TT_PLATTER", bm_lathe(platter_prof, 40), mats["aluminum"], col,
                  parent=root, loc=(-0.026, 0.0, 0.041), smooth=True)

    # Spinning Vinyl Disc group (exact name DESK_VINYL_DISC)
    vinyl_grp = make_empty("DESK_VINYL_DISC", (0.0, 0.0, 0.0), col=col, parent=root)
    vinyl_grp.location = Vector((-0.026, 0.0, 0.051))
    make_mesh_obj("VINYL_RECORD", bm_cyl(0.095, 0.095, 0.0028, 44), mats["vinyl"], col,
                  parent=vinyl_grp, loc=(0.0, 0.0, 0.0014), bevel=0.0005)
    # Specular groove rings
    for gr in (0.048, 0.066, 0.084):
        bm_ring = bm_lathe([(gr, 0.0), (gr + 0.0025, 0.0), (gr + 0.0025, 0.0006), (gr, 0.0006)], 36)
        make_mesh_obj(f"VINYL_GROOVE_{int(gr*1000)}", bm_ring, mats["vinyl_groove"], col,
                      parent=vinyl_grp, loc=(0.0, 0.0, 0.0028), smooth=True)
    # Matcha + terracotta center label & brass spindle
    make_mesh_obj("VINYL_LABEL_OUTER", bm_cyl(0.032, 0.032, 0.0034, 28), mats["matcha_key"], col,
                  parent=vinyl_grp, loc=(0.0, 0.0, 0.0017))
    make_mesh_obj("VINYL_LABEL_INNER", bm_cyl(0.018, 0.018, 0.0038, 24), mats["terracotta"], col,
                  parent=vinyl_grp, loc=(0.0, 0.0, 0.0019))
    make_mesh_obj("VINYL_SPINDLE", bm_cyl(0.0032, 0.0026, 0.014, 12), mats["brass"], col,
                  parent=vinyl_grp, loc=(0.0, 0.0, 0.007))
    # White rotation index dot so spin is unmistakably visible
    make_mesh_obj("VINYL_SPIN_DOT", bm_cyl(0.0028, 0.0028, 0.0042, 10), mats["cream_key"], col,
                  parent=vinyl_grp, loc=(0.024, 0.0, 0.0021))

    # Controls: Brass Start/Stop button, green power LED, recessed pitch fader
    make_mesh_obj("TT_START_BTN", bm_cyl(0.010, 0.011, 0.006, 18), mats["brass"], col,
                  parent=root, loc=(-0.118, -0.082, 0.045), bevel=0.001)
    make_mesh_obj("TT_SPEED_KNOB", bm_cyl(0.008, 0.0085, 0.006, 16), mats["brass_dark"], col,
                  parent=root, loc=(-0.118, 0.082, 0.045), bevel=0.001)
    make_mesh_obj("TT_PWR_LED", bm_uv_sphere(0.0032, 10, 8), mats["led_green"], col,
                  parent=root, loc=(0.072, -0.084, 0.044))
    make_mesh_obj("TT_PITCH_SLOT", bm_box(0.014, 0.064, 0.003), mats["anodized"], col,
                  parent=root, loc=(0.116, -0.044, 0.0435))
    make_mesh_obj("TT_PITCH_SLIDER", bm_box(0.011, 0.012, 0.006), mats["aluminum"], col,
                  parent=root, loc=(0.116, -0.042, 0.047), bevel=0.001)

    # Gimbal Pivot Base & Articulated S-Curved Tonearm (exact name DESK_TONEARM)
    make_mesh_obj("TT_GIMBAL_BASE", bm_cyl(0.024, 0.026, 0.011, 22), mats["anodized"], col,
                  parent=root, loc=(0.100, 0.068, 0.047), bevel=0.0012)
    make_mesh_obj("TT_GIMBAL_RING", bm_cyl(0.015, 0.015, 0.014, 18), mats["aluminum"], col,
                  parent=root, loc=(0.100, 0.068, 0.056), bevel=0.001)
    make_mesh_obj("TT_ARM_REST", bm_cyl(0.0035, 0.0045, 0.016, 10), mats["brass"], col,
                  parent=root, loc=(0.094, -0.022, 0.050))

    tonearm_grp = make_empty("DESK_TONEARM", (0.0, 0.0, 0.0), col=col, parent=root)
    tonearm_grp.location = Vector((0.100, 0.068, 0.060))
    # S-curved silver arm sweeping forward (-Y in Blender = +Z in Three.js)
    arm_pts = [
        (0.0, 0.026, 0.0),
        (0.0, 0.0, 0.0),
        (0.002, -0.045, 0.0),
        (-0.004, -0.082, 0.0),
        (-0.016, -0.112, -0.002),
        (-0.028, -0.130, -0.004),
    ]
    make_mesh_obj("TONEARM_TUBE", bm_tube_along_points(arm_pts, 0.0025, 10), mats["aluminum"], col, parent=tonearm_grp)
    # Brass counterweight cylinder at rear
    make_mesh_obj("TONEARM_COUNTERWEIGHT", bm_cyl(0.0095, 0.0095, 0.018, 16), mats["brass"], col,
                  parent=tonearm_grp, loc=(0.0, 0.024, 0.0), rot=(math.pi / 2, 0.0, 0.0), bevel=0.001)
    # Headshell & brass cartridge stylus
    make_mesh_obj("TONEARM_HEADSHELL", bm_box(0.013, 0.024, 0.007), mats["charcoal"], col,
                  parent=tonearm_grp, loc=(-0.032, -0.136, -0.004), rot=(0.0, 0.0, -0.32), bevel=0.001)
    make_mesh_obj("TONEARM_STYLUS", bm_box(0.005, 0.008, 0.006), mats["brass"], col,
                  parent=tonearm_grp, loc=(-0.033, -0.139, -0.009), rot=(0.0, 0.0, -0.32))
    return root


def build_matcha_chawan(mats, col):
    """Hand-thrown dark emerald-black stoneware Chawan + cedar coaster + bamboo Chasen."""
    root = make_empty("DESK_MATCHA_CHAWAN", (-0.42, 0.0, 0.10), col=col)

    # Recessed cedar wood coaster
    coaster_prof = [
        (0.0, 0.0), (0.072, 0.0), (0.070, 0.008), (0.061, 0.009),
        (0.059, 0.006), (0.0, 0.006),
    ]
    make_mesh_obj("MATCHA_COASTER", bm_lathe(coaster_prof, 32), mats["cedar"], col, parent=root)

    # Organic hand-thrown Chawan bowl with pronounced foot ring (kodai) and waist
    bowl_prof = [
        (0.0, 0.009), (0.026, 0.009), (0.028, 0.006), (0.034, 0.006),
        (0.035, 0.014), (0.048, 0.022), (0.057, 0.036), (0.060, 0.054),
        (0.061, 0.068), (0.060, 0.074), (0.056, 0.075), (0.053, 0.071),
        (0.050, 0.052), (0.042, 0.028), (0.024, 0.016), (0.0, 0.014),
    ]
    make_mesh_obj("MATCHA_BOWL", bm_lathe(bowl_prof, 36), mats["ceramic"], col, parent=root)

    # Frothy matcha crema surface with gentle meniscus
    foam_prof = [(0.0, 0.064), (0.025, 0.0645), (0.046, 0.0638), (0.0525, 0.0652)]
    make_mesh_obj("MATCHA_CREMA", bm_lathe(foam_prof, 30), mats["matcha_foam"], col, parent=root)

    # Detailed 16-tine carved Bamboo Chasen resting alongside coaster
    whisk = make_empty("MATCHA_CHASEN", (0.0, 0.0, 0.0), col=col, parent=root)
    whisk.location = Vector((0.074, -0.022, 0.034))
    whisk.rotation_euler = Euler((0.28, 0.44, -0.36), "XYZ")
    handle_prof = [
        (0.0, -0.028), (0.010, -0.028), (0.0105, -0.010),
        (0.0085, -0.004), (0.0095, 0.004), (0.0, 0.004),
    ]
    make_mesh_obj("CHASEN_HANDLE", bm_lathe(handle_prof, 16), mats["bamboo"], col, parent=whisk)
    make_mesh_obj("CHASEN_THREAD", bm_cyl(0.010, 0.010, 0.003, 16), mats["charcoal"], col,
                  parent=whisk, loc=(0.0, 0.0, 0.002))
    # 16 gracefully curved bamboo tines merged into 1 clean mesh
    bm_tines = bmesh.new()
    for i in range(16):
        a = (i / 16) * math.tau
        ca, sa = math.cos(a), math.sin(a)
        pts = [
            (ca * 0.0085, sa * 0.0085, 0.002),
            (ca * 0.014, sa * 0.014, 0.018),
            (ca * 0.0185, sa * 0.0185, 0.036),
            (ca * 0.016, sa * 0.016, 0.050),
            (ca * 0.0115, sa * 0.0115, 0.056),
        ]
        sub = bm_tube_along_points(pts, 0.0009, 5, cap=False)
        mesh_tmp = bpy.data.meshes.new("_tmp_tine")
        sub.to_mesh(mesh_tmp)
        sub.free()
        bm_tines.from_mesh(mesh_tmp)
        bpy.data.meshes.remove(mesh_tmp)
    make_mesh_obj("CHASEN_TINES", bm_tines, mats["bamboo"], col, parent=whisk, smooth=True)

    anchor = make_empty("ANCHOR_MATCHA_STEAM", (0.0, 0.0, 0.0), col=col, parent=root)
    anchor.location = Vector((0.0, 0.0, 0.080))
    return root


def build_handheld(mats, col):
    """Sculpted Sage-Mint Retro Handheld with Brass Shoulder Bumpers matching ref_desk_peripherals_ortho."""
    root = make_empty("DESK_HANDHELD_GAME", (-0.24, 0.0, 0.18), rot_y_three=0.18, col=col)

    # Rounded capsule body via beveled lofted shell
    bm_body = bm_box(0.186, 0.092, 0.019, center=(0.0, 0.0, 0.011))
    make_mesh_obj("HANDHELD_SHELL", bm_body, mats["sage_shell"], col, parent=root, bevel=0.008, segments=3)
    # Contoured left/right grip pods
    for sx in (-1, 1):
        make_mesh_obj(f"HANDHELD_WING_{'L' if sx < 0 else 'R'}",
                      bm_cyl(0.044, 0.044, 0.019, 22), mats["sage_shell"], col,
                      parent=root, loc=(sx * 0.088, 0.0, 0.011), bevel=0.004, segments=2)
        make_mesh_obj(f"HANDHELD_GRIP_{'L' if sx < 0 else 'R'}",
                      bm_cyl(0.036, 0.036, 0.015, 18), mats["charcoal"], col,
                      parent=root, loc=(sx * 0.095, -0.002, 0.010), bevel=0.003)
        # Signature Brushed Brass Shoulder Bumpers (from blueprint!)
        make_mesh_obj(f"HANDHELD_SHOULDER_{'L' if sx < 0 else 'R'}",
                      bm_box(0.046, 0.010, 0.010), mats["brass"], col,
                      parent=root, loc=(sx * 0.072, 0.046, 0.015), bevel=0.0025, segments=2)
        # Analog thumbsticks with brass collar
        make_mesh_obj(f"HANDHELD_STICK_RING_{'L' if sx < 0 else 'R'}",
                      bm_cyl(0.0075, 0.0082, 0.004, 16), mats["brass"], col,
                      parent=root, loc=(sx * 0.088, -0.018, 0.021))
        make_mesh_obj(f"HANDHELD_STICK_CAP_{'L' if sx < 0 else 'R'}",
                      bm_cyl(0.0095, 0.0082, 0.005, 18), mats["charcoal"], col,
                      parent=root, loc=(sx * 0.088, -0.018, 0.025), bevel=0.0012)

    # Crisp beveled cross D-pad (left)
    make_mesh_obj("HANDHELD_DPAD_H", bm_box(0.022, 0.007, 0.0055), mats["charcoal"], col,
                  parent=root, loc=(-0.088, 0.014, 0.0225), bevel=0.001)
    make_mesh_obj("HANDHELD_DPAD_V", bm_box(0.007, 0.022, 0.0055), mats["charcoal"], col,
                  parent=root, loc=(-0.088, 0.014, 0.0225), bevel=0.001)

    # 4 Tactile ABXY Buttons (preserve HANDHELD_BTN_A & HANDHELD_BTN_B!)
    btn_z = 0.0225
    make_mesh_obj("HANDHELD_BTN_X", bm_cyl(0.0044, 0.0046, 0.005, 14), mats["charcoal"], col,
                  parent=root, loc=(0.088, 0.014 + 0.0095, btn_z), bevel=0.0008)
    make_mesh_obj("HANDHELD_BTN_B", bm_cyl(0.0044, 0.0046, 0.005, 14), mats["matcha_key"], col,
                  parent=root, loc=(0.088, 0.014 - 0.0095, btn_z), bevel=0.0008)
    make_mesh_obj("HANDHELD_BTN_Y", bm_cyl(0.0044, 0.0046, 0.005, 14), mats["charcoal"], col,
                  parent=root, loc=(0.088 - 0.0095, 0.014, btn_z), bevel=0.0008)
    make_mesh_obj("HANDHELD_BTN_A", bm_cyl(0.0044, 0.0046, 0.005, 14), mats["terracotta"], col,
                  parent=root, loc=(0.088 + 0.0095, 0.014, btn_z), bevel=0.0008)

    # Recessed dark glass bezel & SCREEN_HANDHELD (lying flat facing +Z in Blender = +Y in Three.js)
    make_mesh_obj("HANDHELD_BEZEL", bm_box(0.140, 0.076, 0.003), mats["anodized"], col,
                  parent=root, loc=(0.0, 0.0, 0.0205), bevel=0.001)
    make_screen_plane("SCREEN_HANDHELD", 0.130, 0.066, mats["screen_placeholder"], col,
                      parent=root, loc_bl=(0.0, 0.0, 0.0224), rot_bl=(0.0, 0.0, 0.0))
    return root


def build_monitor_and_peripherals(mats, col):
    """Slim Beveled Monitor + 75% Walnut Mechanical Keyboard (with Brass Rotary Knob) + Ergonomic Mouse."""
    root = make_empty("DESK_MONITOR_ARISU", (-0.08, 0.0, -0.14), col=col)

    # Sleek Monitor Arm & Weighted Clamp Stand
    make_mesh_obj("MON_BASE_PLATE", bm_box(0.172, 0.120, 0.008), mats["anodized"], col,
                  parent=root, loc=(0.0, 0.0, 0.005), bevel=0.0025, segments=2)
    make_mesh_obj("MON_BASE_TRIM", bm_box(0.156, 0.104, 0.004), mats["titanium"], col,
                  parent=root, loc=(0.0, 0.0, 0.010), bevel=0.001)
    make_mesh_obj("MON_ARM_LOWER", bm_box(0.032, 0.018, 0.135), mats["anodized"], col,
                  parent=root, loc=(0.0, 0.026, 0.072), rot=(-0.18, 0.0, 0.0), bevel=0.003)
    make_mesh_obj("MON_ARM_UPPER", bm_box(0.030, 0.017, 0.145), mats["anodized"], col,
                  parent=root, loc=(0.0, 0.022, 0.192), rot=(0.14, 0.0, 0.0), bevel=0.003)
    make_mesh_obj("MON_VESA_MOUNT", bm_box(0.098, 0.014, 0.074), mats["titanium"], col,
                  parent=root, loc=(0.0, 0.015, 0.252), bevel=0.0025)

    # Ultra-slim beveled anodized monitor display chassis (0.56 x 0.34m centered at Z=0.258)
    make_mesh_obj("MON_CHASSIS", bm_box(0.560, 0.014, 0.340), mats["anodized"], col,
                  parent=root, loc=(0.0, 0.003, 0.258), bevel=0.003, segments=2)
    # Brushed titanium micro-bezel surround
    for rw, rh, rx, rz in (
        (0.562, 0.007, 0.0, 0.425),
        (0.562, 0.012, 0.0, 0.092),
        (0.007, 0.340, -0.277, 0.258),
        (0.007, 0.340, 0.277, 0.258),
    ):
        make_mesh_obj("MON_BEZEL", bm_box(rw, 0.005, rh), mats["titanium"], col,
                      parent=root, loc=(rx, -0.0055, rz), bevel=0.001)
    # Warm rear bias light strip & emerald power LED
    make_mesh_obj("MON_BIAS_LIGHT", bm_box(0.38, 0.008, 0.010), mats["bias_warm"], col,
                  parent=root, loc=(0.0, 0.012, 0.258))
    make_mesh_obj("MON_PWR_LED", bm_box(0.010, 0.003, 0.0028), mats["led_green"], col,
                  parent=root, loc=(0.240, -0.0085, 0.092))

    # Exact SCREEN_ARISU (0.534 x 0.312 at Three.js (0, 0.26, 0.0065) -> Blender (0, -0.0065, 0.26))
    make_screen_plane("SCREEN_ARISU", 0.534, 0.312, mats["screen_placeholder"], col,
                      parent=root, loc_bl=(0.0, -0.0065, 0.260), rot_bl=(math.pi / 2, 0.0, 0.0))

    # Custom 75% Chamfered Walnut Mechanical Keyboard (6-deg typing slope + brass rotary knob!)
    kbd = make_empty("DESK_KEYBOARD_RIG", (0.0, 0.0, 0.0), col=col, parent=root)
    kbd.location = Vector((-0.020, -0.175, 0.013))
    kbd.rotation_euler = Euler((-math.radians(6.0), 0.0, 0.0), "XYZ")
    make_mesh_obj("KBD_WALNUT_CASE", bm_box(0.332, 0.126, 0.018), mats["walnut"], col,
                  parent=kbd, loc=(0.0, 0.0, 0.0), bevel=0.003, segments=2)
    make_mesh_obj("KBD_BRASS_WEIGHT", bm_box(0.320, 0.006, 0.008), mats["brass"], col,
                  parent=kbd, loc=(0.0, 0.062, -0.002), bevel=0.001)
    make_mesh_obj("KBD_ALUM_PLATE", bm_box(0.316, 0.110, 0.003), mats["anodized"], col,
                  parent=kbd, loc=(0.0, 0.0, 0.0085))

    # 5 Sculpted PBT Keycap Rows (grouped under DESK_KEYBOARD_KEYS for subtle micro-press feedback)
    keys_grp = make_empty("DESK_KEYBOARD_KEYS", (0.0, 0.0, 0.0), col=col, parent=kbd)
    row_specs = [
        # (y_bl, [(width, x, mat_key), ...])
        (0.042, [(0.019, -0.144, "terracotta"), (0.074, -0.092, "cream_key"), (0.074, -0.010, "matcha_key"), (0.074, 0.072, "cream_key"), (0.020, 0.123, "matcha_key")]),
        (0.021, [(0.018, -0.144, "matcha_key"), (0.214, -0.023, "cream_key"), (0.036, 0.106, "matcha_key"), (0.018, 0.143, "matcha_key")]),
        (0.000, [(0.028, -0.139, "matcha_key"), (0.218, -0.011, "cream_key"), (0.032, 0.118, "matcha_key"), (0.018, 0.146, "matcha_key")]),
        (-0.021, [(0.034, -0.136, "matcha_key"), (0.200, -0.014, "cream_key"), (0.044, 0.112, "terracotta"), (0.018, 0.146, "matcha_key")]),
        (-0.042, [(0.062, -0.122, "matcha_key"), (0.112, -0.026, "cream_key"), (0.044, 0.058, "matcha_key"), (0.056, 0.124, "matcha_key")]),
    ]
    for ry, blocks in row_specs:
        for kw, kx, mkey in blocks:
            make_mesh_obj("KBD_KEY_CLUSTER", bm_box(kw, 0.0165, 0.0095), mats[mkey], col,
                          parent=keys_grp, loc=(kx, ry, 0.0145), bevel=0.0018, segments=2)

    # Knurled Brass Rotary Knob (top-right corner of 75% board, matching blueprint!)
    make_mesh_obj("KBD_ROTARY_KNOB", bm_cyl(0.0085, 0.0092, 0.013, 18), mats["brass"], col,
                  parent=kbd, loc=(0.144, 0.042, 0.015), bevel=0.001)

    # Coiled Aviator Cable (segmented torus coils + brass aviator connector)
    coil_bm = bmesh.new()
    for c_idx in range(11):
        cx = -0.135 + c_idx * 0.0072
        sub = bm_cyl(0.0068, 0.0068, 0.0052, 12, center=(cx, -0.098, 0.008))
        bmesh.ops.rotate(sub, verts=sub.verts, cent=(cx, -0.098, 0.008), matrix=Euler((0.0, math.pi / 2, 0.0)).to_matrix())
        mt = bpy.data.meshes.new("_coil")
        sub.to_mesh(mt); sub.free()
        coil_bm.from_mesh(mt); bpy.data.meshes.remove(mt)
    make_mesh_obj("KBD_COIL_CABLE", coil_bm, mats["charcoal"], col, parent=root)
    make_mesh_obj("KBD_AVIATOR_BRASS", bm_cyl(0.0056, 0.0056, 0.026, 14), mats["brass"], col,
                  parent=root, loc=(-0.044, -0.098, 0.008), rot=(0.0, math.pi / 2, 0.0), bevel=0.0008)
    make_mesh_obj("KBD_STRAIGHT_LEAD", bm_tube_along_points([(-0.031, -0.098, 0.008), (-0.018, -0.088, 0.005), (-0.014, 0.02, 0.004)], 0.0024, 8),
                  mats["charcoal"], col, parent=root)

    # Contoured Ergonomic Wireless Mouse (sculpted shell + thumb rest + brass scroll wheel)
    mouse = make_empty("DESK_MOUSE_ERG", (0.0, 0.0, 0.0), col=col, parent=root)
    mouse.location = Vector((0.212, -0.175, 0.003))
    mouse.rotation_euler = Euler((0.0, 0.0, -0.08), "XYZ")
    make_mesh_obj("MOUSE_BODY", bm_uv_sphere(0.031, 22, 14, center=(0.0, 0.0, 0.012), scale=(0.94, 1.62, 0.72)),
                  mats["anodized"], col, parent=mouse)
    make_mesh_obj("MOUSE_THUMB_WING", bm_uv_sphere(0.016, 14, 10, center=(-0.024, -0.004, 0.005), scale=(0.9, 1.5, 0.35)),
                  mats["charcoal"], col, parent=mouse)
    make_mesh_obj("MOUSE_SCROLL_BRASS", bm_cyl(0.0058, 0.0058, 0.0055, 16), mats["brass"], col,
                  parent=mouse, loc=(0.0, 0.018, 0.028), rot=(0.0, math.pi / 2, 0.0), bevel=0.0008)
    return root


def build_celengan_phone(mats, col):
    """Brushed Brass L-Stand + Sleek Rounded Dark-Titanium Smartphone."""
    root = make_empty("DESK_PHONE_CELENGAN", (0.30, 0.0, 0.02), rot_y_three=-0.22, col=col)

    # Sculpted curved Brushed Brass L-Stand
    make_mesh_obj("PHONE_STAND_FOOT", bm_box(0.068, 0.078, 0.006), mats["brass"], col,
                  parent=root, loc=(0.0, 0.0, 0.004), bevel=0.002, segments=2)
    make_mesh_obj("PHONE_STAND_LIP", bm_box(0.068, 0.008, 0.014), mats["brass"], col,
                  parent=root, loc=(0.0, -0.036, 0.011), bevel=0.002, segments=2)
    make_mesh_obj("PHONE_STAND_BACK", bm_box(0.044, 0.006, 0.094), mats["brass"], col,
                  parent=root, loc=(0.0, 0.022, 0.048), rot=(-0.26, 0.0, 0.0), bevel=0.002)

    # Rounded Titanium Smartphone Unit
    unit = make_empty("PHONE_UNIT", (0.0, 0.0, 0.0), col=col, parent=root)
    unit.location = Vector((0.0, 0.004, 0.084))
    unit.rotation_euler = Euler((-0.26, 0.0, 0.0), "XYZ")
    make_mesh_obj("PHONE_CHASSIS", bm_box(0.074, 0.009, 0.154), mats["titanium"], col,
                  parent=unit, loc=(0.0, 0.0, 0.0), bevel=0.0038, segments=3)
    make_mesh_obj("PHONE_SIDE_BTN", bm_box(0.0028, 0.0032, 0.020), mats["brass"], col,
                  parent=unit, loc=(0.0378, 0.0, 0.022), bevel=0.0006)
    make_mesh_obj("PHONE_CAM_ISLAND", bm_box(0.028, 0.0045, 0.032), mats["charcoal"], col,
                  parent=unit, loc=(-0.017, 0.0055, 0.052), bevel=0.0012)
    for lz in (0.059, 0.044):
        make_mesh_obj("PHONE_CAM_RING", bm_cyl(0.0056, 0.0056, 0.0035, 16), mats["brass"], col,
                      parent=unit, loc=(-0.017, 0.0082, lz), rot=(math.pi / 2, 0.0, 0.0))
    make_screen_plane("SCREEN_CELENGAN", 0.068, 0.142, mats["screen_placeholder"], col,
                      parent=unit, loc_bl=(0.0, -0.0048, 0.0), rot_bl=(math.pi / 2, 0.0, 0.0))
    return root


def build_studio_shell_and_decor(mats, col):
    """Beveled Walnut Desk + Wool Felt Mat + Wooden Pegboard with 3D Studio Headphones + Ribbed Washi Lantern."""
    root = make_empty("DESK_STUDIO_SHELL_V6", (0.0, 0.0, 0.0), col=col)

    # 1. Beveled Solid Walnut Tabletop (1.40 x 0.70m, top at Z=0.0 in Blender = Y=0 in Three.js)
    make_mesh_obj("SHELL_TABLETOP", bm_box(1.40, 0.70, 0.038), mats["walnut"], col,
                  parent=root, loc=(0.0, 0.0, -0.019), bevel=0.006, segments=3, uv_scale=1.2)
    make_mesh_obj("SHELL_APRON", bm_box(1.28, 0.56, 0.036), mats["walnut_dark"], col,
                  parent=root, loc=(0.0, 0.01, -0.056), bevel=0.003)
    # Recessed Brass Cable Grommet
    grom_prof = [(0.018, 0.0), (0.026, 0.0), (0.026, 0.003), (0.016, 0.003), (0.016, -0.006), (0.018, -0.006)]
    make_mesh_obj("SHELL_GROMMET", bm_lathe(grom_prof, 24), mats["brass"], col,
                  parent=root, loc=(0.0, 0.295, 0.0))
    # Tapered Mid-Century Walnut Legs + Brass Ferrules
    for lx, ly, rx, ry in (
        (-0.59, 0.25, 0.05, 0.06), (0.59, 0.25, 0.05, -0.06),
        (-0.59, -0.25, -0.05, 0.06), (0.59, -0.25, -0.05, -0.06),
    ):
        make_mesh_obj("SHELL_LEG", bm_cyl(0.014, 0.022, 0.71, 16), mats["walnut_dark"], col,
                      parent=root, loc=(lx, ly, -0.39), rot=(rx, ry, 0.0))
        make_mesh_obj("SHELL_FERRULE", bm_cyl(0.0145, 0.0165, 0.048, 16), mats["brass"], col,
                      parent=root, loc=(lx + (-0.02 if lx < 0 else 0.02), ly + (0.018 if ly > 0 else -0.018), -0.716))

    # 2. Beveled Forest-Green Wool Felt Desk Mat (0.86 x 0.38m)
    make_mesh_obj("SHELL_DESKMAT", bm_box(0.86, 0.38, 0.004), mats["felt"], col,
                  parent=root, loc=(-0.04, -0.03, 0.002), bevel=0.0018, segments=2, uv_scale=2.0)

    # 3. Right Wall Birch Pegboard + Real 3D Over-Ear Studio Headphones (matching ref_desk_peripherals_ortho!)
    peg_grp = make_empty("SHELL_PEGBOARD_GROUP", (1.03, 0.27, -0.345), col=col, parent=root)
    make_mesh_obj("PEGBOARD_SLAB", bm_box(0.36, 0.016, 0.34), mats["birch"], col,
                  parent=peg_grp, loc=(0.0, 0.0, 0.0), bevel=0.004, segments=2)
    # Recessed dark peg holes grid (low-poly shallow discs on front face -Y)
    bm_holes = bmesh.new()
    for gx in range(-3, 4):
        for gz in range(-3, 4):
            sub = bm_cyl(0.0042, 0.0042, 0.002, 10, center=(gx * 0.044, -0.0085, gz * 0.044))
            bmesh.ops.rotate(sub, verts=sub.verts, cent=(gx * 0.044, -0.0085, gz * 0.044),
                             matrix=Euler((math.pi / 2, 0.0, 0.0)).to_matrix())
            mt = bpy.data.meshes.new("_hole")
            sub.to_mesh(mt); sub.free()
            bm_holes.from_mesh(mt); bpy.data.meshes.remove(mt)
    make_mesh_obj("PEGBOARD_HOLES", bm_holes, mats["walnut_dark"], col, parent=peg_grp, smooth=False)
    # Brass mounting peg + sticky note card with terracotta header
    make_mesh_obj("PEGBOARD_BRASS_PEG", bm_cyl(0.0065, 0.0065, 0.046, 14), mats["brass"], col,
                  parent=peg_grp, loc=(-0.068, -0.026, 0.068), rot=(math.pi / 2, 0.0, 0.0), bevel=0.001)
    make_mesh_obj("PEGBOARD_MEMO_CARD", bm_box(0.115, 0.005, 0.145), mats["paper_cream"], col,
                  parent=peg_grp, loc=(0.090, -0.011, 0.030), bevel=0.0008)
    make_mesh_obj("PEGBOARD_MEMO_CLIP", bm_box(0.115, 0.007, 0.020), mats["terracotta"], col,
                  parent=peg_grp, loc=(0.090, -0.012, 0.094), bevel=0.0008)

    # Sculpted 3D Over-Ear Studio Headphones hanging on the brass peg!
    hp = make_empty("PEGBOARD_HEADPHONES_3D", (0.0, 0.0, 0.0), col=col, parent=peg_grp)
    hp.location = Vector((-0.068, -0.036, 0.005))
    # Padded curved headband arc
    hb_pts = []
    for i in range(15):
        a = math.radians(15.0 + (i / 14) * 150.0)
        hb_pts.append((math.cos(a) * 0.060, 0.0, math.sin(a) * 0.064))
    make_mesh_obj("HP_HEADBAND", bm_tube_along_points(hb_pts, 0.0095, 12), mats["leather"], col, parent=hp)
    for sx in (-1, 1):
        # Brushed brass articulated yokes
        make_mesh_obj(f"HP_YOKE_{'L' if sx < 0 else 'R'}",
                      bm_tube_along_points([(sx * 0.058, 0.0, 0.018), (sx * 0.064, 0.0, -0.020)], 0.0042, 10),
                      mats["brass"], col, parent=hp)
        # Matte-black outer cup housing + brass trim ring + plush leather earpad cushion
        make_mesh_obj(f"HP_CUP_{'L' if sx < 0 else 'R'}",
                      bm_cyl(0.032, 0.028, 0.022, 22), mats["anodized"], col,
                      parent=hp, loc=(sx * 0.052, 0.0, -0.032), rot=(0.0, sx * math.pi / 2, 0.0), bevel=0.003)
        make_mesh_obj(f"HP_CUP_RING_{'L' if sx < 0 else 'R'}",
                      bm_cyl(0.027, 0.027, 0.004, 20), mats["brass"], col,
                      parent=hp, loc=(sx * 0.062, 0.0, -0.032), rot=(0.0, sx * math.pi / 2, 0.0))
        make_mesh_obj(f"HP_PAD_{'L' if sx < 0 else 'R'}",
                      bm_cyl(0.031, 0.031, 0.014, 22), mats["leather"], col,
                      parent=hp, loc=(sx * 0.038, 0.0, -0.032), rot=(0.0, sx * math.pi / 2, 0.0), bevel=0.005)

    # 4. Ribbed Japanese Washi Lantern + Dark Wood Wall Bracket (right upper wall)
    lan = make_empty("SHELL_WASHI_LANTERN", (0.84, 0.66, -0.14), col=col, parent=root)
    # Elongated oval ribbed lantern silhouette
    lan_prof = []
    for i in range(17):
        t = i / 16
        z = -0.128 + t * 0.256
        base_r = 0.036 + 0.058 * math.sin(t * math.pi) ** 0.72
        rib = 0.0022 * math.sin(t * 14.0 * math.pi)
        lan_prof.append((max(0.022, base_r + rib), z))
    make_mesh_obj("LANTERN_WASHI_BODY", bm_lathe(lan_prof, 28), mats["washi"], col, parent=lan)
    for rz in (-0.130, 0.130):
        make_mesh_obj("LANTERN_CAP", bm_cyl(0.039, 0.039, 0.014, 20), mats["walnut_dark"], col,
                      parent=lan, loc=(0.0, 0.0, rz), bevel=0.002)
    make_mesh_obj("LANTERN_WALL_ARM", bm_box(0.022, 0.22, 0.022), mats["walnut_dark"], col,
                  parent=lan, loc=(0.0, 0.10, 0.155), bevel=0.003)
    make_mesh_obj("LANTERN_CORD", bm_cyl(0.0028, 0.0028, 0.035, 8), mats["charcoal"], col,
                  parent=lan, loc=(0.0, 0.0, 0.142))
    return root


# ---------------------------------------------------------------------------
# CYCLES LIGHTING & BAKE SCENE (Dual-State Lightmaps + Mini Studio HDRIs)
# ---------------------------------------------------------------------------
def build_bake_enclosure(mats, col):
    """Temporary room walls/window/occluders used during Cycles baking & HDRI capture (not exported to GLB)."""
    enc = make_empty("_BAKE_ENCLOSURE", (0.0, 0.0, 0.0), col=col)
    # Back walls framing window alcove
    make_mesh_obj("_W_LEFT", bm_box(1.95, 0.18, 2.8), mats["shikkui"], col, parent=enc, loc=(-1.625, 0.45, 0.55))
    make_mesh_obj("_W_RIGHT", bm_box(1.95, 0.18, 2.8), mats["shikkui"], col, parent=enc, loc=(1.625, 0.45, 0.55))
    make_mesh_obj("_W_BOT", bm_box(1.30, 0.18, 0.865), mats["shikkui"], col, parent=enc, loc=(0.0, 0.45, -0.4175))
    make_mesh_obj("_W_TOP", bm_box(1.30, 0.18, 1.085), mats["shikkui"], col, parent=enc, loc=(0.0, 0.45, 1.4075))
    make_mesh_obj("_W_SIDE_L", bm_box(0.10, 4.16, 2.5), mats["shikkui"], col, parent=enc, loc=(-1.65, -1.59, 0.45))
    make_mesh_obj("_W_SIDE_R", bm_box(0.10, 4.16, 2.5), mats["shikkui"], col, parent=enc, loc=(1.65, -1.59, 0.45))
    make_mesh_obj("_W_CEIL", bm_box(3.5, 4.26, 0.08), mats["shikkui"], col, parent=enc, loc=(0.0, -1.59, 1.64))
    make_mesh_obj("_W_FLOOR", bm_box(3.6, 4.3, 0.05), mats["walnut_dark"], col, parent=enc, loc=(0.0, -1.56, -0.76))
    # Window cedar sill & beams (hashira/nageshi)
    make_mesh_obj("_WIN_SILL", bm_box(1.38, 0.23, 0.036), mats["walnut_dark"], col, parent=enc, loc=(0.0, 0.425, 0.015), bevel=0.003)
    make_mesh_obj("_WIN_HEAD", bm_box(1.34, 0.20, 0.040), mats["walnut_dark"], col, parent=enc, loc=(0.0, 0.44, 0.865), bevel=0.003)
    # Approximate proxy occluders for existing v5.0 GLBs (Trophy, Watch, Arisu, Notebook) so their AO bakes into the desk!
    make_mesh_obj("_OCC_WATCH", bm_box(0.062, 0.068, 0.052), mats["walnut_dark"], col, parent=enc, loc=(0.18, -0.12, 0.026))
    make_mesh_obj("_OCC_TROPHY", bm_box(0.120, 0.050, 0.160), mats["paper_cream"], col, parent=enc, loc=(0.36, 0.22, 0.080))
    make_mesh_obj("_OCC_ARISU", bm_cyl(0.042, 0.032, 0.135, 16), mats["paper_cream"], col, parent=enc, loc=(0.46, 0.14, 0.068))
    make_mesh_obj("_OCC_NOTEBOOK", bm_box(0.236, 0.184, 0.012), mats["paper_cream"], col, parent=enc, loc=(0.48, -0.10, 0.006))
    return enc


def setup_cycles_lighting(mode="midnight"):
    # Remove old lights
    for obj in list(bpy.data.objects):
        if obj.type == "LIGHT":
            bpy.data.objects.remove(obj, do_unlink=True)

    world = bpy.context.scene.world or bpy.data.worlds.new("StudioWorld")
    bpy.context.scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    bg = nt.nodes.get("Background")
    if bg:
        if mode == "midnight":
            bg.inputs["Color"].default_value = (0.045, 0.085, 0.135, 1.0)
            bg.inputs["Strength"].default_value = 0.75
        else:
            bg.inputs["Color"].default_value = (0.76, 0.84, 0.90, 1.0)
            bg.inputs["Strength"].default_value = 1.65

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
            ldata.spot_size = math.radians(78.0)
            ldata.spot_blend = 0.65
        lobj = bpy.data.objects.new(name, ldata)
        lobj.location = to_bl(*loc_three)
        lobj.rotation_euler = Euler(rot_euler, "XYZ")
        bpy.context.scene.collection.objects.link(lobj)
        return lobj

    if mode == "midnight":
        # Warm 2800K Banker's Lamp Pool
        add_light("L_BANKER_SPOT", "SPOT", (-0.45, 0.30, -0.22), energy=26.0, color=(1.0, 0.70, 0.38),
                  size=0.06, rot_euler=(math.radians(18), math.radians(-26), 0.0))
        # Washi Lantern Warm Ambient Fill
        add_light("L_LANTERN", "POINT", (0.84, 0.66, -0.14), energy=18.0, color=(1.0, 0.68, 0.36), size=0.14)
        # Soft Matcha Monitor Bounce
        add_light("L_MONITOR", "AREA", (-0.08, 0.26, -0.09), energy=3.8, color=(0.66, 0.88, 0.74),
                  size=0.42, rot_euler=(math.radians(-85), 0.0, 0.0))
        # Cool Moonlit Window Key from outside
        add_light("L_MOON_WINDOW", "AREA", (0.20, 0.85, -1.15), energy=55.0, color=(0.48, 0.68, 0.94),
                  size=1.1, rot_euler=(math.radians(62), 0.0, math.radians(-8)))
    else:
        # Kyoto Morning Mist Window Daylight
        add_light("L_MORNING_WINDOW", "AREA", (0.15, 0.92, -1.05), energy=150.0, color=(0.94, 0.97, 1.0),
                  size=1.35, rot_euler=(math.radians(58), 0.0, math.radians(-6)))
        # Subtle Warm Fill Bounce inside room
        add_light("L_MORNING_FILL", "AREA", (-0.30, 0.95, 0.85), energy=22.0, color=(1.0, 0.94, 0.86),
                  size=1.2, rot_euler=(math.radians(-50), 0.0, 0.0))
        add_light("L_BANKER_DAY", "POINT", (-0.45, 0.28, -0.22), energy=2.5, color=(1.0, 0.78, 0.48), size=0.06)


def configure_cycles(samples=48):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 4
    scene.cycles.diffuse_bounces = 3
    scene.cycles.glossy_bounces = 2
    scene.view_settings.view_transform = "AgX" if "AgX" in [i.identifier for i in scene.view_settings.bl_rna.properties["view_transform"].enum_items] else "Filmic"


def prepare_shell_lightmap_uvs(shell_objs):
    """Apply bevel modifiers cleanly and create non-overlapping UV1 (UVMap_Lightmap) across static shell."""
    bpy.ops.object.select_all(action="DESELECT")
    for obj in shell_objs:
        bpy.context.view_layer.objects.active = obj
        obj.select_set(True)
        for mod in list(obj.modifiers):
            try:
                bpy.ops.object.modifier_apply(modifier=mod.name)
            except Exception:
                pass
        if "UVMap" not in obj.data.uv_layers:
            obj.data.uv_layers.new(name="UVMap")
        lm_uv = obj.data.uv_layers.get("UVMap_Lightmap") or obj.data.uv_layers.new(name="UVMap_Lightmap")
        obj.data.uv_layers.active = lm_uv
        lm_uv.active_render = False
        obj.select_set(False)

    # Multi-object edit-mode Smart UV Project so all static shell meshes share ONE packed UV1 atlas!
    bpy.ops.object.select_all(action="DESELECT")
    for obj in shell_objs:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = shell_objs[0]
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(66.0), island_margin=0.012, area_weight=0.0, correct_aspect=True, scale_to_bounds=True)
    bpy.ops.object.mode_set(mode="OBJECT")
    bpy.ops.object.select_all(action="DESELECT")


def bake_lightmap_pass(shell_objs, out_path, mode):
    setup_cycles_lighting(mode)
    configure_cycles(samples=40)
    img_name = f"LM_{mode}"
    img = bpy.data.images.new(img_name, width=1024, height=1024, alpha=False, float_buffer=False)
    img.colorspace_settings.name = "sRGB"

    # Temporarily attach an unconnected ImageTexture target node to each shell material
    temp_nodes = []
    seen_mats = set()
    for obj in shell_objs:
        for mat in obj.data.materials:
            if not mat or mat in seen_mats or not mat.use_nodes:
                continue
            seen_mats.add(mat)
            nt = mat.node_tree
            node = nt.nodes.new("ShaderNodeTexImage")
            node.image = img
            for n in nt.nodes:
                n.select = False
            node.select = True
            nt.nodes.active = node
            temp_nodes.append((nt, node))

    bpy.ops.object.select_all(action="DESELECT")
    for obj in shell_objs:
        obj.select_set(True)
        lm_uv = obj.data.uv_layers.get("UVMap_Lightmap")
        if lm_uv:
            obj.data.uv_layers.active = lm_uv
    bpy.context.view_layer.objects.active = shell_objs[0]

    scene = bpy.context.scene
    scene.render.bake.use_pass_direct = True
    scene.render.bake.use_pass_indirect = True
    scene.render.bake.use_pass_color = False
    scene.render.bake.margin = 8
    scene.render.bake.use_clear = True

    print(f"[Cycles] Baking {mode} lightmap (1024x1024, denoised)...")
    bpy.ops.object.bake(type="DIFFUSE")

    scene.render.image_settings.file_format = "WEBP"
    scene.render.image_settings.quality = 88
    img.save_render(out_path, scene=scene)
    print(f"[Cycles] Saved lightmap: {out_path}")

    # Clean up temporary bake nodes & restore UV0 as primary active UV
    for nt, node in temp_nodes:
        nt.nodes.remove(node)
    for obj in shell_objs:
        uv0 = obj.data.uv_layers.get("UVMap")
        if uv0:
            obj.data.uv_layers.active = uv0
    bpy.data.images.remove(img)


def render_mini_hdri(out_path, mode):
    setup_cycles_lighting(mode)
    configure_cycles(samples=24)
    cam_data = bpy.data.cameras.new(f"HDRI_Cam_{mode}")
    cam_data.type = "PANO"
    cam_data.panorama_type = "EQUIRECTANGULAR"
    cam_obj = bpy.data.objects.new(f"HDRI_Cam_{mode}", cam_data)
    cam_obj.location = to_bl(0.0, 0.28, 0.02)
    cam_obj.rotation_euler = Euler((math.pi / 2, 0.0, 0.0), "XYZ")
    bpy.context.scene.collection.objects.link(cam_obj)

    scene = bpy.context.scene
    scene.camera = cam_obj
    scene.render.resolution_x = 256
    scene.render.resolution_y = 128
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "HDR"
    scene.render.filepath = out_path
    print(f"[Cycles] Rendering mini studio HDRI ({mode})...")
    bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(cam_obj, do_unlink=True)
    bpy.data.cameras.remove(cam_data, do_unlink=True)
    print(f"[Cycles] Saved HDRI: {out_path}")


def render_qa_preview(out_path, mode, cam_three, tgt_three, res=(960, 540)):
    setup_cycles_lighting(mode)
    configure_cycles(samples=28)
    cam_data = bpy.data.cameras.new("QA_Cam")
    cam_data.lens = 36.0
    cam_obj = bpy.data.objects.new("QA_Cam", cam_data)
    cam_obj.location = to_bl(*cam_three)
    direction = to_bl(*tgt_three) - cam_obj.location
    cam_obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.collection.objects.link(cam_obj)

    scene = bpy.context.scene
    scene.camera = cam_obj
    scene.render.resolution_x = res[0]
    scene.render.resolution_y = res[1]
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.filepath = out_path
    bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(cam_obj, do_unlink=True)
    bpy.data.cameras.remove(cam_data, do_unlink=True)
    print(f"[QA] Saved preview: {out_path}")


def export_collection_glb(col, out_path):
    bpy.ops.object.select_all(action="DESELECT")
    for obj in col.all_objects:
        obj.select_set(True)
    bpy.ops.export_scene.gltf(
        filepath=out_path,
        export_format="GLB",
        use_selection=True,
        export_yup=True,
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_cameras=False,
        export_lights=False,
    )
    print(f"[Export] Wrote {out_path} ({os.path.getsize(out_path) / 1024:.1f} KB)")


def main():
    clear_scene()
    mats = create_material_library()

    col_shell = ensure_collection("EXPORT_STUDIO_SHELL")
    col_props = ensure_collection("EXPORT_HERO_PROPS")
    col_enclosure = ensure_collection("BAKE_ENCLOSURE_ONLY")

    print("[Build] Modeling studio shell, pegboard headphones, washi lantern & 6 hero props...")
    build_studio_shell_and_decor(mats, col_shell)
    build_bankers_lamp(mats, col_props)
    build_turntable(mats, col_props)
    build_matcha_chawan(mats, col_props)
    build_handheld(mats, col_props)
    build_monitor_and_peripherals(mats, col_props)
    build_celengan_phone(mats, col_props)
    build_bake_enclosure(mats, col_enclosure)

    # Prepare UV1 (UVMap_Lightmap) on static shell tabletop/mat/pegboard for Dual-State Cycles Lightmap Baking
    shell_mesh_objs = [o for o in col_shell.all_objects if o.type == "MESH"]
    prepare_shell_lightmap_uvs(shell_mesh_objs)

    # Bake Dual-State Lightmaps (Midnight + Morning)
    bake_lightmap_pass(shell_mesh_objs, os.path.join(TEX_OUT, "lightmap-midnight.webp"), "midnight")
    bake_lightmap_pass(shell_mesh_objs, os.path.join(TEX_OUT, "lightmap-morning.webp"), "morning")

    # Render Dual Mini Studio HDRIs (256x128)
    render_mini_hdri(os.path.join(TEX_OUT, "env-midnight.hdr"), "midnight")
    render_mini_hdri(os.path.join(TEX_OUT, "env-morning.hdr"), "morning")

    # Render QA Previews (Midnight Overview, Morning Overview, Audio/Lamp Close-Up)
    render_qa_preview(os.path.join(QA_OUT, "qa_midnight_overview.png"), "midnight", (0.20, 0.72, 1.56), (0.0, 0.22, -0.08))
    render_qa_preview(os.path.join(QA_OUT, "qa_morning_overview.png"), "morning", (0.20, 0.72, 1.56), (0.0, 0.22, -0.08))
    render_qa_preview(os.path.join(QA_OUT, "qa_closeup_lamp_turntable.png"), "midnight", (-0.18, 0.38, 0.42), (-0.46, 0.14, -0.10))

    # Export clean GLBs (without temporary bake enclosure)
    export_collection_glb(col_shell, os.path.join(MODELS_OUT, "studio-craft-shell.glb"))
    export_collection_glb(col_props, os.path.join(MODELS_OUT, "desk-hero-props-v6.glb"))
    print("[Done] Blender 4.2 v6.0 studio build, Cycles dual-state baking, and GLB export complete!")


if __name__ == "__main__":
    main()

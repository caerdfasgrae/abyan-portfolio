#!/usr/bin/env python3
"""
Desk v6.0 Deterministic Studio Asset, PBR Map, Dual-State Lightmap & Mini-HDRI Builder.
Grounded in Nano Banana 3 6-View Orthographic & Exploded Assembly Blueprints.
Pure Python + NumPy + Pillow -> 100% glTF 2.0 compliant, clean beveled low-poly topology.

Outputs:
  - public/models/desk/studio-craft-shell.glb  (Beveled walnut desk, felt mat, birch 3D pegboard + headphones, ribbed washi lantern)
  - public/models/desk/desk-hero-props-v6.glb  (Banker's lamp, direct-drive turntable, matcha chawan+chasen, sage handheld, 75% monitor/kbd/mouse rig, CelenganKita phone)
  - public/textures/desk/lightmap-midnight.webp (1024x1024 UV1 baked GI + soft contact AO)
  - public/textures/desk/lightmap-morning.webp  (1024x1024 UV1 baked daylight GI + soft contact AO)
  - public/textures/desk/env-midnight.hdr       (256x128 Radiance RGBE studio HDRI)
  - public/textures/desk/env-morning.hdr        (256x128 Radiance RGBE studio HDRI)
"""
from __future__ import annotations

import io
import json
import math
import struct
from pathlib import Path
from typing import Any

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SCRIPT_DIR = Path(__file__).resolve().parent
REPO_ROOT = SCRIPT_DIR.parent.parent
OUT_MODELS = REPO_ROOT / "public" / "models" / "desk"
OUT_TEX = REPO_ROOT / "public" / "textures" / "desk"
OUT_MODELS.mkdir(parents=True, exist_ok=True)
OUT_TEX.mkdir(parents=True, exist_ok=True)


# ---------------------------------------------------------------------------
# Minimal, Zero-Dependency glTF 2.0 Binary (.glb) Packager (UV0 + UV1 Ready)
# ---------------------------------------------------------------------------
class GlbBuilder:
    def __init__(self) -> None:
        self.buf = bytearray()
        self.buffer_views: list[dict[str, Any]] = []
        self.accessors: list[dict[str, Any]] = []
        self.images: list[dict[str, Any]] = []
        self.textures: list[dict[str, Any]] = []
        self.samplers: list[dict[str, Any]] = [
            {"magFilter": 9729, "minFilter": 9987, "wrapS": 10497, "wrapT": 10497},
            {"magFilter": 9729, "minFilter": 9987, "wrapS": 33071, "wrapT": 33071},
        ]
        self.materials: list[dict[str, Any]] = []
        self.meshes: list[dict[str, Any]] = []
        self.nodes: list[dict[str, Any]] = []
        self.extensions_used: set[str] = set()

    def _pad4(self) -> None:
        rem = len(self.buf) % 4
        if rem:
            self.buf.extend(b"\x00" * (4 - rem))

    def add_bytes(self, data: bytes, target: int | None = None) -> int:
        self._pad4()
        offset = len(self.buf)
        self.buf.extend(data)
        bv: dict[str, Any] = {"buffer": 0, "byteOffset": offset, "byteLength": len(data)}
        if target is not None:
            bv["target"] = target
        idx = len(self.buffer_views)
        self.buffer_views.append(bv)
        return idx

    def add_accessor(
        self, arr: np.ndarray, acc_type: str, comp_type: int,
        target: int | None = None, calc_minmax: bool = False,
    ) -> int:
        arr = np.ascontiguousarray(arr)
        bv_idx = self.add_bytes(arr.tobytes(), target=target)
        acc: dict[str, Any] = {
            "bufferView": bv_idx,
            "componentType": comp_type,
            "count": int(len(arr)),
            "type": acc_type,
        }
        if calc_minmax and len(arr) > 0:
            acc["min"] = [float(x) for x in arr.min(axis=0)]
            acc["max"] = [float(x) for x in arr.max(axis=0)]
        idx = len(self.accessors)
        self.accessors.append(acc)
        return idx

    def add_texture_pil(self, img: Image.Image, fmt: str = "PNG", quality: int = 86, sampler: int = 0) -> int:
        bio = io.BytesIO()
        if fmt.upper() == "WEBP":
            img.save(bio, "WEBP", quality=quality, method=5)
            mime = "image/webp"
            self.extensions_used.add("EXT_texture_webp")
        else:
            img.save(bio, "PNG", optimize=True)
            mime = "image/png"
        bv_idx = self.add_bytes(bio.getvalue())
        img_idx = len(self.images)
        self.images.append({"bufferView": bv_idx, "mimeType": mime})
        tex_idx = len(self.textures)
        self.textures.append({"sampler": sampler, "source": img_idx})
        return tex_idx

    def add_material(
        self,
        name: str,
        color: tuple[float, float, float, float] = (1, 1, 1, 1),
        metallic: float = 0.0,
        roughness: float = 0.6,
        emissive: tuple[float, float, float] | None = None,
        emissive_strength: float = 1.0,
        base_tex: int | None = None,
        normal_tex: int | None = None,
        normal_scale: float = 1.0,
        orm_tex: int | None = None,
        double_sided: bool = False,
        unlit: bool = False,
    ) -> int:
        pbr: dict[str, Any] = {
            "baseColorFactor": [float(c) for c in color],
            "metallicFactor": float(metallic),
            "roughnessFactor": float(roughness),
        }
        if base_tex is not None:
            pbr["baseColorTexture"] = {"index": base_tex}
        if orm_tex is not None:
            pbr["metallicRoughnessTexture"] = {"index": orm_tex}
        mat: dict[str, Any] = {"name": name, "pbrMetallicRoughness": pbr}
        if normal_tex is not None:
            mat["normalTexture"] = {"index": normal_tex, "scale": float(normal_scale)}
        if orm_tex is not None:
            mat["occlusionTexture"] = {"index": orm_tex, "strength": 0.65}
        if emissive is not None:
            mat["emissiveFactor"] = [float(c) for c in emissive]
            if emissive_strength > 1.001:
                mat.setdefault("extensions", {})["KHR_materials_emissive_strength"] = {
                    "emissiveStrength": float(emissive_strength)
                }
                self.extensions_used.add("KHR_materials_emissive_strength")
        if double_sided:
            mat["doubleSided"] = True
        if unlit:
            mat.setdefault("extensions", {})["KHR_materials_unlit"] = {}
            self.extensions_used.add("KHR_materials_unlit")
        idx = len(self.materials)
        self.materials.append(mat)
        return idx

    def add_mesh(
        self,
        name: str,
        pos: np.ndarray,
        nrm: np.ndarray,
        uv0: np.ndarray,
        indices: np.ndarray,
        mat_idx: int,
        uv1: np.ndarray | None = None,
    ) -> int:
        attrs: dict[str, int] = {
            "POSITION": self.add_accessor(pos.astype(np.float32), "VEC3", 5126, 34962, calc_minmax=True),
            "NORMAL": self.add_accessor(nrm.astype(np.float32), "VEC3", 5126, 34962),
            "TEXCOORD_0": self.add_accessor(uv0.astype(np.float32), "VEC2", 5126, 34962),
        }
        if uv1 is not None:
            attrs["TEXCOORD_1"] = self.add_accessor(uv1.astype(np.float32), "VEC2", 5126, 34962)
        comp = 5123 if int(indices.max()) < 65535 else 5125
        dtype = np.uint16 if comp == 5123 else np.uint32
        idx_acc = self.add_accessor(indices.astype(dtype), "SCALAR", comp, 34963)
        mesh_idx = len(self.meshes)
        self.meshes.append({"name": name, "primitives": [{"attributes": attrs, "indices": idx_acc, "material": mat_idx}]})
        return mesh_idx

    def add_node(
        self,
        name: str,
        mesh: int | None = None,
        children: list[int] | None = None,
        translation: tuple[float, float, float] | None = None,
        rotation_euler_xyz: tuple[float, float, float] | None = None,
        scale: tuple[float, float, float] | None = None,
    ) -> int:
        node: dict[str, Any] = {"name": name}
        if mesh is not None:
            node["mesh"] = mesh
        if children:
            node["children"] = list(children)
        if translation is not None:
            node["translation"] = [float(x) for x in translation]
        if rotation_euler_xyz is not None:
            node["rotation"] = euler_xyz_to_quat(*rotation_euler_xyz)
        if scale is not None:
            node["scale"] = [float(x) for x in scale]
        idx = len(self.nodes)
        self.nodes.append(node)
        return idx

    def write(self, path: Path, root_nodes: list[int]) -> None:
        self._pad4()
        gltf: dict[str, Any] = {
            "asset": {"version": "2.0", "generator": "Abyan Desk v6.0 Studio Craft Builder"},
            "scene": 0,
            "scenes": [{"name": "DeskV6", "nodes": root_nodes}],
            "nodes": self.nodes,
            "meshes": self.meshes,
            "materials": self.materials,
            "accessors": self.accessors,
            "bufferViews": self.buffer_views,
            "buffers": [{"byteLength": len(self.buf)}],
        }
        if self.samplers and self.textures:
            gltf["samplers"] = self.samplers
            gltf["textures"] = self.textures
            gltf["images"] = self.images
        if self.extensions_used:
            gltf["extensionsUsed"] = sorted(self.extensions_used)

        json_bytes = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
        while len(json_bytes) % 4:
            json_bytes += b" "
        total_len = 12 + 8 + len(json_bytes) + 8 + len(self.buf)
        with open(path, "wb") as f:
            f.write(struct.pack("<III", 0x46546C67, 2, total_len))
            f.write(struct.pack("<II", len(json_bytes), 0x4E4F534A))
            f.write(json_bytes)
            f.write(struct.pack("<II", len(self.buf), 0x004E4942))
            f.write(self.buf)


def euler_xyz_to_quat(rx: float, ry: float, rz: float) -> list[float]:
    cx, sx = math.cos(rx * 0.5), math.sin(rx * 0.5)
    cy, sy = math.cos(ry * 0.5), math.sin(ry * 0.5)
    cz, sz = math.cos(rz * 0.5), math.sin(rz * 0.5)
    return [
        sx * cy * cz + cx * sy * sz,
        cx * sy * cz - sx * cy * sz,
        cx * cy * sz + sx * sy * cz,
        cx * cy * cz - sx * sy * sz,
    ]


# ---------------------------------------------------------------------------
# CLEAN BEVELED / SCULPTED GEOMETRY GENERATORS (Three.js +Y Up Right-Handed)
# ---------------------------------------------------------------------------
def compute_smooth_normals(pos: np.ndarray, idx: np.ndarray) -> np.ndarray:
    tris = idx.reshape(-1, 3)
    v0, v1, v2 = pos[tris[:, 0]], pos[tris[:, 1]], pos[tris[:, 2]]
    fn = np.cross(v1 - v0, v2 - v0)
    nrm = np.zeros_like(pos, dtype=np.float32)
    np.add.at(nrm, tris[:, 0], fn)
    np.add.at(nrm, tris[:, 1], fn)
    np.add.at(nrm, tris[:, 2], fn)
    lens = np.linalg.norm(nrm, axis=1, keepdims=True)
    return nrm / np.maximum(lens, 1e-8)


def merge_parts(parts: list[tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray]]) -> tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray]:
    all_p, all_n, all_u, all_i = [], [], [], []
    offset = 0
    for p, n, u, i in parts:
        all_p.append(p.astype(np.float32))
        all_n.append(n.astype(np.float32))
        all_u.append(u.astype(np.float32))
        all_i.append(i.astype(np.uint32) + offset)
        offset += len(p)
    return np.vstack(all_p), np.vstack(all_n), np.vstack(all_u), np.concatenate(all_i)


def transform_geom(
    geom: tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray],
    t: tuple[float, float, float] = (0, 0, 0),
    r: tuple[float, float, float] = (0, 0, 0),
    s: tuple[float, float, float] = (1, 1, 1),
) -> tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray]:
    pos, nrm, uv, idx = geom
    p = pos * np.array(s, dtype=np.float32)
    n = nrm / np.maximum(np.array(s, dtype=np.float32), 1e-6)
    rx, ry, rz = r
    cx, sx = math.cos(rx), math.sin(rx)
    cy, sy = math.cos(ry), math.sin(ry)
    cz, sz = math.cos(rz), math.sin(rz)
    Rx = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]], dtype=np.float32)
    Ry = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]], dtype=np.float32)
    Rz = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]], dtype=np.float32)
    R = Rz @ Ry @ Rx
    p = p @ R.T + np.array(t, dtype=np.float32)
    n = n @ R.T
    n = n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-8)
    return p, n, uv.copy(), idx.copy()


def ensure_outward_winding(pos: np.ndarray, idx: np.ndarray) -> np.ndarray:
    """Guarantees CCW outward-facing winding on closed convex/star-shaped shells (zero inside-out culling)."""
    tris = idx.reshape(-1, 3).copy()
    center = pos.mean(axis=0)
    v0, v1, v2 = pos[tris[:, 0]], pos[tris[:, 1]], pos[tris[:, 2]]
    fn = np.cross(v1 - v0, v2 - v0)
    tri_c = (v0 + v1 + v2) / 3.0 - center
    signed_vol = float(np.sum(np.einsum("ij,ij->i", fn, tri_c)))
    if signed_vol < 0.0:
        tris = tris[:, [0, 2, 1]]
    return tris.reshape(-1).astype(np.uint32)


def gen_beveled_box(w: float, h: float, d: float, bevel: float = 0.003, segs: int = 2) -> tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray]:
    """
    Watertight 6-face RoundedBoxGeometry (exact Three.js RoundedBox algorithm).
    Guarantees solid flat top/bottom/side faces, crisp beveled edges, outward CCW normals, and zero holes.
    """
    b = min(bevel, w * 0.42, h * 0.42, d * 0.42)
    hx, hy, hz = w * 0.5 - b, h * 0.5 - b, d * 0.5 - b
    hw, hh, hd = w * 0.5, h * 0.5, d * 0.5
    s = max(1, segs)

    # 1D grid along [-1, 1] with extra samples concentrated in the bevel border zones
    def axis_samples(half_len: float) -> list[float]:
        if b <= 1e-6 or half_len <= b + 1e-6:
            return [-half_len, half_len]
        core = half_len - b
        neg = [-half_len + (b * i / s) for i in range(s + 1)]
        pos = [core + (b * i / s) for i in range(s + 1)]
        return neg + pos

    xs = axis_samples(hw)
    ys = axis_samples(hh)
    zs = axis_samples(hd)

    # 6 outward-oriented faces: (u_vals, v_vals, map_uv_to_xyz, uv_norm_u, uv_norm_v)
    faces_spec = [
        # +Y Top (CCW looking from +Y: u=+X, v=-Z -> cross(+X, -Z) = +Y)
        (xs, list(reversed(zs)), lambda u, v: (u, hh, v), w, d),
        # -Y Bottom (u=+X, v=+Z -> cross(+X, +Z) = -Y)
        (xs, zs, lambda u, v: (u, -hh, v), w, d),
        # +Z Front (u=+X, v=+Y -> cross(+X, +Y) = +Z)
        (xs, ys, lambda u, v: (u, v, hd), w, h),
        # -Z Back (u=-X, v=+Y -> cross(-X, +Y) = -Z)
        (list(reversed(xs)), ys, lambda u, v: (u, v, -hd), w, h),
        # +X Right (u=-Z, v=+Y -> cross(-Z, +Y) = +X)
        (list(reversed(zs)), ys, lambda u, v: (hw, v, u), d, h),
        # -X Left (u=+Z, v=+Y -> cross(+Z, +Y) = -X)
        (zs, ys, lambda u, v: (-hw, v, u), d, h),
    ]

    verts: list[tuple[float, float, float]] = []
    norms: list[tuple[float, float, float]] = []
    uvs: list[tuple[float, float]] = []
    idx: list[int] = []

    for u_vals, v_vals, fn, su, sv in faces_spec:
        base = len(verts)
        nu, nv = len(u_vals), len(v_vals)
        for v in v_vals:
            for u in u_vals:
                x, y, z = fn(u, v)
                cx = max(-hx, min(hx, x))
                cy = max(-hy, min(hy, y))
                cz = max(-hz, min(hz, z))
                dx, dy, dz = x - cx, y - cy, z - cz
                ln = math.sqrt(dx * dx + dy * dy + dz * dz)
                if ln > 1e-8:
                    nx, ny, nz = dx / ln, dy / ln, dz / ln
                    px, py, pz = cx + nx * b, cy + ny * b, cz + nz * b
                else:
                    # Exact flat interior normal
                    ax, ay, az = abs(x) / max(hw, 1e-6), abs(y) / max(hh, 1e-6), abs(z) / max(hd, 1e-6)
                    if ay >= ax and ay >= az:
                        nx, ny, nz = 0.0, math.copysign(1.0, y), 0.0
                    elif ax >= ay and ax >= az:
                        nx, ny, nz = math.copysign(1.0, x), 0.0, 0.0
                    else:
                        nx, ny, nz = 0.0, 0.0, math.copysign(1.0, z)
                    px, py, pz = x, y, z
                verts.append((px, py, pz))
                norms.append((nx, ny, nz))
                uvs.append((u / max(su, 1e-4) + 0.5, v / max(sv, 1e-4) + 0.5))

        for iv in range(nv - 1):
            for iu in range(nu - 1):
                a = base + iv * nu + iu
                b_i = a + 1
                c = a + nu
                d_i = c + 1
                idx.extend([a, b_i, d_i, a, d_i, c])

    return (
        np.array(verts, dtype=np.float32),
        np.array(norms, dtype=np.float32),
        np.array(uvs, dtype=np.float32),
        np.array(idx, dtype=np.uint32),
    )


def gen_lathe(profile_ry: list[tuple[float, float]], segs: int = 32) -> tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray]:
    """Revolve (radius, y) profile around +Y axis cleanly with proper CCW outward winding."""
    verts, uvs = [], []
    m = len(profile_ry)
    for k, (r, y) in enumerate(profile_ry):
        v_coord = k / max(1, m - 1)
        for i in range(segs + 1):
            u_coord = i / segs
            ang = u_coord * math.tau
            verts.append((math.cos(ang) * r, y, math.sin(ang) * r))
            uvs.append((u_coord, v_coord))
    idx = []
    stride = segs + 1
    for k in range(m - 1):
        for i in range(segs):
            a = k * stride + i
            b = a + 1
            c = a + stride
            d = c + 1
            idx.extend([a, c, b, b, c, d])
    pos = np.array(verts, dtype=np.float32)
    idx_arr = ensure_outward_winding(pos, np.array(idx, dtype=np.uint32))
    nrm = compute_smooth_normals(pos, idx_arr)
    return pos, nrm, np.array(uvs, dtype=np.float32), idx_arr


def gen_cyl(r_bot: float, r_top: float, h: float, segs: int = 24, bevel: float = 0.001) -> tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray]:
    hh = h * 0.5
    b = min(bevel, h * 0.25, min(r_bot, r_top) * 0.25)
    if b > 1e-5:
        prof = [
            (0.0, -hh), (max(0.0, r_bot - b), -hh), (r_bot, -hh + b),
            (r_top, hh - b), (max(0.0, r_top - b), hh), (0.0, hh),
        ]
    else:
        prof = [(0.0, -hh), (r_bot, -hh), (r_top, hh), (0.0, hh)]
    return gen_lathe(prof, segs)


def gen_tube(points: list[tuple[float, float, float]], radius: float, segs: int = 12) -> tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray]:
    pts = [np.array(p, dtype=np.float32) for p in points]
    verts, uvs = [], []
    n_pts = len(pts)
    for k, p in enumerate(pts):
        if k == 0:
            tang = pts[1] - pts[0]
        elif k == n_pts - 1:
            tang = pts[-1] - pts[-2]
        else:
            tang = (pts[k + 1] - pts[k - 1])
        tang = tang / max(float(np.linalg.norm(tang)), 1e-8)
        up = np.array([0, 1, 0], dtype=np.float32) if abs(float(tang[1])) < 0.92 else np.array([1, 0, 0], dtype=np.float32)
        side = np.cross(tang, up)
        side /= max(float(np.linalg.norm(side)), 1e-8)
        binorm = np.cross(side, tang)
        v_coord = k / max(1, n_pts - 1)
        for i in range(segs + 1):
            u_coord = i / segs
            a = u_coord * math.tau
            v = p + (side * math.cos(a) + binorm * math.sin(a)) * radius
            verts.append(v)
            uvs.append((u_coord, v_coord))
    idx = []
    stride = segs + 1
    for k in range(n_pts - 1):
        for i in range(segs):
            a = k * stride + i
            b = a + 1
            c = a + stride
            d = c + 1
            idx.extend([a, b, c, b, d, c])
    pos = np.array(verts, dtype=np.float32)
    idx_arr = ensure_outward_winding(pos, np.array(idx, dtype=np.uint32))
    nrm = compute_smooth_normals(pos, idx_arr)
    return pos, nrm, np.array(uvs, dtype=np.float32), idx_arr


def gen_banker_shade(rx: float, ry: float, length_z: float, thick: float = 0.0045) -> tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray]:
    """Classic arched emerald-green banker's lamp hood extruded along Z."""
    arc_segs = 18
    hz = length_z * 0.5
    # Closed ring cross-section (outer arc + inner arc back)
    ring_2d = []
    for i in range(arc_segs + 1):
        ang = math.radians(-16.0 + (i / arc_segs) * 212.0)
        ring_2d.append((math.cos(ang) * rx, math.sin(ang) * ry))
    for i in range(arc_segs, -1, -1):
        ang = math.radians(-16.0 + (i / arc_segs) * 212.0)
        ring_2d.append((math.cos(ang) * (rx - thick), math.sin(ang) * (ry - thick)))

    m = len(ring_2d)
    z_slices = [-hz, -hz + 0.004, hz - 0.004, hz]
    s_scales = [0.975, 1.0, 1.0, 0.975]
    verts, uvs = [], []
    for zi, (z_val, sc) in enumerate(zip(z_slices, s_scales)):
        for k, (px, py) in enumerate(ring_2d):
            verts.append((px * sc, py * sc, z_val))
            uvs.append((k / m, zi / 3.0))
    idx = []
    for zi in range(len(z_slices) - 1):
        base0 = zi * m
        base1 = (zi + 1) * m
        for k in range(m):
            kn = (k + 1) % m
            idx.extend([base0 + k, base0 + kn, base1 + k, base0 + kn, base1 + kn, base1 + k])
    # Endcaps (front/back arch faces)
    pos = np.array(verts, dtype=np.float32)
    idx_arr = np.array(idx, dtype=np.uint32)
    nrm = compute_smooth_normals(pos, idx_arr)
    return pos, nrm, np.array(uvs, dtype=np.float32), idx_arr


def gen_screen_quad(w: float, h: float, facing: str = "+Z") -> tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray]:
    hw, hh = w * 0.5, h * 0.5
    if facing == "+Z":
        pos = np.array([[-hw, -hh, 0], [hw, -hh, 0], [hw, hh, 0], [-hw, hh, 0]], dtype=np.float32)
        nrm = np.array([[0, 0, 1]] * 4, dtype=np.float32)
    else:  # +Y (handheld screen lying flat)
        pos = np.array([[-hw, 0, hh], [hw, 0, hh], [hw, 0, -hh], [-hw, 0, -hh]], dtype=np.float32)
        nrm = np.array([[0, 1, 0]] * 4, dtype=np.float32)
    # Upright UV coordinates matching Three.js CanvasTexture (flipY=true): (0,0)=bottom-left, (1,1)=top-right
    uv = np.array([[0, 0], [1, 0], [1, 1], [0, 1]], dtype=np.float32)
    idx = np.array([0, 1, 2, 0, 2, 3], dtype=np.uint32)
    return pos, nrm, uv, idx


# ---------------------------------------------------------------------------
# PROCEDURAL PBR TEXTURES (Walnut Normal+ORM, Felt Normal+ORM, Matcha Crema)
# ---------------------------------------------------------------------------
def build_walnut_pbr(size: int = 512) -> tuple[Image.Image, Image.Image, Image.Image]:
    y, x = np.mgrid[0:size, 0:size].astype(np.float32)
    u, v = x / size, y / size
    rng = np.random.default_rng(42)
    # Rich horizontal walnut grain planks with organic waviness & fine pores
    wave = np.sin(v * 26.0 * math.pi + np.sin(u * 5.0 * math.pi) * 2.4 + np.cos(u * 11.0 * math.pi) * 0.9)
    fine = np.sin(v * 110.0 * math.pi + np.sin(u * 13.0 * math.pi) * 1.6) * 0.35
    plank_seam = np.exp(-((np.mod(v * 4.0, 1.0)) * 55.0) ** 2) * 0.55
    pores = rng.normal(0.0, 0.14, (size, size)).astype(np.float32)
    pores = np.clip(pores, -0.35, 0.35)
    height = np.clip(0.55 + 0.22 * wave + 0.10 * fine - plank_seam + pores * 0.35, 0.0, 1.0)

    # Albedo (rich warm Japanese walnut)
    r = np.clip((0.36 + 0.16 * height - 0.10 * plank_seam) * 255, 0, 255).astype(np.uint8)
    g = np.clip((0.23 + 0.11 * height - 0.07 * plank_seam) * 255, 0, 255).astype(np.uint8)
    b = np.clip((0.15 + 0.07 * height - 0.05 * plank_seam) * 255, 0, 255).astype(np.uint8)
    albedo = Image.fromarray(np.stack([r, g, b], axis=-1), "RGB")

    # Tangent-space Normal Map from height gradient
    gx = np.gradient(height, axis=1) * 2.6
    gy = np.gradient(height, axis=0) * 2.6
    nz = np.ones_like(gx)
    norm_len = np.sqrt(gx * gx + gy * gy + nz * nz)
    nx = ((-gx / norm_len) * 0.5 + 0.5) * 255
    ny = ((-gy / norm_len) * 0.5 + 0.5) * 255
    nz_u8 = ((nz / norm_len) * 0.5 + 0.5) * 255
    normal = Image.fromarray(np.stack([nx, ny, nz_u8], axis=-1).astype(np.uint8), "RGB")

    # ORM Map: R = AO, G = Roughness (matte in pores, satin on grain ridges), B = Metallic (0)
    ao = np.clip((0.86 + 0.14 * height - 0.25 * plank_seam) * 255, 0, 255).astype(np.uint8)
    rough = np.clip((0.76 - 0.22 * height + 0.16 * plank_seam) * 255, 0, 255).astype(np.uint8)
    metal = np.zeros_like(ao)
    orm = Image.fromarray(np.stack([ao, rough, metal], axis=-1), "RGB")
    return albedo, normal, orm


def build_felt_pbr(size: int = 512) -> tuple[Image.Image, Image.Image, Image.Image]:
    rng = np.random.default_rng(77)
    y, x = np.mgrid[0:size, 0:size].astype(np.float32)
    weave = 0.5 + 0.25 * np.sin(x * 0.85) * np.cos(y * 0.85) + rng.normal(0.0, 0.14, (size, size))
    weave = np.clip(weave, 0.0, 1.0).astype(np.float32)

    r = np.clip((0.15 + 0.06 * weave) * 255, 0, 255).astype(np.uint8)
    g = np.clip((0.25 + 0.09 * weave) * 255, 0, 255).astype(np.uint8)
    b = np.clip((0.20 + 0.07 * weave) * 255, 0, 255).astype(np.uint8)
    albedo = Image.fromarray(np.stack([r, g, b], axis=-1), "RGB")

    gx = np.gradient(weave, axis=1) * 1.8
    gy = np.gradient(weave, axis=0) * 1.8
    nz = np.ones_like(gx)
    nl = np.sqrt(gx * gx + gy * gy + nz * nz)
    normal = Image.fromarray(
        np.stack([((-gx / nl) * 0.5 + 0.5) * 255, ((-gy / nl) * 0.5 + 0.5) * 255, ((nz / nl) * 0.5 + 0.5) * 255], axis=-1).astype(np.uint8),
        "RGB",
    )
    ao = np.clip((0.88 + 0.12 * weave) * 255, 0, 255).astype(np.uint8)
    rough = np.clip((0.94 - 0.08 * weave) * 255, 0, 255).astype(np.uint8)
    metal = np.zeros_like(ao)
    orm = Image.fromarray(np.stack([ao, rough, metal], axis=-1), "RGB")
    return albedo, normal, orm


def build_matcha_crema_tex(size: int = 256) -> Image.Image:
    y, x = np.mgrid[0:size, 0:size].astype(np.float32)
    cx, cy = (x / size - 0.5) * 2.0, (y / size - 0.5) * 2.0
    rad = np.sqrt(cx * cx + cy * cy)
    rng = np.random.default_rng(108)
    swirl = np.sin(rad * 12.0 + np.arctan2(cy, cx) * 2.0) * 0.08
    foam = np.clip(0.58 + swirl + rng.normal(0.0, 0.08, (size, size)) - rad * 0.18, 0.0, 1.0)
    r = np.clip((0.36 + 0.22 * foam) * 255, 0, 255).astype(np.uint8)
    g = np.clip((0.55 + 0.24 * foam) * 255, 0, 255).astype(np.uint8)
    b = np.clip((0.28 + 0.16 * foam) * 255, 0, 255).astype(np.uint8)
    return Image.fromarray(np.stack([r, g, b], axis=-1), "RGB")


# ---------------------------------------------------------------------------
# DUAL-STATE BAKED GI + CONTACT AO LIGHTMAPS (UV1 for Desk & Felt Mat)
# ---------------------------------------------------------------------------
def bake_desk_lightmaps() -> None:
    """
    Computes physically-inspired 1024x1024 Dual-State Global Illumination + Multi-Occluder
    Soft Contact AO lightmaps mapped directly to the desk tabletop & felt mat (X in [-0.70, 0.70], Z in [-0.35, 0.35]).
    """
    W, H = 1024, 512
    # World X: -0.70 .. +0.70, World Z: -0.35 (back/window) .. +0.35 (front)
    z_grid, x_grid = np.mgrid[0:H, 0:W].astype(np.float32)
    wx = (x_grid / (W - 1) - 0.5) * 1.40
    wz = (z_grid / (H - 1) - 0.5) * 0.70

    # All physical prop footprints on the tabletop for rich soft Ambient Occlusion + contact shadow!
    # (cx, cz, rx, rz, strength)
    occluders = [
        (-0.58, -0.24, 0.095, 0.095, 0.72),  # Banker's Lamp base
        (-0.50, -0.12, 0.165, 0.135, 0.78),  # Turntable plinth
        (-0.42,  0.10, 0.088, 0.088, 0.72),  # Matcha chawan + coaster
        (-0.24,  0.18, 0.125, 0.068, 0.68),  # Retro handheld
        (-0.08, -0.14, 0.115, 0.082, 0.75),  # Monitor base
        (-0.10,  0.035, 0.185, 0.075, 0.76), # 75% Mechanical Keyboard
        ( 0.13,  0.035, 0.048, 0.068, 0.64), # Ergonomic Mouse
        ( 0.18,  0.12, 0.048, 0.052, 0.70),  # Amazfit Bip Max dock
        ( 0.30,  0.02, 0.058, 0.062, 0.72),  # CelenganKita phone stand
        ( 0.36, -0.22, 0.082, 0.050, 0.72),  # PeDaS Marble Trophy
        ( 0.46, -0.14, 0.055, 0.055, 0.68),  # Arisu Figurine pedestal
        ( 0.48,  0.10, 0.140, 0.115, 0.70),  # Open A4 Notebook
    ]

    ao_tight = np.ones((H, W), dtype=np.float32)
    ao_wide = np.ones((H, W), dtype=np.float32)
    for cx, cz, rx, rz, st in occluders:
        d2 = ((wx - cx) / rx) ** 2 + ((wz - cz) / rz) ** 2
        ao_tight *= 1.0 - st * 0.68 * np.exp(-d2 * 1.55)
        ao_wide *= 1.0 - st * 0.34 * np.exp(-d2 * 0.42)
    # Subtle rear-wall crevice occlusion near Z = -0.35
    wall_ao = 1.0 - 0.24 * np.exp(-((wz + 0.35) / 0.11) ** 2)
    ao = np.clip(ao_tight * ao_wide * wall_ao, 0.14, 1.0)

    # --- MIDNIGHT LO-FI GI PASS ---
    # 1. Warm 2800K Banker's Lamp directional pool centered around (-0.43, -0.16)
    d_lamp = np.sqrt((wx + 0.43) ** 2 + (wz + 0.16) ** 2 + 0.28 ** 2)
    lamp_pool = (0.34 / (d_lamp ** 2.15)) * np.exp(-((wx + 0.43) ** 2 + (wz + 0.16) ** 2) / 0.26)
    lamp_rgb = np.stack([lamp_pool * 1.48, lamp_pool * 0.94, lamp_pool * 0.48], axis=-1)

    # 2. Soft Matcha Monitor screen bounce onto keyboard/deskmat
    d_mon = np.sqrt((wx + 0.08) ** 2 + (wz - 0.02) ** 2 + 0.26 ** 2)
    mon_bounce = (0.048 / (d_mon ** 2.0)) * np.exp(-((wx + 0.08) ** 2) / 0.16)
    mon_rgb = np.stack([mon_bounce * 0.65, mon_bounce * 0.95, mon_bounce * 0.78], axis=-1)

    # 3. Washi Paper Lantern warm ambient glow from upper right (+0.84, -0.14)
    d_lan = np.sqrt((wx - 0.82) ** 2 + (wz + 0.14) ** 2 + 0.66 ** 2)
    lan_bounce = 0.22 / (d_lan ** 1.85)
    lan_rgb = np.stack([lan_bounce * 1.32, lan_bounce * 0.84, lan_bounce * 0.42], axis=-1)

    # 4. Cool Moonlit Window rim bounce near back of desk (Z < 0)
    win_factor = np.exp(-((wz + 0.34) / 0.42) ** 2) * np.exp(-(wx / 0.78) ** 2)
    moon_rgb = np.stack([win_factor * 0.14, win_factor * 0.23, win_factor * 0.36], axis=-1)

    base_night = np.array([0.16, 0.17, 0.20], dtype=np.float32)
    lm_night = (base_night + lamp_rgb + mon_rgb + lan_rgb + moon_rgb) * ao[..., None]
    # Filmic soft shoulder so highlights stay creamy & warm
    lm_night = lm_night / (1.0 + lm_night * 0.42)
    lm_night_u8 = np.clip((lm_night ** (1.0 / 2.2)) * 255.0, 0, 255).astype(np.uint8)
    Image.fromarray(lm_night_u8, "RGB").filter(ImageFilter.GaussianBlur(1.2)).save(
        OUT_TEX / "lightmap-midnight.webp", "WEBP", quality=90, method=6
    )

    # --- MORNING MIST GI PASS ---
    day_window = np.exp(-((wz + 0.32) / 0.56) ** 2) * (0.62 + 0.38 * np.exp(-(wx / 0.85) ** 2))
    day_rgb = np.stack([day_window * 0.88, day_window * 0.93, day_window * 0.96], axis=-1)
    warm_bounce = np.array([0.36, 0.34, 0.31], dtype=np.float32)
    lm_day = (warm_bounce + day_rgb) * ao[..., None]
    lm_day = lm_day / (1.0 + lm_day * 0.38)
    lm_day_u8 = np.clip((lm_day ** (1.0 / 2.2)) * 255.0, 0, 255).astype(np.uint8)
    Image.fromarray(lm_day_u8, "RGB").filter(ImageFilter.GaussianBlur(1.2)).save(
        OUT_TEX / "lightmap-morning.webp", "WEBP", quality=90, method=6
    )
    print("[Bake] Saved lightmap-midnight.webp & lightmap-morning.webp (1024x512)")


# ---------------------------------------------------------------------------
# EQUIRECTANGULAR MINI STUDIO HDRIs (Radiance RGBE .hdr, 256x128)
# ---------------------------------------------------------------------------
def write_radiance_hdr(path: Path, rgb_float: np.ndarray) -> None:
    """Writes a standard uncompressed Radiance RGBE .hdr file readable by Three.js r188 HDRLoader."""
    h, w, _ = rgb_float.shape
    rgb = np.maximum(rgb_float.astype(np.float32), 0.0)
    brightest = np.max(rgb, axis=2)
    rgbe = np.zeros((h, w, 4), dtype=np.uint8)
    mask = brightest > 1e-32
    mantissa, exp = np.frexp(brightest[mask])
    scale = (mantissa * 256.0) / brightest[mask]
    rgbe[mask, 0] = np.clip(rgb[mask, 0] * scale, 0, 255).astype(np.uint8)
    rgbe[mask, 1] = np.clip(rgb[mask, 1] * scale, 0, 255).astype(np.uint8)
    rgbe[mask, 2] = np.clip(rgb[mask, 2] * scale, 0, 255).astype(np.uint8)
    rgbe[mask, 3] = np.clip(exp + 128, 0, 255).astype(np.uint8)

    header = (
        "#?RADIANCE\n"
        "FORMAT=32-bit_rle_rgbe\n\n"
        f"-Y {h} +X {w}\n"
    ).encode("ascii")
    with open(path, "wb") as f:
        f.write(header)
        f.write(rgbe.tobytes())


def bake_studio_hdris() -> None:
    W, H = 256, 128
    v, u = np.mgrid[0:H, 0:W].astype(np.float32)
    theta = (u / W - 0.5) * math.tau  # azimuth around Y
    phi = (0.5 - v / H) * math.pi     # elevation (-pi/2 floor .. +pi/2 ceiling)
    dx = np.cos(phi) * np.sin(theta)
    dy = np.sin(phi)
    dz = -np.cos(phi) * np.cos(theta)  # -Z is the window directly in front

    def lobe(lx: float, ly: float, lz: float, power: float) -> np.ndarray:
        ln = math.sqrt(lx * lx + ly * ly + lz * lz)
        dot = np.maximum(dx * (lx / ln) + dy * (ly / ln) + dz * (lz / ln), 0.0)
        return dot ** power

    # Midnight Lo-Fi Studio HDRI (warm banker's lamp left + warm washi lantern right + moonlit window front)
    night = np.zeros((H, W, 3), dtype=np.float32)
    sky_grad = np.clip(dy * 0.5 + 0.5, 0.0, 1.0)[..., None]
    night += (1.0 - sky_grad) * np.array([0.07, 0.055, 0.045]) + sky_grad * np.array([0.08, 0.11, 0.16])
    # Banker's lamp warm tungsten specular hotspot (calibrated to prevent blown-out bloom on vinyl)
    night += lobe(-0.72, 0.28, -0.35, 18.0)[..., None] * np.array([2.2, 1.35, 0.62])
    # Washi lantern warm right hotspot
    night += lobe(0.76, 0.42, -0.22, 12.0)[..., None] * np.array([1.45, 0.88, 0.42])
    # Moonlit window cool reflection strip (front -Z)
    win_mask = np.exp(-((dx / 0.52) ** 4)) * np.exp(-(((dy - 0.18) / 0.34) ** 4)) * (dz < -0.2)
    night += win_mask[..., None] * np.array([0.48, 0.74, 1.05])
    # Soft monitor glow bounce
    night += lobe(-0.08, 0.05, -0.65, 22.0)[..., None] * np.array([0.32, 0.58, 0.46])
    write_radiance_hdr(OUT_TEX / "env-midnight.hdr", night)

    # Morning Mist Studio HDRI
    day = np.zeros((H, W, 3), dtype=np.float32)
    day += (1.0 - sky_grad) * np.array([0.24, 0.21, 0.18]) + sky_grad * np.array([0.52, 0.60, 0.66])
    day += win_mask[..., None] * np.array([2.1, 2.25, 2.4])
    day += lobe(0.45, 0.65, 0.45, 6.0)[..., None] * np.array([0.65, 0.60, 0.54])
    write_radiance_hdr(OUT_TEX / "env-morning.hdr", day)
    print("[Bake] Saved env-midnight.hdr & env-morning.hdr (256x128 RGBE)")


# ---------------------------------------------------------------------------
# SHARED MATERIAL PACK FOR GLB BUILDERS
# ---------------------------------------------------------------------------
def build_shared_materials(b: GlbBuilder) -> dict[str, int]:
    w_alb, w_nrm, w_orm = build_walnut_pbr(512)
    f_alb, f_nrm, f_orm = build_felt_pbr(512)
    m_crema = build_matcha_crema_tex(256)

    tex_w_alb = b.add_texture_pil(w_alb, "PNG")
    tex_w_nrm = b.add_texture_pil(w_nrm, "PNG")
    tex_w_orm = b.add_texture_pil(w_orm, "PNG")
    tex_f_alb = b.add_texture_pil(f_alb, "PNG")
    tex_f_nrm = b.add_texture_pil(f_nrm, "PNG")
    tex_f_orm = b.add_texture_pil(f_orm, "PNG")
    tex_crema = b.add_texture_pil(m_crema, "PNG", sampler=1)

    return {
        "walnut": b.add_material("MAT_WALNUT_PBR", (0.94, 0.86, 0.78, 1), metallic=0.0, roughness=0.82,
                                 base_tex=tex_w_alb, normal_tex=tex_w_nrm, normal_scale=0.65, orm_tex=tex_w_orm),
        "walnut_dark": b.add_material("MAT_WALNUT_DARK", (0.42, 0.36, 0.32, 1), metallic=0.0, roughness=0.84,
                                      base_tex=tex_w_alb, normal_tex=tex_w_nrm, normal_scale=0.55, orm_tex=tex_w_orm),
        "cedar": b.add_material("MAT_CEDAR_PBR", (1.0, 0.94, 0.84, 1), metallic=0.0, roughness=0.82,
                                base_tex=tex_w_alb, normal_tex=tex_w_nrm, normal_scale=0.45),
        "birch": b.add_material("MAT_BIRCH_PEGBOARD", (0.86, 0.72, 0.54, 1), metallic=0.0, roughness=0.66,
                                normal_tex=tex_w_nrm, normal_scale=0.25),
        "felt": b.add_material("MAT_WOOL_FELT_PBR", (0.96, 1.0, 0.96, 1), metallic=0.0, roughness=0.95,
                               base_tex=tex_f_alb, normal_tex=tex_f_nrm, normal_scale=0.55, orm_tex=tex_f_orm),
        "brass": b.add_material("MAT_BRUSHED_BRASS", (0.82, 0.62, 0.30, 1), metallic=0.90, roughness=0.26),
        "brass_dark": b.add_material("MAT_AGED_BRASS", (0.56, 0.41, 0.20, 1), metallic=0.86, roughness=0.35),
        "aluminum": b.add_material("MAT_BRUSHED_ALUM", (0.76, 0.79, 0.78, 1), metallic=0.88, roughness=0.26),
        "anodized": b.add_material("MAT_ANODIZED_BLACK", (0.10, 0.11, 0.13, 1), metallic=0.78, roughness=0.32),
        "titanium": b.add_material("MAT_DARK_TITANIUM", (0.18, 0.21, 0.24, 1), metallic=0.84, roughness=0.28),
        "charcoal": b.add_material("MAT_CHARCOAL_MATTE", (0.11, 0.12, 0.13, 1), metallic=0.05, roughness=0.78),
        "leather": b.add_material("MAT_STITCHED_LEATHER", (0.09, 0.095, 0.105, 1), metallic=0.04, roughness=0.52),
        "emerald_shade": b.add_material("MAT_LAMP_SHADE_EMERALD", (0.04, 0.21, 0.12, 1), metallic=0.06, roughness=0.20,
                                        emissive=(0.03, 0.14, 0.08), emissive_strength=0.18, double_sided=True),
        "shade_inner": b.add_material("MAT_LAMP_SHADE_INNER", (0.86, 0.68, 0.36, 1), metallic=0.72, roughness=0.32,
                                      emissive=(1.0, 0.72, 0.38), emissive_strength=0.75, double_sided=True),
        "bulb_emissive": b.add_material("MAT_LAMP_BULB_EMISSIVE", (1.0, 0.94, 0.80, 1), metallic=0.0, roughness=0.20,
                                        emissive=(1.0, 0.74, 0.40), emissive_strength=1.85),
        "washi": b.add_material("MAT_WASHI_LANTERN", (0.94, 0.87, 0.74, 1), metallic=0.0, roughness=0.88,
                                emissive=(0.98, 0.68, 0.36), emissive_strength=0.92),
        "ceramic": b.add_material("MAT_CHAWAN_CERAMIC", (0.11, 0.20, 0.16, 1), metallic=0.08, roughness=0.22),
        "matcha_foam": b.add_material("MAT_MATCHA_CREMA", (1.0, 1.0, 1.0, 1), metallic=0.0, roughness=0.66, base_tex=tex_crema),
        "bamboo": b.add_material("MAT_BAMBOO_CHASEN", (0.78, 0.64, 0.42, 1), metallic=0.0, roughness=0.68),
        "vinyl": b.add_material("MAT_VINYL_BLACK", (0.05, 0.055, 0.065, 1), metallic=0.24, roughness=0.16),
        "vinyl_groove": b.add_material("MAT_VINYL_GROOVE", (0.12, 0.14, 0.16, 1), metallic=0.68, roughness=0.12),
        "matcha_key": b.add_material("MAT_KEY_MATCHA", (0.42, 0.58, 0.44, 1), metallic=0.0, roughness=0.62),
        "cream_key": b.add_material("MAT_KEY_CREAM", (0.88, 0.85, 0.79, 1), metallic=0.0, roughness=0.60),
        "terracotta": b.add_material("MAT_KEY_TERRACOTTA", (0.74, 0.32, 0.24, 1), metallic=0.0, roughness=0.58),
        "sage_shell": b.add_material("MAT_HANDHELD_SAGE", (0.44, 0.60, 0.50, 1), metallic=0.08, roughness=0.38),
        "screen_arisu": b.add_material("MAT_SCREEN_ARISU", (1.0, 1.0, 1.0, 1), unlit=True),
        "screen_celengan": b.add_material("MAT_SCREEN_CELENGAN", (1.0, 1.0, 1.0, 1), unlit=True),
        "screen_handheld": b.add_material("MAT_SCREEN_HANDHELD", (1.0, 1.0, 1.0, 1), unlit=True),
        "led_green": b.add_material("MAT_LED_GREEN", (0.42, 0.96, 0.66, 1), roughness=0.2,
                                    emissive=(0.32, 0.92, 0.58), emissive_strength=2.2),
        "bias_warm": b.add_material("MAT_BIAS_WARM", (1.0, 0.84, 0.60, 1), roughness=0.3,
                                    emissive=(1.0, 0.72, 0.42), emissive_strength=1.55),
        "paper_cream": b.add_material("MAT_PAPER_CREAM", (0.93, 0.90, 0.83, 1), roughness=0.88),
    }


def add_part_node(b: GlbBuilder, name: str, geom: tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray],
                  mat_idx: int, uv1: np.ndarray | None = None,
                  t: tuple[float, float, float] | None = None,
                  r: tuple[float, float, float] | None = None) -> int:
    pos, nrm, uv0, idx = geom
    m_idx = b.add_mesh(name + "_Mesh", pos, nrm, uv0, idx, mat_idx, uv1=uv1)
    return b.add_node(name, mesh=m_idx, translation=t, rotation_euler_xyz=r)


def compute_desk_uv1(pos: np.ndarray) -> np.ndarray:
    """Maps world desk (X in [-0.70, 0.70], Z in [-0.35, 0.35]) to [0, 1] UV1 for Dual-State Lightmap!"""
    u = np.clip((pos[:, 0] / 1.40) + 0.5, 0.002, 0.998)
    v = np.clip((pos[:, 2] / 0.70) + 0.5, 0.002, 0.998)
    return np.stack([u, v], axis=-1).astype(np.float32)


# ---------------------------------------------------------------------------
# BUNDLE 1: studio-craft-shell.glb (Beveled Desk + Felt Mat + Pegboard 3D Headphones + Washi Lantern)
# ---------------------------------------------------------------------------
def build_studio_shell_glb() -> None:
    b = GlbBuilder()
    mats = build_shared_materials(b)
    shell_children: list[int] = []

    # 1. Beveled Solid Walnut Tabletop with exact UV1 lightmap coords
    top = transform_geom(gen_beveled_box(1.40, 0.038, 0.70, bevel=0.007, segs=2), t=(0, -0.019, 0))
    shell_children.append(add_part_node(b, "SHELL_TABLETOP", top, mats["walnut"], uv1=compute_desk_uv1(top[0])))

    # Apron + Tapered Walnut Legs + Brass Ferrules
    apron = transform_geom(gen_beveled_box(1.28, 0.036, 0.56, bevel=0.003, segs=2), t=(0, -0.056, -0.01))
    legs_parts = [apron]
    brass_parts = [transform_geom(gen_lathe([(0.018, 0), (0.026, 0), (0.026, 0.003), (0.016, 0.003), (0.016, -0.005)], 24), t=(0, 0.0005, -0.295))]
    for lx, lz, rz, rx in ((-0.59, -0.25, 0.06, -0.05), (0.59, -0.25, -0.06, -0.05),
                           (-0.59, 0.25, 0.06, 0.05), (0.59, 0.25, -0.06, 0.05)):
        legs_parts.append(transform_geom(gen_cyl(0.014, 0.022, 0.71, 14), t=(lx, -0.39, lz), r=(rx, 0, rz)))
        brass_parts.append(transform_geom(gen_cyl(0.0145, 0.0165, 0.048, 14),
                                          t=(lx + (-0.02 if lx < 0 else 0.02), -0.716, lz + (-0.018 if lz < 0 else 0.018))))
    shell_children.append(add_part_node(b, "SHELL_DESK_FRAME", merge_parts(legs_parts), mats["walnut_dark"]))
    shell_children.append(add_part_node(b, "SHELL_DESK_BRASS", merge_parts(brass_parts), mats["brass"]))

    # 2. Beveled Forest-Green Wool Felt Desk Mat with exact UV1 lightmap coords
    felt_mat = transform_geom(gen_beveled_box(0.86, 0.0042, 0.38, bevel=0.0018, segs=2), t=(-0.04, 0.0021, 0.03))
    shell_children.append(add_part_node(b, "SHELL_FELT_MAT", felt_mat, mats["felt"], uv1=compute_desk_uv1(felt_mat[0])))

    # 3. Right Wall Birch Pegboard + Real 3D Over-Ear Studio Headphones
    peg_children: list[int] = []
    peg_children.append(add_part_node(b, "PEGBOARD_SLAB", gen_beveled_box(0.36, 0.34, 0.016, bevel=0.004, segs=2), mats["birch"]))
    hole_parts = []
    for gx in range(-3, 4):
        for gy in range(-3, 4):
            hole_parts.append(transform_geom(gen_cyl(0.0042, 0.0042, 0.002, 8, bevel=0.0),
                                             t=(gx * 0.044, gy * 0.044, 0.0085), r=(math.pi / 2, 0, 0)))
    peg_children.append(add_part_node(b, "PEGBOARD_HOLES", merge_parts(hole_parts), mats["walnut_dark"]))
    peg_children.append(add_part_node(b, "PEGBOARD_MEMO", transform_geom(gen_beveled_box(0.115, 0.145, 0.005, bevel=0.0008, segs=1), t=(0.090, 0.030, 0.011)), mats["paper_cream"]))
    peg_children.append(add_part_node(b, "PEGBOARD_CLIP", transform_geom(gen_beveled_box(0.115, 0.020, 0.007, bevel=0.0008, segs=1), t=(0.090, 0.094, 0.012)), mats["terracotta"]))

    # Sculpted 3D Over-Ear Studio Headphones hanging on Brass Peg
    hp_brass = [transform_geom(gen_cyl(0.0065, 0.0065, 0.046, 12), t=(-0.068, 0.068, 0.026), r=(math.pi / 2, 0, 0))]
    hb_pts = [(math.cos(math.radians(15 + i * 150 / 14)) * 0.060 - 0.068,
               math.sin(math.radians(15 + i * 150 / 14)) * 0.064 + 0.005, 0.038) for i in range(15)]
    hp_leather = [gen_tube(hb_pts, 0.0095, 10)]
    hp_cups = []
    for sx in (-1, 1):
        hp_brass.append(gen_tube([(-0.068 + sx * 0.058, 0.023, 0.038), (-0.068 + sx * 0.064, -0.018, 0.038)], 0.0042, 8))
        hp_brass.append(transform_geom(gen_cyl(0.027, 0.027, 0.004, 18), t=(-0.068 + sx * 0.062, -0.028, 0.038), r=(0, 0, math.pi / 2)))
        hp_cups.append(transform_geom(gen_cyl(0.031, 0.027, 0.022, 20, bevel=0.003), t=(-0.068 + sx * 0.052, -0.028, 0.038), r=(0, 0, sx * math.pi / 2)))
        hp_leather.append(transform_geom(gen_cyl(0.031, 0.031, 0.014, 20, bevel=0.005), t=(-0.068 + sx * 0.038, -0.028, 0.038), r=(0, 0, sx * math.pi / 2)))
    peg_children.append(add_part_node(b, "PEGBOARD_HP_BRASS", merge_parts(hp_brass), mats["brass"]))
    peg_children.append(add_part_node(b, "PEGBOARD_HP_LEATHER", merge_parts(hp_leather), mats["leather"]))
    peg_children.append(add_part_node(b, "PEGBOARD_HP_CUPS", merge_parts(hp_cups), mats["anodized"]))
    shell_children.append(b.add_node("DESK_WALL_PEGBOARD", children=peg_children, translation=(1.03, 0.27, -0.345)))

    # 4. Ribbed Japanese Washi Paper Lantern + Wood Bracket (right upper wall)
    lan_prof = []
    for i in range(19):
        t = i / 18
        yy = -0.128 + t * 0.256
        base_r = 0.036 + 0.058 * (math.sin(t * math.pi) ** 0.72)
        rib = 0.0024 * math.sin(t * 14.0 * math.pi)
        lan_prof.append((max(0.022, base_r + rib), yy))
    lan_children = [
        add_part_node(b, "LANTERN_WASHI_BODY", gen_lathe(lan_prof, 28), mats["washi"]),
        add_part_node(b, "LANTERN_WOOD", merge_parts([
            transform_geom(gen_cyl(0.039, 0.039, 0.014, 20, bevel=0.002), t=(0, -0.130, 0)),
            transform_geom(gen_cyl(0.039, 0.039, 0.014, 20, bevel=0.002), t=(0, 0.130, 0)),
            transform_geom(gen_beveled_box(0.022, 0.022, 0.22, bevel=0.003, segs=2), t=(0, 0.155, -0.10)),
        ]), mats["walnut_dark"]),
        add_part_node(b, "LANTERN_CORD", transform_geom(gen_cyl(0.0028, 0.0028, 0.035, 8, bevel=0.0), t=(0, 0.142, 0)), mats["charcoal"]),
    ]
    shell_children.append(b.add_node("DESK_WASHI_LANTERN", children=lan_children, translation=(0.84, 0.66, -0.14)))

    root = b.add_node("DESK_STUDIO_SHELL_V6", children=shell_children)
    out_path = OUT_MODELS / "studio-craft-shell.glb"
    b.write(out_path, [root])
    print(f"[GLB] Wrote {out_path.name} ({out_path.stat().st_size / 1024:.1f} KB)")


# ---------------------------------------------------------------------------
# BUNDLE 2: desk-hero-props-v6.glb (6 Sculpted Beveled Props from 6-View Blueprints)
# ---------------------------------------------------------------------------
def build_hero_props_v6_glb() -> None:
    b = GlbBuilder()
    mats = build_shared_materials(b)
    root_nodes: list[int] = []

    # --- 1. DESK_LAMP_WARM (-0.58, 0, -0.24, rotY -0.16) ---
    base_prof = [(0, 0), (0.076, 0), (0.076, 0.008), (0.070, 0.014), (0.056, 0.018),
                 (0.045, 0.026), (0.022, 0.032), (0.016, 0.042), (0, 0.042)]
    lamp_brass = [
        gen_lathe(base_prof, 28),
        gen_tube([(0, 0.036, 0), (-0.028, 0.228, 0)], 0.0075, 12),
        gen_tube([(-0.028, 0.228, 0), (0.106, 0.356, 0)], 0.0065, 12),
        transform_geom(gen_cyl(0.013, 0.013, 0.028, 14, bevel=0.003), t=(-0.028, 0.228, 0), r=(math.pi / 2, 0, 0)),
        transform_geom(gen_cyl(0.011, 0.011, 0.022, 14, bevel=0.003), t=(0.106, 0.356, 0), r=(math.pi / 2, 0, 0)),
        transform_geom(gen_cyl(0.0045, 0.0055, 0.016, 10), t=(0.044, 0.021, 0.016), r=(0.2, 0, -0.3)),
    ]
    # Classic arched emerald banker's shade at (0.122, 0.326, 0), tilted slightly toward desk
    shade_t, shade_r = (0.122, 0.326, 0.0), (0.0, 0.0, -0.32)
    shade_outer = transform_geom(gen_banker_shade(0.064, 0.056, 0.156, 0.005), t=shade_t, r=shade_r)
    shade_inner = transform_geom(gen_banker_shade(0.057, 0.049, 0.148, 0.002), t=shade_t, r=shade_r)
    bulb_prof = [(0, 0.020), (0.009, 0.020), (0.010, 0.008), (0.019, -0.006), (0.020, -0.020), (0.014, -0.032), (0, -0.037)]
    bulb = transform_geom(gen_lathe(bulb_prof, 18), t=(0.122, 0.320, 0.0), r=shade_r)
    for sz in (-0.081, 0.081):
        lamp_brass.append(transform_geom(gen_cyl(0.0105, 0.0105, 0.009, 14), t=(0.122, 0.332, sz), r=(math.pi / 2, 0, 0)))

    lamp_node = b.add_node("DESK_LAMP_WARM", children=[
        add_part_node(b, "LAMP_BRASS_RIG", merge_parts(lamp_brass), mats["brass"]),
        add_part_node(b, "LAMP_SHADE_EMERALD", shade_outer, mats["emerald_shade"]),
        add_part_node(b, "LAMP_SHADE_INNER", shade_inner, mats["shade_inner"]),
        add_part_node(b, "LAMP_BULB_EMISSIVE", bulb, mats["bulb_emissive"]),
    ], translation=(-0.58, 0.0, -0.24), rotation_euler_xyz=(0.0, -0.16, 0.0))
    root_nodes.append(lamp_node)

    # --- 2. DESK_TURNTABLE_LOFI (-0.50, 0, -0.12, rotY +0.12) ---
    tt_brass = [transform_geom(gen_cyl(0.014, 0.011, 0.008, 14), t=(fx, 0.004, fz))
                for fx, fz in ((-0.118, -0.088), (0.118, -0.088), (-0.118, 0.088), (0.118, 0.088))]
    tt_brass.extend([
        transform_geom(gen_cyl(0.010, 0.011, 0.006, 16), t=(-0.118, 0.045, 0.082)),
        transform_geom(gen_cyl(0.008, 0.0085, 0.006, 14), t=(-0.118, 0.045, -0.082)),
        transform_geom(gen_cyl(0.0038, 0.0046, 0.016, 10), t=(0.094, 0.050, 0.022)),
    ])
    platter_prof = [(0, 0), (0.101, 0), (0.103, 0.003), (0.099, 0.010), (0, 0.010)]
    tt_alum = [
        transform_geom(gen_lathe(platter_prof, 36), t=(-0.026, 0.041, 0)),
        transform_geom(gen_cyl(0.015, 0.015, 0.014, 16), t=(0.100, 0.056, -0.068)),
        transform_geom(gen_beveled_box(0.011, 0.006, 0.012, bevel=0.001, segs=1), t=(0.116, 0.047, 0.042)),
    ]
    tt_dark = [
        transform_geom(gen_beveled_box(0.268, 0.008, 0.208, bevel=0.001, segs=1), t=(0, 0.010, 0)),
        transform_geom(gen_beveled_box(0.264, 0.0025, 0.204, bevel=0.0005, segs=1), t=(0, 0.0425, 0)),
        transform_geom(gen_cyl(0.024, 0.026, 0.011, 20), t=(0.100, 0.047, -0.068)),
        transform_geom(gen_beveled_box(0.014, 0.003, 0.064, bevel=0.0006, segs=1), t=(0.116, 0.0435, 0.044)),
    ]
    vinyl_grooves = merge_parts([
        gen_lathe([(gr, 0.0030), (gr + 0.0024, 0.0030), (gr + 0.0024, 0.0035), (gr, 0.0035)], 36)
        for gr in (0.048, 0.066, 0.084)
    ])
    vinyl_node = b.add_node("DESK_VINYL_DISC", children=[
        add_part_node(b, "VINYL_RECORD", transform_geom(gen_cyl(0.095, 0.095, 0.0028, 40, bevel=0.0004), t=(0, 0.0014, 0)), mats["vinyl"]),
        add_part_node(b, "VINYL_GROOVES", vinyl_grooves, mats["vinyl_groove"]),
        add_part_node(b, "VINYL_LABEL_M", transform_geom(gen_cyl(0.032, 0.032, 0.0034, 24, bevel=0.0), t=(0, 0.0017, 0)), mats["matcha_key"]),
        add_part_node(b, "VINYL_LABEL_C", transform_geom(gen_cyl(0.018, 0.018, 0.0038, 20, bevel=0.0), t=(0, 0.0019, 0)), mats["terracotta"]),
        add_part_node(b, "VINYL_SPINDLE", transform_geom(gen_cyl(0.003, 0.0026, 0.014, 10, bevel=0.0), t=(0, 0.007, 0)), mats["brass"]),
        add_part_node(b, "VINYL_INDEX_DOT", transform_geom(gen_cyl(0.0028, 0.0028, 0.0042, 8, bevel=0.0), t=(0.024, 0.0021, 0)), mats["cream_key"]),
    ], translation=(-0.026, 0.051, 0.0))

    arm_pts = [(0, 0, -0.026), (0, 0, 0), (0.002, 0, 0.045), (-0.004, 0, 0.082), (-0.016, -0.002, 0.112), (-0.028, -0.004, 0.130)]
    tonearm_node = b.add_node("DESK_TONEARM", children=[
        add_part_node(b, "TONEARM_TUBE", gen_tube(arm_pts, 0.0025, 10), mats["aluminum"]),
        add_part_node(b, "TONEARM_WEIGHT", merge_parts([
            transform_geom(gen_cyl(0.0095, 0.0095, 0.018, 14), t=(0, 0, -0.024), r=(math.pi / 2, 0, 0)),
            transform_geom(gen_beveled_box(0.005, 0.006, 0.008, bevel=0.0005, segs=1), t=(-0.033, -0.009, 0.139), r=(0, -0.32, 0)),
        ]), mats["brass"]),
        add_part_node(b, "TONEARM_SHELL", transform_geom(gen_beveled_box(0.013, 0.007, 0.024, bevel=0.001, segs=1), t=(-0.032, -0.004, 0.136), r=(0, -0.32, 0)), mats["charcoal"]),
    ], translation=(0.100, 0.060, -0.068))

    tt_node = b.add_node("DESK_TURNTABLE_LOFI", children=[
        add_part_node(b, "TT_PLINTH", transform_geom(gen_beveled_box(0.284, 0.034, 0.224, bevel=0.0038, segs=2), t=(0, 0.025, 0)), mats["walnut"]),
        add_part_node(b, "TT_BRASS", merge_parts(tt_brass), mats["brass"]),
        add_part_node(b, "TT_ALUM", merge_parts(tt_alum), mats["aluminum"]),
        add_part_node(b, "TT_DARK", merge_parts(tt_dark), mats["charcoal"]),
        add_part_node(b, "TT_LED", transform_geom(gen_cyl(0.0032, 0.0032, 0.004, 10, bevel=0.001), t=(0.072, 0.044, 0.084)), mats["led_green"]),
        vinyl_node,
        tonearm_node,
    ], translation=(-0.50, 0.0, -0.12), rotation_euler_xyz=(0.0, 0.12, 0.0))
    root_nodes.append(tt_node)

    # --- 3. DESK_MATCHA_CHAWAN (-0.42, 0, +0.10) ---
    coaster_prof = [(0, 0), (0.072, 0), (0.070, 0.008), (0.061, 0.009), (0.059, 0.006), (0, 0.006)]
    bowl_prof = [(0, 0.009), (0.026, 0.009), (0.028, 0.006), (0.034, 0.006), (0.035, 0.014),
                 (0.048, 0.022), (0.057, 0.036), (0.060, 0.054), (0.061, 0.068), (0.060, 0.074),
                 (0.056, 0.075), (0.053, 0.071), (0.050, 0.052), (0.042, 0.028), (0.024, 0.016), (0, 0.014)]
    foam_prof = [(0, 0.064), (0.025, 0.0648), (0.046, 0.0638), (0.0525, 0.0652)]
    handle_prof = [(0, -0.028), (0.010, -0.028), (0.0105, -0.010), (0.0085, -0.004), (0.0095, 0.004), (0, 0.004)]
    whisk_parts = [gen_lathe(handle_prof, 14)]
    for i in range(14):
        a = (i / 14) * math.tau
        ca, sa = math.cos(a), math.sin(a)
        whisk_parts.append(gen_tube([
            (ca * 0.0085, 0.002, sa * 0.0085), (ca * 0.014, 0.018, sa * 0.014),
            (ca * 0.0185, 0.036, sa * 0.0185), (ca * 0.0155, 0.050, sa * 0.0155),
            (ca * 0.0115, 0.056, sa * 0.0115),
        ], 0.0009, 5))
    whisk_geom = transform_geom(merge_parts(whisk_parts), t=(0.074, 0.034, 0.022), r=(0.28, -0.36, -0.44))
    steam_anchor = b.add_node("ANCHOR_MATCHA_STEAM", translation=(0.0, 0.080, 0.0))
    matcha_node = b.add_node("DESK_MATCHA_CHAWAN", children=[
        add_part_node(b, "MATCHA_COASTER", gen_lathe(coaster_prof, 28), mats["cedar"]),
        add_part_node(b, "MATCHA_BOWL", gen_lathe(bowl_prof, 32), mats["ceramic"]),
        add_part_node(b, "MATCHA_CREMA", gen_lathe(foam_prof, 28), mats["matcha_foam"]),
        add_part_node(b, "MATCHA_CHASEN", whisk_geom, mats["bamboo"]),
        steam_anchor,
    ], translation=(-0.42, 0.0, 0.10))
    root_nodes.append(matcha_node)

    # --- 4. DESK_HANDHELD_GAME (-0.24, 0, +0.18, rotY +0.18) ---
    hh_sage = [
        transform_geom(gen_beveled_box(0.186, 0.019, 0.092, bevel=0.007, segs=3), t=(0, 0.011, 0)),
        transform_geom(gen_cyl(0.044, 0.044, 0.019, 20, bevel=0.004), t=(-0.088, 0.011, 0)),
        transform_geom(gen_cyl(0.044, 0.044, 0.019, 20, bevel=0.004), t=(0.088, 0.011, 0)),
    ]
    hh_brass = [
        transform_geom(gen_beveled_box(0.046, 0.009, 0.010, bevel=0.0025, segs=2), t=(-0.072, 0.015, -0.046)),
        transform_geom(gen_beveled_box(0.046, 0.009, 0.010, bevel=0.0025, segs=2), t=(0.072, 0.015, -0.046)),
        transform_geom(gen_cyl(0.0075, 0.0082, 0.004, 14), t=(-0.088, 0.021, 0.018)),
        transform_geom(gen_cyl(0.0075, 0.0082, 0.004, 14), t=(0.088, 0.021, 0.018)),
    ]
    hh_dark = [
        transform_geom(gen_cyl(0.036, 0.036, 0.015, 16, bevel=0.003), t=(-0.095, 0.010, 0.002)),
        transform_geom(gen_cyl(0.036, 0.036, 0.015, 16, bevel=0.003), t=(0.095, 0.010, 0.002)),
        transform_geom(gen_cyl(0.0095, 0.0082, 0.005, 16, bevel=0.001), t=(-0.088, 0.025, 0.018)),
        transform_geom(gen_cyl(0.0095, 0.0082, 0.005, 16, bevel=0.001), t=(0.088, 0.025, 0.018)),
        transform_geom(gen_beveled_box(0.022, 0.0055, 0.007, bevel=0.001, segs=1), t=(-0.088, 0.0225, -0.014)),
        transform_geom(gen_beveled_box(0.007, 0.0055, 0.022, bevel=0.001, segs=1), t=(-0.088, 0.0225, -0.014)),
        transform_geom(gen_beveled_box(0.140, 0.003, 0.076, bevel=0.001, segs=1), t=(0, 0.0205, 0)),
        transform_geom(gen_cyl(0.0044, 0.0046, 0.005, 12), t=(0.088, 0.0225, -0.0235)),
        transform_geom(gen_cyl(0.0044, 0.0046, 0.005, 12), t=(0.0785, 0.0225, -0.014)),
    ]
    hh_node = b.add_node("DESK_HANDHELD_GAME", children=[
        add_part_node(b, "HANDHELD_SHELL", merge_parts(hh_sage), mats["sage_shell"]),
        add_part_node(b, "HANDHELD_BRASS", merge_parts(hh_brass), mats["brass"]),
        add_part_node(b, "HANDHELD_CONTROLS", merge_parts(hh_dark), mats["charcoal"]),
        add_part_node(b, "HANDHELD_BTN_A", gen_cyl(0.0044, 0.0046, 0.005, 12), mats["terracotta"], t=(0.0975, 0.0225, -0.014)),
        add_part_node(b, "HANDHELD_BTN_B", gen_cyl(0.0044, 0.0046, 0.005, 12), mats["matcha_key"], t=(0.088, 0.0225, -0.0045)),
        add_part_node(b, "SCREEN_HANDHELD", gen_screen_quad(0.130, 0.066, facing="+Y"), mats["screen_handheld"], t=(0.0, 0.0226, 0.0)),
    ], translation=(-0.24, 0.0, 0.18), rotation_euler_xyz=(0.0, 0.18, 0.0))
    root_nodes.append(hh_node)

    # --- 5. DESK_MONITOR_ARISU (-0.08, 0, -0.14) + 75% Walnut Mechanical Keyboard + Mouse ---
    mon_anod = [
        transform_geom(gen_beveled_box(0.172, 0.008, 0.120, bevel=0.0025, segs=2), t=(0, 0.005, 0)),
        transform_geom(gen_beveled_box(0.032, 0.135, 0.018, bevel=0.003, segs=2), t=(0, 0.072, -0.026), r=(0.18, 0, 0)),
        transform_geom(gen_beveled_box(0.030, 0.145, 0.017, bevel=0.003, segs=2), t=(0, 0.192, -0.022), r=(-0.14, 0, 0)),
        transform_geom(gen_beveled_box(0.560, 0.340, 0.014, bevel=0.003, segs=2), t=(0, 0.258, -0.003)),
    ]
    mon_ti = [
        transform_geom(gen_beveled_box(0.156, 0.004, 0.104, bevel=0.001, segs=1), t=(0, 0.010, 0)),
        transform_geom(gen_beveled_box(0.098, 0.074, 0.014, bevel=0.0025, segs=2), t=(0, 0.252, -0.015)),
        transform_geom(gen_beveled_box(0.562, 0.007, 0.005, bevel=0.001, segs=1), t=(0, 0.425, 0.0055)),
        transform_geom(gen_beveled_box(0.562, 0.012, 0.005, bevel=0.001, segs=1), t=(0, 0.092, 0.0055)),
        transform_geom(gen_beveled_box(0.007, 0.340, 0.005, bevel=0.001, segs=1), t=(-0.277, 0.258, 0.0055)),
        transform_geom(gen_beveled_box(0.007, 0.340, 0.005, bevel=0.001, segs=1), t=(0.277, 0.258, 0.0055)),
    ]

    # 75% Walnut Mechanical Keyboard (6-deg slope + brass rotary knob + individual keycap color groups!)
    kbd_cream, kbd_matcha, kbd_terra = [], [], []
    row_specs = [
        (-0.042, [(0.019, -0.144, "t"), (0.074, -0.092, "c"), (0.074, -0.010, "m"), (0.074, 0.072, "c"), (0.020, 0.123, "m")]),
        (-0.021, [(0.018, -0.144, "m"), (0.214, -0.023, "c"), (0.036, 0.106, "m"), (0.018, 0.143, "m")]),
        ( 0.000, [(0.028, -0.139, "m"), (0.218, -0.011, "c"), (0.032, 0.118, "m"), (0.018, 0.146, "m")]),
        ( 0.021, [(0.034, -0.136, "m"), (0.200, -0.014, "c"), (0.044, 0.112, "t"), (0.018, 0.146, "m")]),
        ( 0.042, [(0.062, -0.122, "m"), (0.112, -0.026, "c"), (0.044, 0.058, "m"), (0.056, 0.124, "m")]),
    ]
    for rz, blocks in row_specs:
        for kw, kx, col_k in blocks:
            key_g = transform_geom(gen_beveled_box(kw, 0.0095, 0.0165, bevel=0.0018, segs=1), t=(kx, 0.0145, rz))
            if col_k == "c":
                kbd_cream.append(key_g)
            elif col_k == "m":
                kbd_matcha.append(key_g)
            else:
                kbd_terra.append(key_g)
    keys_node = b.add_node("DESK_KEYBOARD_KEYS", children=[
        add_part_node(b, "KBD_KEYS_CREAM", merge_parts(kbd_cream), mats["cream_key"]),
        add_part_node(b, "KBD_KEYS_MATCHA", merge_parts(kbd_matcha), mats["matcha_key"]),
        add_part_node(b, "KBD_KEYS_TERRA", merge_parts(kbd_terra), mats["terracotta"]),
    ])
    kbd_node = b.add_node("DESK_KEYBOARD_RIG", children=[
        add_part_node(b, "KBD_CASE", gen_beveled_box(0.332, 0.018, 0.126, bevel=0.0032, segs=2), mats["walnut"]),
        add_part_node(b, "KBD_PLATE", transform_geom(gen_beveled_box(0.316, 0.003, 0.110, bevel=0.0008, segs=1), t=(0, 0.0085, 0)), mats["anodized"]),
        add_part_node(b, "KBD_BRASS_ACC", merge_parts([
            transform_geom(gen_beveled_box(0.320, 0.008, 0.006, bevel=0.001, segs=1), t=(0, -0.002, -0.062)),
            transform_geom(gen_cyl(0.0085, 0.0092, 0.013, 16), t=(0.144, 0.015, -0.042)),
        ]), mats["brass"]),
        keys_node,
    ], translation=(-0.020, 0.013, 0.175), rotation_euler_xyz=(math.radians(6.0), 0.0, 0.0))

    # Coiled Aviator Cable + Contoured Ergonomic Mouse
    coil_parts = [transform_geom(gen_cyl(0.0066, 0.0066, 0.0052, 10, bevel=0.001), t=(-0.135 + i * 0.0072, 0.008, 0.098), r=(0, 0, math.pi / 2)) for i in range(11)]
    coil_parts.append(gen_tube([(-0.031, 0.008, 0.098), (-0.018, 0.005, 0.088), (-0.014, 0.004, -0.02)], 0.0024, 8))
    mouse_body = transform_geom(gen_beveled_box(0.056, 0.026, 0.096, bevel=0.012, segs=3), t=(0.212, 0.014, 0.175), r=(0, -0.08, 0))
    mouse_brass = merge_parts([
        transform_geom(gen_cyl(0.0056, 0.0056, 0.026, 12), t=(-0.044, 0.008, 0.098), r=(0, 0, math.pi / 2)),
        transform_geom(gen_cyl(0.0058, 0.0058, 0.0055, 14), t=(0.212, 0.028, 0.156), r=(0, -0.08, math.pi / 2)),
    ])

    mon_node = b.add_node("DESK_MONITOR_ARISU", children=[
        add_part_node(b, "MON_ANODIZED", merge_parts(mon_anod + [mouse_body]), mats["anodized"]),
        add_part_node(b, "MON_TITANIUM", merge_parts(mon_ti), mats["titanium"]),
        add_part_node(b, "MON_CABLE", merge_parts(coil_parts), mats["charcoal"]),
        add_part_node(b, "MON_BRASS", mouse_brass, mats["brass"]),
        add_part_node(b, "MON_BIAS", transform_geom(gen_beveled_box(0.38, 0.010, 0.008, bevel=0.001, segs=1), t=(0, 0.258, -0.012)), mats["bias_warm"]),
        add_part_node(b, "MON_LED", transform_geom(gen_beveled_box(0.010, 0.0028, 0.003, bevel=0.0005, segs=1), t=(0.240, 0.092, 0.0085)), mats["led_green"]),
        add_part_node(b, "SCREEN_ARISU", gen_screen_quad(0.534, 0.312, facing="+Z"), mats["screen_arisu"], t=(0.0, 0.260, 0.0068)),
        kbd_node,
    ], translation=(-0.08, 0.0, -0.14))
    root_nodes.append(mon_node)

    # --- 6. DESK_PHONE_CELENGAN (+0.30, 0, +0.02, rotY -0.22) ---
    phone_brass = [
        transform_geom(gen_beveled_box(0.068, 0.006, 0.078, bevel=0.002, segs=2), t=(0, 0.004, 0)),
        transform_geom(gen_beveled_box(0.068, 0.014, 0.008, bevel=0.002, segs=2), t=(0, 0.011, 0.036)),
        transform_geom(gen_beveled_box(0.044, 0.094, 0.006, bevel=0.002, segs=2), t=(0, 0.048, -0.022), r=(-0.26, 0, 0)),
    ]
    unit_node = b.add_node("PHONE_UNIT", children=[
        add_part_node(b, "PHONE_CHASSIS", gen_beveled_box(0.074, 0.154, 0.009, bevel=0.0036, segs=3), mats["titanium"]),
        add_part_node(b, "PHONE_CAM_ISLAND", transform_geom(gen_beveled_box(0.028, 0.032, 0.0045, bevel=0.0012, segs=1), t=(-0.017, 0.052, -0.0055)), mats["charcoal"]),
        add_part_node(b, "PHONE_ACCENTS", merge_parts([
            transform_geom(gen_beveled_box(0.0028, 0.020, 0.0032, bevel=0.0005, segs=1), t=(0.0378, 0.022, 0)),
            transform_geom(gen_cyl(0.0056, 0.0056, 0.0035, 14), t=(-0.017, 0.059, -0.0082), r=(math.pi / 2, 0, 0)),
            transform_geom(gen_cyl(0.0056, 0.0056, 0.0035, 14), t=(-0.017, 0.044, -0.0082), r=(math.pi / 2, 0, 0)),
        ]), mats["brass"]),
        add_part_node(b, "SCREEN_CELENGAN", gen_screen_quad(0.068, 0.142, facing="+Z"), mats["screen_celengan"], t=(0.0, 0.0, 0.0049)),
    ], translation=(0.0, 0.084, -0.004), rotation_euler_xyz=(-0.26, 0.0, 0.0))

    phone_node = b.add_node("DESK_PHONE_CELENGAN", children=[
        add_part_node(b, "PHONE_STAND", merge_parts(phone_brass), mats["brass"]),
        unit_node,
    ], translation=(0.30, 0.0, 0.02), rotation_euler_xyz=(0.0, -0.22, 0.0))
    root_nodes.append(phone_node)

    out_path = OUT_MODELS / "desk-hero-props-v6.glb"
    b.write(out_path, root_nodes)
    print(f"[GLB] Wrote {out_path.name} ({out_path.stat().st_size / 1024:.1f} KB)")


def main() -> None:
    bake_desk_lightmaps()
    bake_studio_hdris()
    build_studio_shell_glb()
    build_hero_props_v6_glb()
    print("[Done] Desk v6.0 studio shell, 6 hero props, dual-state lightmaps, and mini HDRIs generated!")


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""
Desk v7.0 Studio Craft Asset & High-Craft Coherent FBM PBR Builder.
Generates watertight beveled glTF 2.0 (.glb) assets with coherent multi-octave FBM
Normal + ORM + Anisotropy + Clearcoat + Sheen materials for fast WebGL2 rendering.

Outputs:
  - public/models/desk/studio-craft-shell.glb
      (Beveled walnut desk + UV1, merino wool felt mat + UV1, birch pegboard + 3D headphones,
       kozo washi lantern, Echeveria windowsill succulent, sculpted shelf bonsai, beveled shelf books)
  - public/models/desk/desk-hero-props-v6.glb
      (Banker's lamp, direct-drive turntable w/ micro-grooved vinyl & JKT <-> SAITAMA label,
       raku stoneware matcha chawan + bamboo chasen, 75% monitor/72-keycap keyboard/mouse rig,
       CelenganKita smartphone, linen-bound open A4 notebook + brass fountain pen)
"""
from __future__ import annotations

import io
import json
import math
import struct
from pathlib import Path
from typing import Any

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

SCRIPT_DIR = Path(__file__).resolve().parent
REPO_ROOT = SCRIPT_DIR.parent.parent
OUT_MODELS = REPO_ROOT / "public" / "models" / "desk"
OUT_TEX = REPO_ROOT / "public" / "textures" / "desk"
OUT_MODELS.mkdir(parents=True, exist_ok=True)
OUT_TEX.mkdir(parents=True, exist_ok=True)


# ---------------------------------------------------------------------------
# glTF 2.0 Binary (.glb) Packager with PBR Extensions (UV0 + UV1 Ready)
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

    def add_texture_pil(
        self, img: Image.Image, name: str = "", fmt: str = "PNG", quality: int = 86, sampler: int = 0
    ) -> int:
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
        img_obj: dict[str, Any] = {"bufferView": bv_idx, "mimeType": mime}
        if name:
            img_obj["name"] = name
        self.images.append(img_obj)
        tex_idx = len(self.textures)
        tex_obj: dict[str, Any] = {"sampler": sampler, "source": img_idx}
        if name:
            tex_obj["name"] = name
        self.textures.append(tex_obj)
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
        occ_strength: float = 0.65,
        clearcoat: float = 0.0,
        clearcoat_roughness: float = 0.16,
        anisotropy: float = 0.0,
        anisotropy_rotation: float = 0.0,
        sheen_color: tuple[float, float, float] | None = None,
        sheen_roughness: float = 0.78,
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
        if orm_tex is not None and occ_strength > 0.0:
            mat["occlusionTexture"] = {"index": orm_tex, "strength": float(occ_strength)}
        if emissive is not None:
            mat["emissiveFactor"] = [float(c) for c in emissive]
            if emissive_strength > 1.001:
                mat.setdefault("extensions", {})["KHR_materials_emissive_strength"] = {
                    "emissiveStrength": float(emissive_strength)
                }
                self.extensions_used.add("KHR_materials_emissive_strength")
        if clearcoat > 0.01:
            mat.setdefault("extensions", {})["KHR_materials_clearcoat"] = {
                "clearcoatFactor": float(clearcoat),
                "clearcoatRoughnessFactor": float(clearcoat_roughness),
            }
            self.extensions_used.add("KHR_materials_clearcoat")
        if anisotropy > 0.01:
            mat.setdefault("extensions", {})["KHR_materials_anisotropy"] = {
                "anisotropyStrength": float(anisotropy),
                "anisotropyRotation": float(anisotropy_rotation),
            }
            self.extensions_used.add("KHR_materials_anisotropy")
        if sheen_color is not None:
            mat.setdefault("extensions", {})["KHR_materials_sheen"] = {
                "sheenColorFactor": [float(c) for c in sheen_color],
                "sheenRoughnessFactor": float(sheen_roughness),
            }
            self.extensions_used.add("KHR_materials_sheen")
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
            "asset": {"version": "2.0", "generator": "Abyan Desk v7.0 Studio Craft Builder"},
            "scene": 0,
            "scenes": [{"name": "DeskV7", "nodes": root_nodes}],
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
# COHERENT TILEABLE FBM NOISE & NORMAL MAP HELPERS (Zero White-Noise Static)
# ---------------------------------------------------------------------------
def tileable_value_noise(h: int, w: int, gy: int, gx: int, seed: int) -> np.ndarray:
    """Smooth tileable 2D periodic value noise via quintic interpolation."""
    rng = np.random.default_rng(seed)
    grid = rng.random((gy, gx), dtype=np.float32)
    ys = np.linspace(0, gy, h, endpoint=False, dtype=np.float32)
    xs = np.linspace(0, gx, w, endpoint=False, dtype=np.float32)
    iy = np.floor(ys).astype(np.int32)
    ix = np.floor(xs).astype(np.int32)
    fy = ys - iy
    fx = xs - ix
    fy = fy * fy * fy * (fy * (fy * 6.0 - 15.0) + 10.0)
    fx = fx * fx * fx * (fx * (fx * 6.0 - 15.0) + 10.0)
    iy0, iy1 = iy % gy, (iy + 1) % gy
    ix0, ix1 = ix % gx, (ix + 1) % gx
    v00 = grid[iy0[:, None], ix0[None, :]]
    v10 = grid[iy0[:, None], ix1[None, :]]
    v01 = grid[iy1[:, None], ix0[None, :]]
    v11 = grid[iy1[:, None], ix1[None, :]]
    top = v00 * (1.0 - fx[None, :]) + v10 * fx[None, :]
    bot = v01 * (1.0 - fx[None, :]) + v11 * fx[None, :]
    return (top * (1.0 - fy[:, None]) + bot * fy[:, None]).astype(np.float32)


def tileable_fbm(
    h: int, w: int, base_gy: int, base_gx: int, octaves: int = 4, seed: int = 1, gain: float = 0.5
) -> np.ndarray:
    acc = np.zeros((h, w), dtype=np.float32)
    amp = 1.0
    total = 0.0
    for k in range(octaves):
        gy = min(h // 2, max(2, base_gy * (2 ** k)))
        gx = min(w // 2, max(2, base_gx * (2 ** k)))
        acc += tileable_value_noise(h, w, gy, gx, seed + k * 97) * amp
        total += amp
        amp *= gain
    return acc / max(total, 1e-6)


def height_to_normal(height: np.ndarray, strength: float = 2.4, periodic: bool = True) -> Image.Image:
    if periodic:
        gx = (np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)) * 0.5 * strength
        gy = (np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)) * 0.5 * strength
    else:
        gx = np.gradient(height, axis=1) * strength
        gy = np.gradient(height, axis=0) * strength
    nz = np.ones_like(gx)
    nl = np.sqrt(gx * gx + gy * gy + nz * nz)
    nx = ((-gx / nl) * 0.5 + 0.5) * 255.0
    ny = ((-gy / nl) * 0.5 + 0.5) * 255.0
    nzu = ((nz / nl) * 0.5 + 0.5) * 255.0
    return Image.fromarray(np.stack([nx, ny, nzu], axis=-1).clip(0, 255).astype(np.uint8), "RGB")


def pack_orm(ao: np.ndarray, rough: np.ndarray, metal: np.ndarray | float = 0.0) -> Image.Image:
    ao_u8 = np.clip(ao * 255.0, 0, 255).astype(np.uint8)
    r_u8 = np.clip(rough * 255.0, 0, 255).astype(np.uint8)
    if isinstance(metal, (int, float)):
        m_u8 = np.full_like(ao_u8, int(np.clip(metal * 255.0, 0, 255)))
    else:
        m_u8 = np.clip(metal * 255.0, 0, 255).astype(np.uint8)
    return Image.fromarray(np.stack([ao_u8, r_u8, m_u8], axis=-1), "RGB")


# ---------------------------------------------------------------------------
# HIGH-CRAFT COHERENT PBR TEXTURE GENERATORS
# ---------------------------------------------------------------------------
def build_walnut_pbr(size: int = 1024) -> tuple[Image.Image, Image.Image, Image.Image]:
    """Rich Japanese walnut planks with cathedral arch grain, coherent pores, and satin-matte variation."""
    y, x = np.mgrid[0:size, 0:size].astype(np.float32)
    u, v = x / size, y / size
    n_planks = 4
    plank_id = np.floor(v * n_planks).astype(np.int32)
    plank_v = np.mod(v * n_planks, 1.0)

    # Coherent FBM distortion fields (completely tileable, no static noise!)
    warp_lo = tileable_fbm(size, size, 4, 2, octaves=3, seed=11)
    warp_hi = tileable_fbm(size, size, 16, 4, octaves=3, seed=29)
    pores = tileable_fbm(size, size, 128, 16, octaves=2, seed=47)

    # Per-plank phase shift & natural shade tint
    plank_shift = np.take([0.0, 0.37, 0.71, 0.19], plank_id)
    plank_tone = np.take([1.03, 0.94, 1.00, 0.91], plank_id)

    # Cathedral growth rings stretched along X (u)
    arch = np.sin((u + plank_shift) * math.tau * 1.0 + warp_lo * 2.2) * 0.42
    rings_in = (plank_v * 7.5 + arch + warp_lo * 1.45 + warp_hi * 0.25) * math.pi
    ring_band = 0.5 + 0.5 * np.sin(rings_in)
    ring_sharp = np.power(ring_band, 1.45)

    # Fine longitudinal grain lines & subtle dark wood vessel pores
    fiber = 0.5 + 0.5 * np.sin((v * 82.0 + warp_hi * 1.6) * math.tau)
    vessel_mask = np.clip((pores - 0.62) * 4.5, 0.0, 1.0)

    # Subtle chamfered plank joinery seam
    seam = np.exp(-((np.minimum(plank_v, 1.0 - plank_v)) * 85.0) ** 2)

    height = np.clip(
        0.58 + 0.20 * ring_sharp + 0.08 * fiber - 0.22 * vessel_mask - 0.42 * seam,
        0.0, 1.0,
    )

    # Warm rich walnut albedo (no chalky washout)
    tone = plank_tone * (0.76 + 0.34 * ring_sharp - 0.18 * vessel_mask - 0.26 * seam)
    r = np.clip(tone * 0.44 * 255.0, 0, 255).astype(np.uint8)
    g = np.clip(tone * 0.285 * 255.0, 0, 255).astype(np.uint8)
    b = np.clip(tone * 0.185 * 255.0, 0, 255).astype(np.uint8)
    albedo = Image.fromarray(np.stack([r, g, b], axis=-1), "RGB")

    normal = height_to_normal(height, strength=3.0, periodic=True)
    ao = np.clip(0.84 + 0.16 * height - 0.28 * seam, 0.35, 1.0)
    # Satin oil-rubbed finish on flat grain (0.44), matte inside pores/seams (0.78)
    rough = np.clip(0.56 - 0.12 * ring_sharp + 0.20 * vessel_mask + 0.22 * seam, 0.40, 0.84)
    orm = pack_orm(ao, rough, 0.0)
    return albedo, normal, orm


def build_felt_pbr(w: int = 1024, h: int = 512) -> tuple[Image.Image, Image.Image, Image.Image]:
    """Merino wool felt desk mat with heathered micro-weave, subtle fiber mottling, and stitched perimeter."""
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    u, v = x / w, y / h

    heather = tileable_fbm(h, w, 12, 24, octaves=4, seed=71)
    micro = tileable_fbm(h, w, 64, 128, octaves=2, seed=83)
    twill = 0.5 + 0.5 * np.sin((x * 0.72 + y * 0.72)) * np.cos((x * 0.72 - y * 0.72))
    weave = np.clip(0.45 * heather + 0.32 * micro + 0.23 * twill, 0.0, 1.0)

    # Perimeter dashed saddle-stitch recess
    margin_u, margin_v = 0.022, 0.044
    on_h = ((np.abs(v - margin_v) < 0.0042) | (np.abs(v - (1.0 - margin_v)) < 0.0042)) & (u > margin_u) & (u < 1.0 - margin_u)
    on_v = ((np.abs(u - margin_u) < 0.0022) | (np.abs(u - (1.0 - margin_u)) < 0.0022)) & (v > margin_v) & (v < 1.0 - margin_v)
    dash_h = (np.mod(u * 68.0, 1.0) < 0.58) & on_h
    dash_v = (np.mod(v * 34.0, 1.0) < 0.58) & on_v
    stitch = (dash_h | dash_v).astype(np.float32)

    height = np.clip(weave - stitch * 0.28, 0.0, 1.0)

    # Rich deep forest-matcha merino heather with warm sage stitch thread
    r = np.clip((0.125 + 0.055 * weave + 0.22 * stitch) * 255.0, 0, 255).astype(np.uint8)
    g = np.clip((0.205 + 0.075 * weave + 0.24 * stitch) * 255.0, 0, 255).astype(np.uint8)
    b = np.clip((0.165 + 0.060 * weave + 0.18 * stitch) * 255.0, 0, 255).astype(np.uint8)
    albedo = Image.fromarray(np.stack([r, g, b], axis=-1), "RGB")

    normal = height_to_normal(height, strength=2.6, periodic=False)
    ao = np.clip(0.86 + 0.14 * weave - 0.18 * stitch, 0.55, 1.0)
    rough = np.clip(0.95 - 0.07 * weave - 0.12 * stitch, 0.78, 0.98)
    orm = pack_orm(ao, rough, 0.0)
    return albedo, normal, orm


def build_brushed_metal_pbr(size: int = 512, radial: bool = False) -> tuple[Image.Image, Image.Image]:
    """Directional brushed brass or radial lathe-spun aluminum normal + ORM."""
    if radial:
        y, x = np.mgrid[0:size, 0:size].astype(np.float32)
        cx, cy = (x / size - 0.5) * 2.0, (y / size - 0.5) * 2.0
        r = np.sqrt(cx * cx + cy * cy)
        ang = np.arctan2(cy, cx)
        fine = 0.5 + 0.5 * np.sin(r * 210.0 + np.sin(r * 43.0) * 1.4)
        var = tileable_fbm(size, size, 12, 12, octaves=3, seed=131)
        aniso_band = 0.5 + 0.5 * np.sin(r * 64.0 + var * 2.5 + np.cos(ang * 2.0) * 0.25)
        h_field = np.clip(0.50 + 0.28 * fine + 0.22 * aniso_band, 0.0, 1.0)
    else:
        # Linear hairline brushing along U
        streak = tileable_fbm(size, size, 96, 6, octaves=3, seed=149)
        macro = tileable_fbm(size, size, 8, 4, octaves=2, seed=163)
        h_field = np.clip(0.65 * streak + 0.35 * macro, 0.0, 1.0)

    normal = height_to_normal(h_field, strength=1.25 if radial else 1.15, periodic=not radial)
    ao = np.clip(0.90 + 0.10 * h_field, 0.80, 1.0)
    # Satin brushed metal roughness floor >= 0.28 so sharp bevels never spike HalfFloat bloom fireflies
    rough = np.clip(0.28 + 0.18 * (1.0 - h_field), 0.28, 0.46)
    orm = pack_orm(ao, rough, 1.0)
    return normal, orm


def build_ceramic_chawan_pbr(size: int = 512) -> tuple[Image.Image, Image.Image, Image.Image]:
    """Hand-thrown Oribe/Raku dark emerald stoneware: unglazed raw clay foot (v<0.22) + speckled glaze drip."""
    y, x = np.mgrid[0:size, 0:size].astype(np.float32)
    u, v = x / size, y / size
    # Note: LatheGeometry V runs 0 (bottom center) -> 1 (inside center); outer rim peaks near v=0.60
    speck = tileable_fbm(size, size, 48, 48, octaves=3, seed=211)
    drip_wave = tileable_fbm(size, size, 6, 14, octaves=3, seed=223)
    throw_rings = 0.5 + 0.5 * np.sin(v * 58.0 * math.tau + drip_wave * 1.4)

    # Organic glaze boundary around foot ring (v ~ 0.22 +/- 0.04)
    glaze_edge = 0.22 + (drip_wave - 0.5) * 0.075
    glaze_mask = np.clip((v - glaze_edge) / 0.035, 0.0, 1.0)

    # Raw iron-clay stoneware foot (warm umber-charcoal) vs deep pooling emerald-pine glaze
    iron_fleck = np.clip((speck - 0.66) * 5.0, 0.0, 1.0)
    clay_r, clay_g, clay_b = 0.27 + 0.06 * speck, 0.21 + 0.05 * speck, 0.17 + 0.04 * speck
    rim_pool = np.exp(-((v - 0.60) / 0.14) ** 2)
    glaze_r = 0.085 + 0.055 * drip_wave + 0.055 * rim_pool - 0.04 * iron_fleck
    glaze_g = 0.185 + 0.095 * drip_wave + 0.075 * rim_pool - 0.05 * iron_fleck
    glaze_b = 0.140 + 0.065 * drip_wave + 0.050 * rim_pool - 0.04 * iron_fleck

    r = np.clip((clay_r * (1.0 - glaze_mask) + glaze_r * glaze_mask) * 255.0, 0, 255).astype(np.uint8)
    g = np.clip((clay_g * (1.0 - glaze_mask) + glaze_g * glaze_mask) * 255.0, 0, 255).astype(np.uint8)
    b = np.clip((clay_b * (1.0 - glaze_mask) + glaze_b * glaze_mask) * 255.0, 0, 255).astype(np.uint8)
    albedo = Image.fromarray(np.stack([r, g, b], axis=-1), "RGB")

    height = np.clip(0.50 + 0.20 * throw_rings + 0.14 * speck + 0.16 * glaze_mask - 0.10 * iron_fleck, 0.0, 1.0)
    normal = height_to_normal(height, strength=2.2, periodic=True)
    ao = np.clip(0.86 + 0.14 * height, 0.72, 1.0)
    # Matte raw stoneware clay at foot (0.88), glossy pooled glaze on body (0.18..0.32)
    rough = np.clip(0.88 * (1.0 - glaze_mask) + (0.20 + 0.14 * (1.0 - drip_wave) + 0.16 * iron_fleck) * glaze_mask, 0.16, 0.92)
    orm = pack_orm(ao, rough, 0.04)
    return albedo, normal, orm


def build_matcha_crema_pbr(size: int = 512) -> tuple[Image.Image, Image.Image]:
    y, x = np.mgrid[0:size, 0:size].astype(np.float32)
    cx, cy = (x / size - 0.5) * 2.0, (y / size - 0.5) * 2.0
    rad = np.sqrt(cx * cx + cy * cy)
    ang = np.arctan2(cy, cx)
    swirl = 0.5 + 0.5 * np.sin(rad * 14.0 + ang * 2.0)
    bubbles = tileable_fbm(size, size, 40, 40, octaves=3, seed=241)
    foam = np.clip(0.56 + 0.16 * swirl + 0.24 * bubbles - 0.22 * rad, 0.0, 1.0)
    r = np.clip((0.32 + 0.25 * foam) * 255.0, 0, 255).astype(np.uint8)
    g = np.clip((0.50 + 0.28 * foam) * 255.0, 0, 255).astype(np.uint8)
    b = np.clip((0.23 + 0.18 * foam) * 255.0, 0, 255).astype(np.uint8)
    albedo = Image.fromarray(np.stack([r, g, b], axis=-1), "RGB")
    normal = height_to_normal(foam, strength=2.4, periodic=False)
    return albedo, normal


def build_vinyl_pbr(size: int = 512) -> tuple[Image.Image, Image.Image, Image.Image]:
    """Micro-grooved LP vinyl record (normal + ORM) & custom JKT <-> SAITAMA center label."""
    y, x = np.mgrid[0:size, 0:size].astype(np.float32)
    cx, cy = (x / size - 0.5) * 2.0, (y / size - 0.5) * 2.0
    rad = np.sqrt(cx * cx + cy * cy)

    # High-frequency concentric micro-grooves + glossy silent track lead-in/lead-out dividers
    groove = 0.5 + 0.5 * np.sin(rad * 260.0 * math.pi)
    track_gap = (
        np.exp(-((rad - 0.52) / 0.015) ** 2)
        + np.exp(-((rad - 0.72) / 0.014) ** 2)
        + np.exp(-((rad - 0.89) / 0.018) ** 2)
    )
    track_gap = np.clip(track_gap, 0.0, 1.0)
    micro = groove * (1.0 - track_gap * 0.85)
    normal = height_to_normal(micro, strength=2.8, periodic=False)
    ao = np.clip(0.84 + 0.16 * micro, 0.74, 1.0)
    rough = np.clip(0.32 - 0.10 * track_gap - 0.04 * micro, 0.18, 0.34)
    orm = pack_orm(ao, rough, 0.15)

    # Custom printed vinyl center label (512x512, JKT <-> SAITAMA)
    lbl = Image.new("RGB", (size, size), (235, 226, 206))
    dr = ImageDraw.Draw(lbl)
    c = size // 2
    dr.ellipse([8, 8, size - 8, size - 8], fill=(104, 140, 108), outline=(52, 74, 56), width=8)
    dr.ellipse([44, 44, size - 44, size - 44], fill=(238, 231, 214), outline=(176, 134, 72), width=4)
    dr.ellipse([148, 148, size - 148, size - 148], fill=(186, 86, 66), outline=(238, 231, 214), width=4)
    dr.ellipse([c - 22, c - 22, c + 22, c + 22], fill=(24, 24, 24))
    font_lg = _load_font(28, bold=True)
    font_md = _load_font(20, bold=True)
    font_sm = _load_font(16, bold=False)
    dr.text((c, 88), "JKT <-> SAITAMA", fill=(32, 48, 38), font=font_lg, anchor="mm")
    dr.text((c, 122), "LO-FI STUDY · SIDE A", fill=(86, 104, 88), font=font_sm, anchor="mm")
    dr.text((c, size - 114), "ABYAN STUDIO", fill=(32, 48, 38), font=font_md, anchor="mm")
    dr.text((c, size - 84), "33 1/3 RPM · STEREO", fill=(116, 76, 56), font=font_sm, anchor="mm")
    return lbl, normal, orm


def build_washi_pbr(size: int = 512) -> tuple[Image.Image, Image.Image]:
    """Kozo mulberry paper fibers + warm bamboo spiral rib rings."""
    y, x = np.mgrid[0:size, 0:size].astype(np.float32)
    v = y / size
    fiber = tileable_fbm(size, size, 16, 16, octaves=4, seed=307)
    strand = tileable_fbm(size, size, 64, 12, octaves=2, seed=313)
    ribs = np.exp(-((np.mod(v * 14.0, 1.0) - 0.5) * 18.0) ** 2)
    h_field = np.clip(0.55 * fiber + 0.25 * strand - 0.25 * ribs, 0.0, 1.0)
    r = np.clip((0.95 - 0.06 * fiber - 0.28 * ribs) * 255.0, 0, 255).astype(np.uint8)
    g = np.clip((0.88 - 0.07 * fiber - 0.28 * ribs) * 255.0, 0, 255).astype(np.uint8)
    b = np.clip((0.74 - 0.08 * fiber - 0.26 * ribs) * 255.0, 0, 255).astype(np.uint8)
    albedo = Image.fromarray(np.stack([r, g, b], axis=-1), "RGB")
    normal = height_to_normal(h_field, strength=1.8, periodic=True)
    return albedo, normal


def build_leather_pbr(size: int = 256) -> tuple[Image.Image, Image.Image]:
    pebble = tileable_fbm(size, size, 32, 32, octaves=3, seed=353)
    normal = height_to_normal(pebble, strength=2.2, periodic=True)
    ao = np.clip(0.84 + 0.16 * pebble, 0.72, 1.0)
    rough = np.clip(0.46 + 0.14 * (1.0 - pebble), 0.42, 0.64)
    return normal, pack_orm(ao, rough, 0.04)


def build_bamboo_pbr(size: int = 256) -> tuple[Image.Image, Image.Image]:
    grain = tileable_fbm(size, size, 6, 48, octaves=3, seed=389)
    r = np.clip((0.74 + 0.12 * grain) * 255.0, 0, 255).astype(np.uint8)
    g = np.clip((0.60 + 0.11 * grain) * 255.0, 0, 255).astype(np.uint8)
    b = np.clip((0.38 + 0.08 * grain) * 255.0, 0, 255).astype(np.uint8)
    return Image.fromarray(np.stack([r, g, b], axis=-1), "RGB"), height_to_normal(grain, strength=1.8, periodic=True)


def build_linen_pbr(size: int = 512) -> tuple[Image.Image, Image.Image, Image.Image]:
    y, x = np.mgrid[0:size, 0:size].astype(np.float32)
    warp = 0.5 + 0.5 * np.sin(x * 1.15)
    weft = 0.5 + 0.5 * np.sin(y * 1.15)
    fbm = tileable_fbm(size, size, 16, 16, octaves=3, seed=409)
    weave = np.clip(0.40 * warp + 0.40 * weft + 0.20 * fbm, 0.0, 1.0)
    r = np.clip((0.12 + 0.05 * weave) * 255.0, 0, 255).astype(np.uint8)
    g = np.clip((0.15 + 0.06 * weave) * 255.0, 0, 255).astype(np.uint8)
    b = np.clip((0.14 + 0.05 * weave) * 255.0, 0, 255).astype(np.uint8)
    albedo = Image.fromarray(np.stack([r, g, b], axis=-1), "RGB")
    normal = height_to_normal(weave, strength=2.4, periodic=True)
    orm = pack_orm(0.86 + 0.14 * weave, 0.88 - 0.08 * weave, 0.0)
    return albedo, normal, orm


def build_page_edges_tex(size: int = 256) -> tuple[Image.Image, Image.Image]:
    y, _ = np.mgrid[0:size, 0:size].astype(np.float32)
    lines = 0.5 + 0.5 * np.sin(y * 1.55)
    var = tileable_fbm(size, size, 16, 4, octaves=2, seed=421)
    h_field = np.clip(0.70 * lines + 0.30 * var, 0.0, 1.0)
    r = np.clip((0.86 + 0.08 * h_field) * 255.0, 0, 255).astype(np.uint8)
    g = np.clip((0.82 + 0.08 * h_field) * 255.0, 0, 255).astype(np.uint8)
    b = np.clip((0.73 + 0.08 * h_field) * 255.0, 0, 255).astype(np.uint8)
    return Image.fromarray(np.stack([r, g, b], axis=-1), "RGB"), height_to_normal(h_field, strength=2.6, periodic=True)


def _load_font(size: int, bold: bool = False, mono: bool = False) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    candidates: list[str] = []
    if mono:
        candidates = ["consolab.ttf" if bold else "consola.ttf", "courbd.ttf" if bold else "cour.ttf"]
    else:
        candidates = ["segoeuib.ttf" if bold else "segoeui.ttf", "arialbd.ttf" if bold else "arial.ttf"]
    for name in candidates:
        for base in (Path("C:/Windows/Fonts"), Path("/usr/share/fonts/truetype/dejavu")):
            fp = base / name
            if fp.exists():
                try:
                    return ImageFont.truetype(str(fp), size)
                except Exception:
                    pass
    return ImageFont.load_default()


def build_notebook_pages_pbr(w: int = 1024, h: int = 768) -> tuple[Image.Image, Image.Image]:
    """Crisp 1024x768 cotton-paper folio: left architecture sketch + right ABYAN · NOTES."""
    paper = tileable_fbm(h, w, 24, 32, octaves=4, seed=457)
    base_r = np.clip((0.955 - 0.045 * paper) * 255.0, 0, 255).astype(np.uint8)
    base_g = np.clip((0.930 - 0.050 * paper) * 255.0, 0, 255).astype(np.uint8)
    base_b = np.clip((0.875 - 0.055 * paper) * 255.0, 0, 255).astype(np.uint8)
    img = Image.fromarray(np.stack([base_r, base_g, base_b], axis=-1), "RGB")
    dr = ImageDraw.Draw(img)

    # Left page subtle dot grid
    for gx in range(44, 476, 26):
        for gy in range(52, h - 52, 26):
            dr.rectangle([gx, gy, gx + 2, gy + 2], fill=(166, 174, 162))

    # Left page: Architecture flow sketch
    f_head = _load_font(22, bold=True, mono=True)
    f_node = _load_font(17, bold=True, mono=True)
    f_sub = _load_font(14, bold=False, mono=True)
    dr.text((52, 46), "SYSTEM ARCHITECTURE SKETCH", fill=(54, 108, 78), font=f_sub)
    dr.line([(52, 70), (456, 70)], fill=(190, 188, 174), width=2)

    nodes = [
        (56, 108, 172, 68, "MCP Core", "Win32 · CDP"),
        (274, 108, 172, 68, "Arisu Lens", "Zero-Credit"),
        (162, 256, 188, 70, "arisu-flow", "YAML DAG"),
        (56, 412, 172, 66, "CelenganKita", "PWA · OCR"),
        (274, 412, 172, 66, "Bip Max WIP", "Zepp OS BLE"),
    ]
    # Ink connectors first
    ink = (46, 102, 74)
    dr.line([(228, 142), (274, 142)], fill=ink, width=3)
    dr.line([(142, 176), (222, 256)], fill=ink, width=3)
    dr.line([(360, 176), (288, 256)], fill=ink, width=3)
    dr.line([(220, 326), (142, 412)], fill=ink, width=3)
    dr.line([(292, 326), (360, 412)], fill=ink, width=3)

    for nx, ny, nw, nh, title, sub in nodes:
        dr.rounded_rectangle([nx, ny, nx + nw, ny + nh], radius=10, fill=(230, 239, 231), outline=ink, width=3)
        dr.text((nx + 14, ny + 14), title, fill=(26, 46, 36), font=f_node)
        dr.text((nx + 14, ny + 40), sub, fill=(72, 108, 86), font=f_sub)

    # Bottom-left margin note
    dr.rounded_rectangle([56, 536, 446, 676], radius=10, fill=(242, 235, 218), outline=(188, 170, 142), width=2)
    dr.text((74, 554), "PeDaS 2026 · #1 NATIONAL", fill=(166, 74, 52), font=f_node)
    dr.text((74, 586), "APTIKOM x PANDI · Domain Threat ML", fill=(54, 62, 56), font=f_sub)
    dr.text((74, 614), "UNSADA IT · GPA 3.83 / 4.00", fill=(54, 62, 56), font=f_sub)
    dr.text((74, 642), "Jakarta <-> Chichibu, Saitama", fill=(72, 108, 86), font=f_sub)

    # Right page: ABYAN · NOTES (exact required sections)
    f_title = _load_font(30, bold=True)
    f_sec = _load_font(18, bold=True, mono=True)
    f_body = _load_font(16, bold=False)

    dr.rectangle([564, 56, 962, 70], fill=(48, 104, 76))
    dr.text((564, 90), "ABYAN · NOTES", fill=(26, 38, 32), font=f_title)
    dr.text((564, 130), "Software & AI Systems Engineer", fill=(86, 102, 92), font=f_body)

    sections = [
        (192, "AI & MCP TOOLS", [
            "arisu-computer-use (Win32 UIA + CDP)",
            "arisu-flow YAML DAG + Web Studio",
            "Local-first agents & Arisu Lens v3",
        ]),
        (376, "WEB & 3D APPS", [
            "CelenganKita PWA + Capacitor Android",
            "Interactive Three.js WebGL2 Studio",
            "Changhong AR (Unity / Vuforia)",
        ]),
        (560, "JAVA & MOBILE", [
            "PT Softem: Java 21, Spring Boot, POI",
            "Ninomiya Saitama: Ops Tools & SOP",
            "Amazfit Bip Max Zepp OS (WIP)",
        ]),
    ]
    for sy, heading, lines in sections:
        dr.rectangle([564, sy + 4, 578, sy + 18], fill=(48, 104, 76))
        dr.text((590, sy), heading, fill=(32, 78, 56), font=f_sec)
        dr.line([(564, sy + 28), (962, sy + 28)], fill=(204, 198, 184), width=2)
        for li, line in enumerate(lines):
            ly = sy + 40 + li * 30
            dr.ellipse([568, ly + 7, 574, ly + 13], fill=(166, 74, 52))
            dr.text((586, ly), line, fill=(42, 50, 46), font=f_body)

    # Soft center binding gutter crease shadow
    arr = np.asarray(img, dtype=np.float32)
    gx = np.arange(w, dtype=np.float32)
    gutter_shade = 1.0 - 0.28 * np.exp(-((gx - w * 0.5) / 28.0) ** 2)
    arr *= gutter_shade[None, :, None]
    albedo = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGB")
    normal = height_to_normal(paper, strength=1.1, periodic=True)
    return albedo, normal


def build_keyboard_legends_pbr(
    key_layout: list[tuple[float, float, float, float, str, str]],
    board_w: float,
    board_d: float,
    w: int = 1024,
    h: int = 512,
) -> tuple[Image.Image, Image.Image, Image.Image]:
    """Top-projected crisp 1024x512 PBT keycap legend atlas + subtle PBT micro-grain normal/ORM."""
    grain = tileable_fbm(h, w, 64, 128, octaves=2, seed=503)
    img = Image.new("RGB", (w, h), (38, 42, 44))
    dr = ImageDraw.Draw(img)

    palette = {
        "cream": ((230, 223, 208), (44, 50, 46), (118, 134, 120)),
        "matcha": ((104, 140, 110), (240, 244, 236), (200, 224, 202)),
        "terra": ((186, 84, 62), (250, 244, 236), (242, 204, 186)),
    }
    f_main = _load_font(22, bold=True)
    f_mod = _load_font(15, bold=True, mono=True)
    f_sub = _load_font(12, bold=False, mono=True)

    for kx, kz, kw, kd, style, legend in key_layout:
        u0 = (kx - kw * 0.5) / board_w + 0.5
        u1 = (kx + kw * 0.5) / board_w + 0.5
        v0 = (kz - kd * 0.5) / board_d + 0.5
        v1 = (kz + kd * 0.5) / board_d + 0.5
        x0, x1 = int(u0 * w), int(u1 * w)
        y0, y1 = int(v0 * h), int(v1 * h)
        bg, fg, sub_c = palette[style]
        # Fill slightly beyond key edge so beveled walls inherit the exact keycap dye color
        dr.rectangle([max(0, x0 - 3), max(0, y0 - 3), min(w - 1, x1 + 3), min(h - 1, y1 + 3)], fill=bg)
        # Subtle dished highlight ring inside top face
        pad_x = max(3, int((x1 - x0) * 0.14))
        pad_y = max(3, int((y1 - y0) * 0.16))
        dish_c = tuple(min(255, c + 8) for c in bg)
        dr.rounded_rectangle([x0 + pad_x, y0 + pad_y, x1 - pad_x, y1 - pad_y], radius=5, fill=dish_c)

        if legend:
            parts = legend.split("|")
            main_txt = parts[0]
            sub_txt = parts[1] if len(parts) > 1 else ""
            cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
            font = f_main if len(main_txt) <= 2 else f_mod
            dr.text((cx, cy - (4 if sub_txt else 0)), main_txt, fill=fg, font=font, anchor="mm")
            if sub_txt:
                dr.text((x1 - pad_x - 3, y1 - pad_y - 3), sub_txt, fill=sub_c, font=f_sub, anchor="rb")

    # Modulate gently with coherent PBT micro-stipple
    arr = np.asarray(img, dtype=np.float32) * (0.95 + 0.08 * grain[..., None])
    albedo = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGB")
    normal = height_to_normal(grain, strength=0.85, periodic=True)
    orm = pack_orm(0.92 + 0.08 * grain, 0.58 + 0.10 * (1.0 - grain), 0.0)
    return albedo, normal, orm


def build_botanical_textures() -> dict[str, Image.Image]:
    """Succulent sage-to-rose leaf gradient, bonsai bark + foliage, and bookshelf spine texture."""
    # 1. Succulent leaf UV gradient (V=0 base sage -> V=1 dusty rose-terracotta tip)
    s = 256
    y, x = np.mgrid[0:s, 0:s].astype(np.float32)
    v = y / s
    fbm = tileable_fbm(s, s, 8, 8, octaves=3, seed=601)
    tip = np.clip((v - 0.68) / 0.30, 0.0, 1.0) ** 1.4
    powder = 0.06 * fbm
    r = np.clip((0.30 + 0.36 * tip + powder) * 255.0, 0, 255).astype(np.uint8)
    g = np.clip((0.49 - 0.17 * tip + powder) * 255.0, 0, 255).astype(np.uint8)
    b = np.clip((0.36 - 0.04 * tip + powder) * 255.0, 0, 255).astype(np.uint8)
    succ_alb = Image.fromarray(np.stack([r, g, b], axis=-1), "RGB")

    # 2. Bonsai bark albedo + normal
    bark = tileable_fbm(s, s, 8, 28, octaves=4, seed=613)
    br = np.clip((0.20 + 0.14 * bark) * 255.0, 0, 255).astype(np.uint8)
    bg = np.clip((0.16 + 0.11 * bark) * 255.0, 0, 255).astype(np.uint8)
    bb = np.clip((0.13 + 0.08 * bark) * 255.0, 0, 255).astype(np.uint8)
    bark_alb = Image.fromarray(np.stack([br, bg, bb], axis=-1), "RGB")
    bark_nrm = height_to_normal(bark, strength=3.4, periodic=True)

    # 3. Bonsai pine-needle foliage pad albedo + normal
    fol = tileable_fbm(s, s, 28, 28, octaves=4, seed=631)
    fr = np.clip((0.14 + 0.16 * fol) * 255.0, 0, 255).astype(np.uint8)
    fg = np.clip((0.29 + 0.24 * fol) * 255.0, 0, 255).astype(np.uint8)
    fb = np.clip((0.18 + 0.14 * fol) * 255.0, 0, 255).astype(np.uint8)
    fol_alb = Image.fromarray(np.stack([fr, fg, fb], axis=-1), "RGB")
    fol_nrm = height_to_normal(fol, strength=3.2, periodic=True)

    # 4. Dark garden soil & fine pebbles
    soil = tileable_fbm(s, s, 32, 32, octaves=4, seed=647)
    sr = np.clip((0.15 + 0.12 * soil) * 255.0, 0, 255).astype(np.uint8)
    sg = np.clip((0.13 + 0.10 * soil) * 255.0, 0, 255).astype(np.uint8)
    sb = np.clip((0.10 + 0.08 * soil) * 255.0, 0, 255).astype(np.uint8)
    soil_alb = Image.fromarray(np.stack([sr, sg, sb], axis=-1), "RGB")
    soil_nrm = height_to_normal(soil, strength=3.2, periodic=True)

    return {
        "succ_alb": succ_alb,
        "bark_alb": bark_alb,
        "bark_nrm": bark_nrm,
        "fol_alb": fol_alb,
        "fol_nrm": fol_nrm,
        "soil_alb": soil_alb,
        "soil_nrm": soil_nrm,
    }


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


def merge_parts(
    parts: list[tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray]]
) -> tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray]:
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
    tris = idx.reshape(-1, 3).copy()
    center = pos.mean(axis=0)
    v0, v1, v2 = pos[tris[:, 0]], pos[tris[:, 1]], pos[tris[:, 2]]
    fn = np.cross(v1 - v0, v2 - v0)
    tri_c = (v0 + v1 + v2) / 3.0 - center
    if float(np.sum(np.einsum("ij,ij->i", fn, tri_c))) < 0.0:
        tris = tris[:, [0, 2, 1]]
    return tris.reshape(-1).astype(np.uint32)


def gen_beveled_box(
    w: float, h: float, d: float, bevel: float = 0.003, segs: int = 2
) -> tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray]:
    b = min(bevel, w * 0.42, h * 0.42, d * 0.42)
    hx, hy, hz = w * 0.5 - b, h * 0.5 - b, d * 0.5 - b
    hw, hh, hd = w * 0.5, h * 0.5, d * 0.5
    s = max(1, segs)

    def axis_samples(half_len: float) -> list[float]:
        if b <= 1e-6 or half_len <= b + 1e-6:
            return [-half_len, half_len]
        core = half_len - b
        return [-half_len + (b * i / s) for i in range(s + 1)] + [core + (b * i / s) for i in range(s + 1)]

    xs, ys, zs = axis_samples(hw), axis_samples(hh), axis_samples(hd)
    faces_spec = [
        (xs, list(reversed(zs)), lambda u, v: (u, hh, v), w, d),
        (xs, zs, lambda u, v: (u, -hh, v), w, d),
        (xs, ys, lambda u, v: (u, v, hd), w, h),
        (list(reversed(xs)), ys, lambda u, v: (u, v, -hd), w, h),
        (list(reversed(zs)), ys, lambda u, v: (hw, v, u), d, h),
        (zs, ys, lambda u, v: (-hw, v, u), d, h),
    ]
    verts, norms, uvs, idx = [], [], [], []
    for u_vals, v_vals, fn, su, sv in faces_spec:
        base = len(verts)
        nu, nv = len(u_vals), len(v_vals)
        for v in v_vals:
            for u in u_vals:
                x, y, z = fn(u, v)
                cx, cy, cz = max(-hx, min(hx, x)), max(-hy, min(hy, y)), max(-hz, min(hz, z))
                dx, dy, dz = x - cx, y - cy, z - cz
                ln = math.sqrt(dx * dx + dy * dy + dz * dz)
                if ln > 1e-8:
                    nx, ny, nz = dx / ln, dy / ln, dz / ln
                    px, py, pz = cx + nx * b, cy + ny * b, cz + nz * b
                else:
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
                idx.extend([a, a + 1, a + nu + 1, a, a + nu + 1, a + nu])
    return (
        np.array(verts, dtype=np.float32),
        np.array(norms, dtype=np.float32),
        np.array(uvs, dtype=np.float32),
        np.array(idx, dtype=np.uint32),
    )


def gen_lathe(profile_ry: list[tuple[float, float]], segs: int = 32, planar_top_uv: bool = False) -> tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray]:
    verts, uvs = [], []
    m = len(profile_ry)
    max_r = max((r for r, _ in profile_ry), default=1.0)
    for k, (r, y) in enumerate(profile_ry):
        v_coord = k / max(1, m - 1)
        for i in range(segs + 1):
            u_coord = i / segs
            ang = u_coord * math.tau
            px, pz = math.cos(ang) * r, math.sin(ang) * r
            verts.append((px, y, pz))
            if planar_top_uv:
                uvs.append((px / (2.0 * max(max_r, 1e-5)) + 0.5, pz / (2.0 * max(max_r, 1e-5)) + 0.5))
            else:
                uvs.append((u_coord, v_coord))
    idx = []
    stride = segs + 1
    for k in range(m - 1):
        for i in range(segs):
            a = k * stride + i
            idx.extend([a, a + stride, a + 1, a + 1, a + stride, a + stride + 1])
    pos = np.array(verts, dtype=np.float32)
    idx_arr = ensure_outward_winding(pos, np.array(idx, dtype=np.uint32))
    nrm = compute_smooth_normals(pos, idx_arr)
    return pos, nrm, np.array(uvs, dtype=np.float32), idx_arr


def gen_cyl(
    r_bot: float, r_top: float, h: float, segs: int = 24, bevel: float = 0.001, planar_top_uv: bool = False
) -> tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray]:
    hh = h * 0.5
    b = min(bevel, h * 0.25, min(r_bot, r_top) * 0.25)
    if b > 1e-5:
        prof = [
            (0.0, -hh), (max(0.0, r_bot - b), -hh), (r_bot, -hh + b),
            (r_top, hh - b), (max(0.0, r_top - b), hh), (0.0, hh),
        ]
    else:
        prof = [(0.0, -hh), (r_bot, -hh), (r_top, hh), (0.0, hh)]
    return gen_lathe(prof, segs, planar_top_uv=planar_top_uv)


def gen_tapered_tube(
    points: list[tuple[float, float, float]], radii: list[float] | float, segs: int = 10
) -> tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray]:
    pts = [np.array(p, dtype=np.float32) for p in points]
    n_pts = len(pts)
    rad_list = [float(radii)] * n_pts if isinstance(radii, (int, float)) else [float(r) for r in radii]
    verts, uvs = [], []
    for k, p in enumerate(pts):
        if k == 0:
            tang = pts[1] - pts[0]
        elif k == n_pts - 1:
            tang = pts[-1] - pts[-2]
        else:
            tang = pts[k + 1] - pts[k - 1]
        tang = tang / max(float(np.linalg.norm(tang)), 1e-8)
        up = np.array([0, 1, 0], dtype=np.float32) if abs(float(tang[1])) < 0.92 else np.array([1, 0, 0], dtype=np.float32)
        side = np.cross(tang, up)
        side /= max(float(np.linalg.norm(side)), 1e-8)
        binorm = np.cross(side, tang)
        v_coord = k / max(1, n_pts - 1)
        rk = rad_list[k]
        for i in range(segs + 1):
            u_coord = i / segs
            a = u_coord * math.tau
            verts.append(p + (side * math.cos(a) + binorm * math.sin(a)) * rk)
            uvs.append((u_coord, v_coord))
    idx = []
    stride = segs + 1
    for k in range(n_pts - 1):
        for i in range(segs):
            a = k * stride + i
            idx.extend([a, a + 1, a + stride, a + 1, a + stride + 1, a + stride])
    pos = np.array(verts, dtype=np.float32)
    idx_arr = ensure_outward_winding(pos, np.array(idx, dtype=np.uint32))
    nrm = compute_smooth_normals(pos, idx_arr)
    return pos, nrm, np.array(uvs, dtype=np.float32), idx_arr


def gen_keycap(
    w: float, h: float, d: float,
    world_x: float, world_z: float, board_w: float, board_d: float,
) -> tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray]:
    """Sculpted tapered PBT keycap with subtle cylindrical top dish and board-projected UV0 (~24 tris)."""
    hw, hd = w * 0.5, d * 0.5
    tw, td = hw * 0.80, hd * 0.78
    dish = 0.0012
    # 12 vertices: 4 bottom skirt, 4 top perimeter, 4 inner dish corners (no wasted polys)
    verts = np.array([
        # Bottom skirt (y=0)
        [-hw, 0.0,  hd], [ hw, 0.0,  hd], [ hw, 0.0, -hd], [-hw, 0.0, -hd],
        # Top shoulder (y=h)
        [-tw, h,  td], [ tw, h,  td], [ tw, h, -td], [-tw, h, -td],
        # Inner concave dish center strip (y=h-dish)
        [-tw * 0.55, h - dish, 0.0], [ tw * 0.55, h - dish, 0.0],
    ], dtype=np.float32)
    idx = np.array([
        # 4 sloped walls (CCW outward)
        0, 1, 5,  0, 5, 4,
        1, 2, 6,  1, 6, 5,
        2, 3, 7,  2, 7, 6,
        3, 0, 4,  3, 4, 7,
        # Concave cylindrical top face (6 tris)
        4, 5, 9,  4, 9, 8,
        5, 6, 9,
        6, 7, 8,  6, 8, 9,
        7, 4, 8,
    ], dtype=np.uint32)
    # Project UV0 directly from keycap position on board so top legends align cleanly
    uv = np.stack([
        (world_x + verts[:, 0]) / board_w + 0.5,
        (world_z + verts[:, 2]) / board_d + 0.5,
    ], axis=-1).astype(np.float32)
    nrm = compute_smooth_normals(verts, idx)
    return verts, nrm, uv, idx


def gen_succulent_petal(length: float, width: float, thick: float, curl: float) -> tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray]:
    """Fleshy tapered Echeveria rosette leaf with pointed tip and subtle upward cup."""
    steps = 4
    verts, uvs = [], []
    # Cross-section per station: left edge, top ridge, right edge, bottom keel (4 verts/ring)
    for k in range(steps + 1):
        t = k / steps
        z = t * length
        # Widest near t=0.58, pointed tip at t=1.0
        w_t = width * math.sin((t ** 0.72) * math.pi) * (1.0 - 0.12 * t)
        th_t = thick * (1.0 - 0.78 * t)
        y_mid = curl * (t ** 1.7)
        if k == steps:
            # Pointed tip apex
            verts.append((0.0, y_mid + th_t * 0.3, z))
            uvs.append((0.5, 1.0))
        else:
            verts.extend([
                (-w_t * 0.5, y_mid, z),
                (0.0, y_mid + th_t * 0.42, z),
                (w_t * 0.5, y_mid, z),
                (0.0, y_mid - th_t * 0.58, z),
            ])
            uvs.extend([(0.0, t), (0.5, t), (1.0, t), (0.5, t)])
    idx = []
    for k in range(steps - 1):
        b0, b1 = k * 4, (k + 1) * 4
        for s in range(4):
            sn = (s + 1) % 4
            idx.extend([b0 + s, b1 + s, b1 + sn, b0 + s, b1 + sn, b0 + sn])
    tip = steps * 4
    last = (steps - 1) * 4
    for s in range(4):
        sn = (s + 1) % 4
        idx.extend([last + s, tip, last + sn])
    pos = np.array(verts, dtype=np.float32)
    idx_arr = ensure_outward_winding(pos, np.array(idx, dtype=np.uint32))
    nrm = compute_smooth_normals(pos, idx_arr)
    return pos, nrm, np.array(uvs, dtype=np.float32), idx_arr


def gen_foliage_cloud(rx: float, ry: float, rz: float, seed: int = 1) -> tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray]:
    """Organic undulating bonsai foliage pad (deformed UV sphere with flattened bottom & scalloped crown)."""
    u_seg, v_seg = 16, 10
    rng = np.random.default_rng(seed)
    ph1, ph2 = float(rng.uniform(0, math.tau)), float(rng.uniform(0, math.tau))
    verts, uvs = [], []
    for iv in range(v_seg + 1):
        v = iv / v_seg
        phi = v * math.pi
        for iu in range(u_seg + 1):
            u = iu / u_seg
            th = u * math.tau
            sx = math.sin(phi) * math.cos(th)
            sy = math.cos(phi)
            sz = math.sin(phi) * math.sin(th)
            # Flatten bottom slightly and add organic ruffled botanical clusters
            if sy < 0.0:
                sy *= 0.48
            lump = 1.0 + 0.16 * math.sin(th * 3.0 + ph1) * math.sin(phi) + 0.11 * math.cos(th * 5.0 - ph2) * math.sin(phi * 2.0)
            verts.append((sx * rx * lump, sy * ry * lump, sz * rz * lump))
            uvs.append((u * 2.0, v * 2.0))
    idx = []
    stride = u_seg + 1
    for iv in range(v_seg):
        for iu in range(u_seg):
            a = iv * stride + iu
            idx.extend([a, a + stride, a + 1, a + 1, a + stride, a + stride + 1])
    pos = np.array(verts, dtype=np.float32)
    idx_arr = ensure_outward_winding(pos, np.array(idx, dtype=np.uint32))
    nrm = compute_smooth_normals(pos, idx_arr)
    return pos, nrm, np.array(uvs, dtype=np.float32), idx_arr


def gen_banker_shade(rx: float, ry: float, length_z: float, thick: float = 0.0045) -> tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray]:
    arc_segs = 18
    hz = length_z * 0.5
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
        b0, b1 = zi * m, (zi + 1) * m
        for k in range(m):
            kn = (k + 1) % m
            idx.extend([b0 + k, b0 + kn, b1 + k, b0 + kn, b1 + kn, b1 + k])
    pos = np.array(verts, dtype=np.float32)
    idx_arr = np.array(idx, dtype=np.uint32)
    nrm = compute_smooth_normals(pos, idx_arr)
    return pos, nrm, np.array(uvs, dtype=np.float32), idx_arr


def gen_screen_quad(w: float, h: float, facing: str = "+Z") -> tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray]:
    hw, hh = w * 0.5, h * 0.5
    if facing == "+Z":
        pos = np.array([[-hw, -hh, 0], [hw, -hh, 0], [hw, hh, 0], [-hw, hh, 0]], dtype=np.float32)
        nrm = np.array([[0, 0, 1]] * 4, dtype=np.float32)
    else:
        pos = np.array([[-hw, 0, hh], [hw, 0, hh], [hw, 0, -hh], [-hw, 0, -hh]], dtype=np.float32)
        nrm = np.array([[0, 1, 0]] * 4, dtype=np.float32)
    uv = np.array([[0, 0], [1, 0], [1, 1], [0, 1]], dtype=np.float32)
    idx = np.array([0, 1, 2, 0, 2, 3], dtype=np.uint32)
    return pos, nrm, uv, idx


def gen_arched_notebook_pages(w: float = 0.224, d: float = 0.168) -> tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray]:
    """Naturally arched open folio pages with crisp binding crease in the middle."""
    nx, nz = 24, 4
    verts, uvs = [], []
    for iz in range(nz + 1):
        vz = iz / nz
        z = (vz - 0.5) * d
        for ix in range(nx + 1):
            ux = ix / nx
            x = (ux - 0.5) * w
            u = min(1.0, abs(x) / (w * 0.5))
            arch = math.sin(u * math.pi) * 0.0062 + (1.0 - math.exp(-u * 6.5)) * 0.0028
            verts.append((x, arch, z))
            # V=0 bottom (+Z front), V=1 top (-Z back) in Three.js glTF convention -> flipV cleanly for upright page text
            uvs.append((ux, vz))
    idx = []
    stride = nx + 1
    for iz in range(nz):
        for ix in range(nx):
            a = iz * stride + ix
            idx.extend([a, a + stride, a + 1, a + 1, a + stride, a + stride + 1])
    pos = np.array(verts, dtype=np.float32)
    idx_arr = np.array(idx, dtype=np.uint32)
    nrm = compute_smooth_normals(pos, idx_arr)
    return pos, nrm, np.array(uvs, dtype=np.float32), idx_arr


def add_part_node(
    b: GlbBuilder, name: str, geom: tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray],
    mat_idx: int, uv1: np.ndarray | None = None,
    t: tuple[float, float, float] | None = None,
    r: tuple[float, float, float] | None = None,
) -> int:
    pos, nrm, uv0, idx = geom
    m_idx = b.add_mesh(name + "_Mesh", pos, nrm, uv0, idx, mat_idx, uv1=uv1)
    return b.add_node(name, mesh=m_idx, translation=t, rotation_euler_xyz=r)


def compute_desk_uv1(pos: np.ndarray) -> np.ndarray:
    """Maps world desk (X in [-0.70, 0.70], Z in [-0.35, 0.35]) to [0, 1] UV1 for Cycles AO & Lightmaps."""
    u = np.clip((pos[:, 0] / 1.40) + 0.5, 0.002, 0.998)
    v = np.clip((pos[:, 2] / 0.70) + 0.5, 0.002, 0.998)
    return np.stack([u, v], axis=-1).astype(np.float32)


# ---------------------------------------------------------------------------
# BUNDLE 1: studio-craft-shell.glb
# ---------------------------------------------------------------------------
def build_studio_shell_glb() -> None:
    b = GlbBuilder()
    w_alb, w_nrm, w_orm = build_walnut_pbr(1024)
    f_alb, f_nrm, f_orm = build_felt_pbr(1024, 512)
    br_nrm, br_orm = build_brushed_metal_pbr(512, radial=False)
    washi_alb, washi_nrm = build_washi_pbr(512)
    leath_nrm, leath_orm = build_leather_pbr(256)
    bot = build_botanical_textures()

    tex_w_alb = b.add_texture_pil(w_alb, "walnut_1k_alb")
    tex_w_nrm = b.add_texture_pil(w_nrm, "walnut_1k_nrm")
    tex_w_orm = b.add_texture_pil(w_orm, "walnut_1k_orm")
    tex_f_alb = b.add_texture_pil(f_alb, "felt_1k_alb", sampler=1)
    tex_f_nrm = b.add_texture_pil(f_nrm, "felt_1k_nrm", sampler=1)
    tex_f_orm = b.add_texture_pil(f_orm, "felt_1k_orm", sampler=1)
    tex_br_nrm = b.add_texture_pil(br_nrm, "brass_nrm")
    tex_br_orm = b.add_texture_pil(br_orm, "brass_orm")
    tex_washi_alb = b.add_texture_pil(washi_alb, "washi_alb")
    tex_washi_nrm = b.add_texture_pil(washi_nrm, "washi_nrm")
    tex_leath_nrm = b.add_texture_pil(leath_nrm, "leather_nrm")
    tex_leath_orm = b.add_texture_pil(leath_orm, "leather_orm")
    tex_succ_alb = b.add_texture_pil(bot["succ_alb"], "succulent_alb", sampler=1)
    tex_bark_alb = b.add_texture_pil(bot["bark_alb"], "bonsai_bark_alb")
    tex_bark_nrm = b.add_texture_pil(bot["bark_nrm"], "bonsai_bark_nrm")
    tex_fol_alb = b.add_texture_pil(bot["fol_alb"], "bonsai_fol_alb")
    tex_fol_nrm = b.add_texture_pil(bot["fol_nrm"], "bonsai_fol_nrm")
    tex_soil_alb = b.add_texture_pil(bot["soil_alb"], "soil_alb")
    tex_soil_nrm = b.add_texture_pil(bot["soil_nrm"], "soil_nrm")

    mats = {
        "walnut": b.add_material(
            "MAT_WALNUT_PBR", (0.95, 0.88, 0.80, 1), metallic=0.0, roughness=1.0,
            base_tex=tex_w_alb, normal_tex=tex_w_nrm, normal_scale=0.72, orm_tex=tex_w_orm,
        ),
        "walnut_dark": b.add_material(
            "MAT_WALNUT_DARK", (0.44, 0.37, 0.32, 1), metallic=0.0, roughness=1.0,
            base_tex=tex_w_alb, normal_tex=tex_w_nrm, normal_scale=0.58, orm_tex=tex_w_orm,
        ),
        "birch": b.add_material(
            "MAT_BIRCH_PEGBOARD", (0.86, 0.72, 0.54, 1), metallic=0.0, roughness=0.68,
            normal_tex=tex_w_nrm, normal_scale=0.22,
        ),
        "felt": b.add_material(
            "MAT_WOOL_FELT_PBR", (1.0, 1.0, 1.0, 1), metallic=0.0, roughness=1.0,
            base_tex=tex_f_alb, normal_tex=tex_f_nrm, normal_scale=0.72, orm_tex=tex_f_orm,
            sheen_color=(0.36, 0.50, 0.42), sheen_roughness=0.80,
        ),
        "brass": b.add_material(
            "MAT_BRUSHED_BRASS", (0.80, 0.61, 0.30, 1), metallic=0.84, roughness=1.0,
            normal_tex=tex_br_nrm, normal_scale=0.35, orm_tex=tex_br_orm, anisotropy=0.0,
        ),
        "aged_brass": b.add_material(
            "MAT_AGED_BRASS", (0.48, 0.37, 0.21, 1), metallic=0.68, roughness=0.46,
            normal_tex=tex_br_nrm, normal_scale=0.25, anisotropy=0.0,
        ),
        "anodized": b.add_material("MAT_ANODIZED_BLACK", (0.10, 0.11, 0.13, 1), metallic=0.48, roughness=0.48),
        "charcoal": b.add_material("MAT_CHARCOAL_MATTE", (0.11, 0.12, 0.13, 1), metallic=0.05, roughness=0.78),
        "leather": b.add_material(
            "MAT_STITCHED_LEATHER", (0.10, 0.105, 0.115, 1), metallic=0.04, roughness=1.0,
            normal_tex=tex_leath_nrm, normal_scale=0.65, orm_tex=tex_leath_orm,
        ),
        "washi": b.add_material(
            "MAT_WASHI_LANTERN", (1.0, 1.0, 1.0, 1), metallic=0.0, roughness=0.88,
            base_tex=tex_washi_alb, normal_tex=tex_washi_nrm, normal_scale=0.45,
            emissive=(0.98, 0.68, 0.36), emissive_strength=0.85,
        ),
        "terracotta": b.add_material("MAT_KEY_TERRACOTTA", (0.72, 0.32, 0.24, 1), metallic=0.0, roughness=0.64),
        "paper_cream": b.add_material("MAT_PAPER_CREAM", (0.93, 0.90, 0.83, 1), roughness=0.88),
        # Botanical & shelf materials
        "pot_sage": b.add_material(
            "MAT_POT_STONEWARE", (0.24, 0.36, 0.30, 1), metallic=0.04, roughness=0.34,
            clearcoat=0.55, clearcoat_roughness=0.22,
        ),
        "pot_indigo": b.add_material(
            "MAT_BONSAI_TRAY", (0.16, 0.22, 0.28, 1), metallic=0.06, roughness=0.26,
            clearcoat=0.68, clearcoat_roughness=0.16,
        ),
        "soil": b.add_material(
            "MAT_GARDEN_SOIL", (1.0, 1.0, 1.0, 1), metallic=0.0, roughness=0.92,
            base_tex=tex_soil_alb, normal_tex=tex_soil_nrm, normal_scale=0.90,
        ),
        "succulent": b.add_material(
            "MAT_SUCCULENT_LEAF", (1.0, 1.0, 1.0, 1), metallic=0.0, roughness=0.52,
            base_tex=tex_succ_alb, clearcoat=0.18, clearcoat_roughness=0.35,
        ),
        "bark": b.add_material(
            "MAT_BONSAI_BARK", (1.0, 1.0, 1.0, 1), metallic=0.0, roughness=0.88,
            base_tex=tex_bark_alb, normal_tex=tex_bark_nrm, normal_scale=0.85,
        ),
        "bonsai_fol": b.add_material(
            "MAT_BONSAI_FOLIAGE", (1.0, 1.0, 1.0, 1), metallic=0.0, roughness=0.76,
            base_tex=tex_fol_alb, normal_tex=tex_fol_nrm, normal_scale=0.85,
        ),
        "book_pine": b.add_material("MAT_BOOK_PINE", (0.18, 0.35, 0.27, 1), roughness=0.78),
        "book_linen": b.add_material("MAT_BOOK_LINEN", (0.82, 0.76, 0.65, 1), roughness=0.82),
        "book_slate": b.add_material("MAT_BOOK_SLATE", (0.18, 0.25, 0.31, 1), roughness=0.78),
        "book_sage": b.add_material("MAT_BOOK_SAGE", (0.42, 0.54, 0.45, 1), roughness=0.80),
    }

    shell_children: list[int] = []

    # 1. Beveled Solid Walnut Tabletop with UV1 lightmap/AO coords
    top = transform_geom(gen_beveled_box(1.40, 0.038, 0.70, bevel=0.007, segs=2), t=(0, -0.019, 0))
    shell_children.append(add_part_node(b, "SHELL_TABLETOP", top, mats["walnut"], uv1=compute_desk_uv1(top[0])))

    # Apron + Tapered Walnut Legs + Brass Ferrules + Grommet
    apron = transform_geom(gen_beveled_box(1.28, 0.036, 0.56, bevel=0.003, segs=2), t=(0, -0.056, -0.01))
    legs_parts = [apron]
    brass_parts = [transform_geom(gen_lathe([(0.018, 0), (0.026, 0), (0.026, 0.003), (0.016, 0.003), (0.016, -0.005)], 24), t=(0, 0.0005, -0.295))]
    for lx, lz, rz, rx in ((-0.59, -0.25, 0.06, -0.05), (0.59, -0.25, -0.06, -0.05),
                           (-0.59, 0.25, 0.06, 0.05), (0.59, 0.25, -0.06, 0.05)):
        legs_parts.append(transform_geom(gen_cyl(0.014, 0.022, 0.71, 14), t=(lx, -0.39, lz), r=(rx, 0, rz)))
        brass_parts.append(transform_geom(gen_cyl(0.0145, 0.0165, 0.048, 14),
                                          t=(lx + (-0.02 if lx < 0 else 0.02), -0.716, lz + (-0.018 if lz < 0 else 0.018))))
    shell_children.append(add_part_node(b, "SHELL_DESK_FRAME", merge_parts(legs_parts), mats["walnut_dark"]))
    shell_children.append(add_part_node(b, "SHELL_DESK_BRASS", merge_parts(brass_parts), mats["aged_brass"]))

    # 2. Beveled Forest-Green Wool Felt Desk Mat with UV1 lightmap/AO coords
    felt_mat = transform_geom(gen_beveled_box(0.86, 0.0042, 0.38, bevel=0.0018, segs=2), t=(-0.04, 0.0021, 0.03))
    shell_children.append(add_part_node(b, "SHELL_FELT_MAT", felt_mat, mats["felt"], uv1=compute_desk_uv1(felt_mat[0])))

    # 3. Right Wall Birch Pegboard + Sculpted 3D Over-Ear Studio Headphones
    peg_children: list[int] = [
        add_part_node(b, "PEGBOARD_SLAB", gen_beveled_box(0.36, 0.34, 0.016, bevel=0.004, segs=2), mats["birch"]),
    ]
    hole_parts = [
        transform_geom(gen_cyl(0.0042, 0.0042, 0.002, 8, bevel=0.0), t=(gx * 0.044, gy * 0.044, 0.0085), r=(math.pi / 2, 0, 0))
        for gx in range(-3, 4) for gy in range(-3, 4)
    ]
    peg_children.append(add_part_node(b, "PEGBOARD_HOLES", merge_parts(hole_parts), mats["walnut_dark"]))
    peg_children.append(add_part_node(b, "PEGBOARD_MEMO", transform_geom(gen_beveled_box(0.115, 0.145, 0.005, bevel=0.0008, segs=1), t=(0.090, 0.030, 0.011)), mats["paper_cream"]))
    peg_children.append(add_part_node(b, "PEGBOARD_CLIP", transform_geom(gen_beveled_box(0.115, 0.020, 0.007, bevel=0.0008, segs=1), t=(0.090, 0.094, 0.012)), mats["terracotta"]))

    hp_brass = [transform_geom(gen_cyl(0.0065, 0.0065, 0.046, 12), t=(-0.068, 0.068, 0.026), r=(math.pi / 2, 0, 0))]
    hb_pts = [(math.cos(math.radians(15 + i * 150 / 14)) * 0.060 - 0.068,
               math.sin(math.radians(15 + i * 150 / 14)) * 0.064 + 0.005, 0.038) for i in range(15)]
    hp_leather = [gen_tapered_tube(hb_pts, 0.0095, 10)]
    hp_cups = []
    for sx in (-1, 1):
        hp_brass.append(gen_tapered_tube([(-0.068 + sx * 0.058, 0.023, 0.038), (-0.068 + sx * 0.064, -0.018, 0.038)], 0.0042, 8))
        hp_brass.append(transform_geom(gen_cyl(0.027, 0.027, 0.004, 18), t=(-0.068 + sx * 0.062, -0.028, 0.038), r=(0, 0, math.pi / 2)))
        hp_cups.append(transform_geom(gen_cyl(0.031, 0.027, 0.022, 20, bevel=0.003), t=(-0.068 + sx * 0.052, -0.028, 0.038), r=(0, 0, sx * math.pi / 2)))
        hp_leather.append(transform_geom(gen_cyl(0.031, 0.031, 0.014, 20, bevel=0.005), t=(-0.068 + sx * 0.038, -0.028, 0.038), r=(0, 0, sx * math.pi / 2)))
    peg_children.append(add_part_node(b, "PEGBOARD_HP_BRASS", merge_parts(hp_brass), mats["brass"]))
    peg_children.append(add_part_node(b, "PEGBOARD_HP_LEATHER", merge_parts(hp_leather), mats["leather"]))
    peg_children.append(add_part_node(b, "PEGBOARD_HP_CUPS", merge_parts(hp_cups), mats["anodized"]))
    shell_children.append(b.add_node("DESK_WALL_PEGBOARD", children=peg_children, translation=(1.03, 0.27, -0.345)))

    # 4. Ribbed Japanese Washi Paper Lantern + Dark Walnut Wall Bracket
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

    # 5. UPGRADED WINDOWSILL SUCCULENT (Turned Stoneware Pot + Soil + 24 Pointed Echeveria Petals)
    pot_prof = [
        (0.0, 0.0), (0.021, 0.0), (0.023, 0.004), (0.027, 0.022), (0.029, 0.035),
        (0.0305, 0.039), (0.0285, 0.041), (0.0245, 0.040), (0.0235, 0.031), (0.0, 0.031),
    ]
    soil_prof = [(0.0, 0.035), (0.012, 0.0345), (0.022, 0.033), (0.0245, 0.031)]
    petals = []
    # 3 concentric Echeveria rosette tiers (10 outer, 8 mid, 6 inner buds = 24 sculpted petals!)
    tiers = [
        (10, 0.024, 0.0145, 0.0046, 0.0035, 0.037, -0.18, 0.0),
        (8,  0.019, 0.0122, 0.0042, 0.0052, 0.040, -0.52, 0.34),
        (6,  0.013, 0.0095, 0.0036, 0.0058, 0.043, -0.92, 0.68),
    ]
    for count, plen, pwid, pth, pcurl, py, pitch, phase in tiers:
        base_petal = gen_succulent_petal(plen, pwid, pth, pcurl)
        for i in range(count):
            ang = phase + (i / count) * math.tau
            tilt = pitch + 0.06 * math.sin(i * 2.1)
            petals.append(transform_geom(base_petal, t=(0.0, py, 0.0), r=(tilt, ang, 0.0)))
    succ_node = b.add_node("SHELL_SILL_SUCCULENT", children=[
        add_part_node(b, "SUCC_POT", gen_lathe(pot_prof, 24), mats["pot_sage"]),
        add_part_node(b, "SUCC_SOIL", gen_lathe(soil_prof, 20), mats["soil"]),
        add_part_node(b, "SUCC_ROSETTE", merge_parts(petals), mats["succulent"]),
    ], translation=(-0.48, 0.033, -0.37))
    shell_children.append(succ_node)

    # 6. UPGRADED LEFT SHELF BONSAI (Glazed Ceramic Tray + Twisted S-Curve Trunk/Branches + 8 Layered Canopy Pads)
    tray_parts = [
        transform_geom(gen_beveled_box(0.096, 0.032, 0.068, bevel=0.004, segs=2), t=(0, 0.020, 0)),
        transform_geom(gen_beveled_box(0.102, 0.006, 0.074, bevel=0.002, segs=1), t=(0, 0.036, 0)),
    ]
    for fx, fz in ((-0.038, -0.024), (0.038, -0.024), (-0.038, 0.024), (0.038, 0.024)):
        tray_parts.append(transform_geom(gen_beveled_box(0.014, 0.006, 0.012, bevel=0.001, segs=1), t=(fx, 0.003, fz)))
    moss_mound = transform_geom(gen_foliage_cloud(0.042, 0.012, 0.028, seed=19), t=(0.0, 0.036, 0.0))

    # Graceful S-curved gnarled trunk + 3 structural limbs
    trunk_pts = [
        (0.004, 0.034, 0.002), (-0.004, 0.056, 0.004), (-0.016, 0.082, 0.000),
        (-0.006, 0.106, -0.004), (0.006, 0.128, 0.002), (0.002, 0.146, 0.000),
    ]
    trunk_rads = [0.0115, 0.0095, 0.0080, 0.0064, 0.0048, 0.0032]
    branch_l = [(-0.014, 0.080, 0.000), (-0.032, 0.094, 0.006), (-0.046, 0.102, 0.008)]
    branch_r = [(-0.004, 0.106, -0.004), (0.020, 0.116, -0.008), (0.038, 0.120, -0.006)]
    branch_b = [(0.004, 0.124, 0.002), (-0.010, 0.134, -0.018), (-0.020, 0.140, -0.024)]
    bark_geom = merge_parts([
        gen_tapered_tube(trunk_pts, trunk_rads, 10),
        gen_tapered_tube(branch_l, [0.0055, 0.0038, 0.0022], 7),
        gen_tapered_tube(branch_r, [0.0050, 0.0035, 0.0020], 7),
        gen_tapered_tube(branch_b, [0.0042, 0.0028, 0.0018], 7),
    ])
    # 8 layered organic pine cloud pads at branch tips & apex
    pad_specs = [
        (-0.048, 0.108,  0.010, 0.032, 0.015, 0.024, 11),
        (-0.034, 0.115,  0.004, 0.025, 0.013, 0.021, 17),
        ( 0.039, 0.124, -0.006, 0.034, 0.015, 0.024, 23),
        ( 0.022, 0.130, -0.002, 0.026, 0.013, 0.020, 29),
        (-0.022, 0.145, -0.024, 0.028, 0.014, 0.022, 31),
        ( 0.002, 0.152,  0.002, 0.038, 0.018, 0.028, 37),
        (-0.012, 0.158,  0.008, 0.026, 0.014, 0.022, 41),
        ( 0.016, 0.156,  0.006, 0.025, 0.013, 0.020, 43),
    ]
    fol_geom = merge_parts([
        transform_geom(gen_foliage_cloud(rx, ry, rz, seed=sd), t=(px, py, pz))
        for px, py, pz, rx, ry, rz, sd in pad_specs
    ])
    bonsai_node = b.add_node("SHELL_SHELF_BONSAI", children=[
        add_part_node(b, "BONSAI_TRAY", merge_parts(tray_parts), mats["pot_indigo"]),
        add_part_node(b, "BONSAI_MOSS", moss_mound, mats["soil"]),
        add_part_node(b, "BONSAI_TRUNK", bark_geom, mats["bark"]),
        add_part_node(b, "BONSAI_CANOPY", fol_geom, mats["bonsai_fol"]),
    ], translation=(-0.82, 0.291, -0.275))
    shell_children.append(bonsai_node)

    # 7. UPGRADED LEFT SHELF BOOKS (Beveled Hardcovers + Recessed Cream Page Blocks + Spine Bands)
    book_specs = [
        (-1.180, 0.291, -0.28, 0.026, 0.132, 0.096, 0.0,  "book_pine"),
        (-1.151, 0.291, -0.28, 0.024, 0.142, 0.098, 0.0,  "book_linen"),
        (-1.122, 0.291, -0.28, 0.028, 0.124, 0.094, 0.0,  "terracotta"),
        (-1.091, 0.291, -0.28, 0.024, 0.136, 0.096, 0.0,  "book_slate"),
        (-1.036, 0.291, -0.28, 0.022, 0.128, 0.092, 0.26, "book_sage"),
    ]
    book_pages = []
    book_bands = []
    book_children: list[int] = []
    for bi, (bx, by, bz, bw, bh, bd, rot_z, mkey) in enumerate(book_specs):
        cy = by + bh * 0.5 * math.cos(rot_z)
        cover = transform_geom(gen_beveled_box(bw, bh, bd, bevel=0.0022, segs=1), t=(bx, cy, bz), r=(0, 0, rot_z))
        book_children.append(add_part_node(b, f"SHELF_BOOK_{bi}", cover, mats[mkey]))
        pages = transform_geom(gen_beveled_box(bw * 0.78, bh - 0.007, bd - 0.006, bevel=0.0005, segs=1),
                               t=(bx, cy, bz - 0.004), r=(0, 0, rot_z))
        book_pages.append(pages)
        # Brass spine accent band facing +Z
        band = transform_geom(gen_beveled_box(bw + 0.001, 0.006, 0.002, bevel=0.0003, segs=1),
                              t=(bx, cy + bh * 0.24, bz + bd * 0.50), r=(0, 0, rot_z))
        book_bands.append(band)
    book_children.append(add_part_node(b, "SHELF_BOOKS_PAGES", merge_parts(book_pages), mats["paper_cream"]))
    book_children.append(add_part_node(b, "SHELF_BOOKS_BANDS", merge_parts(book_bands), mats["brass"]))
    shell_children.append(b.add_node("SHELL_SHELF_BOOKS", children=book_children))

    root = b.add_node("DESK_STUDIO_SHELL_V6", children=shell_children)
    out_path = OUT_MODELS / "studio-craft-shell.glb"
    b.write(out_path, [root])
    print(f"[GLB] Wrote {out_path.name} ({out_path.stat().st_size / 1024:.1f} KB)")


# ---------------------------------------------------------------------------
# BUNDLE 2: desk-hero-props-v6.glb (NO Handheld; Added Open A4 Notebook & 72 Keycaps)
# ---------------------------------------------------------------------------
def build_75_keyboard_layout() -> list[tuple[float, float, float, float, str, str]]:
    """Returns 72 individual keycap specs: (x, z, w, d, style, legend) on 0.312 x 0.104m plate."""
    # Exact 15u wide 75% compact layout (1u = 0.0195m, 1.5mm real gap between caps!)
    u = 0.0196
    gap = 0.0016
    row_z = [-0.040, -0.020, 0.000, 0.020, 0.040]
    rows_def: list[list[tuple[float, str, str]]] = [
        # Row 0: ESC, 1..0, -, =, BKSP (leave top-right slot open for brass rotary encoder!)
        [(1.0, "terra", "ESC"), (1.0, "cream", "1|ぬ"), (1.0, "cream", "2|ふ"), (1.0, "cream", "3|あ"),
         (1.0, "cream", "4|う"), (1.0, "cream", "5|え"), (1.0, "cream", "6|お"), (1.0, "cream", "7|や"),
         (1.0, "cream", "8|ゆ"), (1.0, "cream", "9|よ"), (1.0, "cream", "0|わ"), (1.0, "cream", "-"),
         (1.0, "cream", "="), (1.75, "matcha", "BKSP")],
        # Row 1: TAB, Q..P, [, ], \, DEL
        [(1.5, "matcha", "TAB"), (1.0, "cream", "Q"), (1.0, "cream", "W"), (1.0, "cream", "E"),
         (1.0, "cream", "R"), (1.0, "cream", "T"), (1.0, "cream", "Y"), (1.0, "cream", "U"),
         (1.0, "cream", "I"), (1.0, "cream", "O"), (1.0, "cream", "P"), (1.0, "cream", "["),
         (1.0, "cream", "]"), (1.5, "matcha", "\\"), (1.0, "matcha", "DEL")],
        # Row 2: CAPS, A..L, ;, ', ENTER, PGUP
        [(1.75, "matcha", "CAPS"), (1.0, "cream", "A"), (1.0, "cream", "S"), (1.0, "cream", "D"),
         (1.0, "cream", "F"), (1.0, "cream", "G"), (1.0, "cream", "H"), (1.0, "cream", "J"),
         (1.0, "cream", "K"), (1.0, "cream", "L"), (1.0, "cream", ";"), (1.0, "cream", "'"),
         (2.25, "terra", "ENTER"), (1.0, "matcha", "PGU")],
        # Row 3: SHIFT, Z..M, ,, ., /, SHIFT, UP, PGDN
        [(2.25, "matcha", "SHIFT"), (1.0, "cream", "Z"), (1.0, "cream", "X"), (1.0, "cream", "C"),
         (1.0, "cream", "V"), (1.0, "cream", "B"), (1.0, "cream", "N"), (1.0, "cream", "M"),
         (1.0, "cream", ","), (1.0, "cream", "."), (1.0, "cream", "/"), (1.75, "matcha", "SHFT"),
         (1.0, "matcha", "^"), (1.0, "matcha", "PGD")],
        # Row 4: CTRL, WIN, ALT, SPACE(6.25u), ALT, FN, <, v, >
        [(1.25, "matcha", "CTRL"), (1.25, "matcha", "SYS"), (1.25, "matcha", "ALT"),
         (6.25, "cream", ""), (1.0, "matcha", "ALT"), (1.0, "matcha", "FN"),
         (1.0, "matcha", "<"), (1.0, "matcha", "v"), (1.0, "matcha", ">")],
    ]
    out: list[tuple[float, float, float, float, str, str]] = []
    start_x = -16.0 * u * 0.5
    kd = u - gap
    for r_idx, row in enumerate(rows_def):
        cursor = start_x
        rz = row_z[r_idx]
        for units, style, legend in row:
            span = units * u
            kx = cursor + span * 0.5
            kw = span - gap
            out.append((kx, rz, kw, kd, style, legend))
            cursor += span
    return out


def build_hero_props_v6_glb() -> None:
    b = GlbBuilder()
    # 512px walnut for smaller hero props (high texel density at ~1/4 the bytes of 1024px)
    w_alb, w_nrm, w_orm = build_walnut_pbr(512)
    br_nrm, br_orm = build_brushed_metal_pbr(512, radial=False)
    al_nrm, al_orm = build_brushed_metal_pbr(512, radial=True)
    cer_alb, cer_nrm, cer_orm = build_ceramic_chawan_pbr(512)
    crema_alb, crema_nrm = build_matcha_crema_pbr(512)
    bamb_alb, bamb_nrm = build_bamboo_pbr(256)
    vin_lbl, vin_nrm, vin_orm = build_vinyl_pbr(512)
    lin_alb, lin_nrm, lin_orm = build_linen_pbr(512)
    pg_alb, pg_nrm = build_notebook_pages_pbr(1024, 768)
    edge_alb, edge_nrm = build_page_edges_tex(256)

    key_layout = build_75_keyboard_layout()
    board_w, board_d = 0.316, 0.104
    kbd_alb, kbd_nrm, kbd_orm = build_keyboard_legends_pbr(key_layout, board_w, board_d, 1024, 512)

    tex_w_alb = b.add_texture_pil(w_alb, "walnut_hero_alb")
    tex_w_nrm = b.add_texture_pil(w_nrm, "walnut_hero_nrm")
    tex_w_orm = b.add_texture_pil(w_orm, "walnut_hero_orm")
    tex_br_nrm = b.add_texture_pil(br_nrm, "brass_nrm")
    tex_br_orm = b.add_texture_pil(br_orm, "brass_orm")
    tex_al_nrm = b.add_texture_pil(al_nrm, "alum_radial_nrm", sampler=1)
    tex_al_orm = b.add_texture_pil(al_orm, "alum_radial_orm", sampler=1)
    tex_cer_alb = b.add_texture_pil(cer_alb, "chawan_raku_alb")
    tex_cer_nrm = b.add_texture_pil(cer_nrm, "chawan_raku_nrm")
    tex_cer_orm = b.add_texture_pil(cer_orm, "chawan_raku_orm")
    tex_crema_alb = b.add_texture_pil(crema_alb, "matcha_crema_alb", sampler=1)
    tex_crema_nrm = b.add_texture_pil(crema_nrm, "matcha_crema_nrm", sampler=1)
    tex_bamb_alb = b.add_texture_pil(bamb_alb, "bamboo_chasen_alb")
    tex_bamb_nrm = b.add_texture_pil(bamb_nrm, "bamboo_chasen_nrm")
    tex_vin_lbl = b.add_texture_pil(vin_lbl, "vinyl_label_saitama", sampler=1)
    tex_vin_nrm = b.add_texture_pil(vin_nrm, "vinyl_grooves_nrm", sampler=1)
    tex_vin_orm = b.add_texture_pil(vin_orm, "vinyl_grooves_orm", sampler=1)
    tex_kbd_alb = b.add_texture_pil(kbd_alb, "kbd_pbt_legends", sampler=1)
    tex_kbd_nrm = b.add_texture_pil(kbd_nrm, "kbd_pbt_nrm", sampler=1)
    tex_kbd_orm = b.add_texture_pil(kbd_orm, "kbd_pbt_orm", sampler=1)
    tex_lin_alb = b.add_texture_pil(lin_alb, "notebook_linen_alb")
    tex_lin_nrm = b.add_texture_pil(lin_nrm, "notebook_linen_nrm")
    tex_lin_orm = b.add_texture_pil(lin_orm, "notebook_linen_orm")
    tex_pg_alb = b.add_texture_pil(pg_alb, "notebook_pages_alb", sampler=1)
    tex_pg_nrm = b.add_texture_pil(pg_nrm, "notebook_pages_nrm", sampler=1)
    tex_edge_alb = b.add_texture_pil(edge_alb, "notebook_edges_alb")
    tex_edge_nrm = b.add_texture_pil(edge_nrm, "notebook_edges_nrm")

    mats = {
        "walnut": b.add_material(
            "MAT_WALNUT_PBR", (0.95, 0.88, 0.80, 1), metallic=0.0, roughness=1.0,
            base_tex=tex_w_alb, normal_tex=tex_w_nrm, normal_scale=0.68, orm_tex=tex_w_orm,
        ),
        "cedar": b.add_material(
            "MAT_CEDAR_PBR", (1.0, 0.94, 0.84, 1), metallic=0.0, roughness=0.78,
            base_tex=tex_w_alb, normal_tex=tex_w_nrm, normal_scale=0.48,
        ),
        "brass": b.add_material(
            "MAT_BRUSHED_BRASS", (0.80, 0.61, 0.30, 1), metallic=0.84, roughness=1.0,
            normal_tex=tex_br_nrm, normal_scale=0.35, orm_tex=tex_br_orm, anisotropy=0.0,
        ),
        "aluminum": b.add_material(
            "MAT_BRUSHED_ALUM", (0.74, 0.77, 0.76, 1), metallic=0.82, roughness=1.0,
            normal_tex=tex_al_nrm, normal_scale=0.38, orm_tex=tex_al_orm, anisotropy=0.0,
        ),
        "anodized": b.add_material(
            "MAT_ANODIZED_BLACK", (0.10, 0.11, 0.13, 1), metallic=0.45, roughness=0.52,
            normal_tex=tex_br_nrm, normal_scale=0.14, anisotropy=0.0,
        ),
        "titanium": b.add_material(
            "MAT_DARK_TITANIUM", (0.16, 0.18, 0.21, 1), metallic=0.42, roughness=0.52,
            normal_tex=tex_br_nrm, normal_scale=0.14, anisotropy=0.0,
        ),
        "charcoal": b.add_material("MAT_CHARCOAL_MATTE", (0.11, 0.12, 0.13, 1), metallic=0.05, roughness=0.78),
        "emerald_shade": b.add_material(
            "MAT_LAMP_SHADE_EMERALD", (0.04, 0.23, 0.13, 1), metallic=0.04, roughness=0.16,
            clearcoat=0.88, clearcoat_roughness=0.08,
            emissive=(0.03, 0.14, 0.08), emissive_strength=0.16, double_sided=True,
        ),
        "shade_inner": b.add_material(
            "MAT_LAMP_SHADE_INNER", (0.86, 0.68, 0.36, 1), metallic=0.72, roughness=0.34,
            emissive=(1.0, 0.72, 0.38), emissive_strength=0.65, double_sided=True,
        ),
        "bulb_emissive": b.add_material(
            "MAT_LAMP_BULB_EMISSIVE", (1.0, 0.94, 0.80, 1), metallic=0.0, roughness=0.18,
            emissive=(1.0, 0.74, 0.40), emissive_strength=1.75,
        ),
        "ceramic": b.add_material(
            "MAT_CHAWAN_CERAMIC", (1.0, 1.0, 1.0, 1), metallic=0.06, roughness=1.0,
            base_tex=tex_cer_alb, normal_tex=tex_cer_nrm, normal_scale=0.75, orm_tex=tex_cer_orm,
            clearcoat=0.75, clearcoat_roughness=0.14,
        ),
        "matcha_foam": b.add_material(
            "MAT_MATCHA_CREMA", (1.0, 1.0, 1.0, 1), metallic=0.0, roughness=0.62,
            base_tex=tex_crema_alb, normal_tex=tex_crema_nrm, normal_scale=0.55,
        ),
        "bamboo": b.add_material(
            "MAT_BAMBOO_CHASEN", (1.0, 1.0, 1.0, 1), metallic=0.0, roughness=0.64,
            base_tex=tex_bamb_alb, normal_tex=tex_bamb_nrm, normal_scale=0.55,
        ),
        "vinyl": b.add_material(
            "MAT_VINYL_BLACK", (0.045, 0.050, 0.058, 1), metallic=0.15, roughness=1.0,
            normal_tex=tex_vin_nrm, normal_scale=0.72, orm_tex=tex_vin_orm,
            anisotropy=0.0, clearcoat=0.22, clearcoat_roughness=0.24,
        ),
        "vinyl_label": b.add_material(
            "MAT_VINYL_LABEL", (1.0, 1.0, 1.0, 1), metallic=0.0, roughness=0.72,
            base_tex=tex_vin_lbl,
        ),
        "kbd_pbt": b.add_material(
            "MAT_KBD_PBT_LEGENDS", (1.0, 1.0, 1.0, 1), metallic=0.0, roughness=1.0,
            base_tex=tex_kbd_alb, normal_tex=tex_kbd_nrm, normal_scale=0.35, orm_tex=tex_kbd_orm,
        ),
        "notebook_linen": b.add_material(
            "MAT_NOTEBOOK_LINEN", (1.0, 1.0, 1.0, 1), metallic=0.0, roughness=1.0,
            base_tex=tex_lin_alb, normal_tex=tex_lin_nrm, normal_scale=0.72, orm_tex=tex_lin_orm,
            sheen_color=(0.30, 0.34, 0.32), sheen_roughness=0.82,
        ),
        "notebook_pages": b.add_material(
            "MAT_NOTEBOOK_PAGES", (1.0, 1.0, 1.0, 1), metallic=0.0, roughness=0.88,
            base_tex=tex_pg_alb, normal_tex=tex_pg_nrm, normal_scale=0.32,
        ),
        "notebook_edges": b.add_material(
            "MAT_NOTEBOOK_EDGES", (1.0, 1.0, 1.0, 1), metallic=0.0, roughness=0.86,
            base_tex=tex_edge_alb, normal_tex=tex_edge_nrm, normal_scale=0.65,
        ),
        "ribbon": b.add_material("MAT_BOOKMARK_RIBBON", (0.74, 0.30, 0.22, 1), metallic=0.0, roughness=0.58),
        "screen_arisu": b.add_material("MAT_SCREEN_ARISU", (1.0, 1.0, 1.0, 1), unlit=True),
        "screen_celengan": b.add_material("MAT_SCREEN_CELENGAN", (1.0, 1.0, 1.0, 1), unlit=True),
        "led_green": b.add_material(
            "MAT_LED_GREEN", (0.42, 0.96, 0.66, 1), roughness=0.2,
            emissive=(0.32, 0.92, 0.58), emissive_strength=2.0,
        ),
        "bias_warm": b.add_material(
            "MAT_BIAS_WARM", (1.0, 0.84, 0.60, 1), roughness=0.3,
            emissive=(1.0, 0.72, 0.42), emissive_strength=1.35,
        ),
    }

    root_nodes: list[int] = []

    # --- 1. DESK_LAMP_WARM (-0.58, 0, -0.24, rotY -0.16) ---
    base_prof = [(0, 0), (0.076, 0), (0.076, 0.008), (0.070, 0.014), (0.056, 0.018),
                 (0.045, 0.026), (0.022, 0.032), (0.016, 0.042), (0, 0.042)]
    lamp_brass = [
        gen_lathe(base_prof, 28),
        gen_tapered_tube([(0, 0.036, 0), (-0.028, 0.228, 0)], 0.0075, 12),
        gen_tapered_tube([(-0.028, 0.228, 0), (0.106, 0.356, 0)], 0.0065, 12),
        transform_geom(gen_cyl(0.013, 0.013, 0.028, 14, bevel=0.003), t=(-0.028, 0.228, 0), r=(math.pi / 2, 0, 0)),
        transform_geom(gen_cyl(0.011, 0.011, 0.022, 14, bevel=0.003), t=(0.106, 0.356, 0), r=(math.pi / 2, 0, 0)),
        transform_geom(gen_cyl(0.0045, 0.0055, 0.016, 10), t=(0.044, 0.021, 0.016), r=(0.2, 0, -0.3)),
    ]
    shade_t, shade_r = (0.122, 0.326, 0.0), (0.0, 0.0, -0.32)
    shade_outer = transform_geom(gen_banker_shade(0.064, 0.056, 0.156, 0.005), t=shade_t, r=shade_r)
    shade_inner = transform_geom(gen_banker_shade(0.057, 0.049, 0.148, 0.002), t=shade_t, r=shade_r)
    bulb_prof = [(0, 0.020), (0.009, 0.020), (0.010, 0.008), (0.019, -0.006), (0.020, -0.020), (0.014, -0.032), (0, -0.037)]
    bulb = transform_geom(gen_lathe(bulb_prof, 18), t=(0.122, 0.320, 0.0), r=shade_r)
    for sz in (-0.081, 0.081):
        lamp_brass.append(transform_geom(gen_cyl(0.0105, 0.0105, 0.009, 14), t=(0.122, 0.332, sz), r=(math.pi / 2, 0, 0)))

    root_nodes.append(b.add_node("DESK_LAMP_WARM", children=[
        add_part_node(b, "LAMP_BRASS_RIG", merge_parts(lamp_brass), mats["brass"]),
        add_part_node(b, "LAMP_SHADE_EMERALD", shade_outer, mats["emerald_shade"]),
        add_part_node(b, "LAMP_SHADE_INNER", shade_inner, mats["shade_inner"]),
        add_part_node(b, "LAMP_BULB_EMISSIVE", bulb, mats["bulb_emissive"]),
    ], translation=(-0.58, 0.0, -0.24), rotation_euler_xyz=(0.0, -0.16, 0.0)))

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
        transform_geom(gen_lathe(platter_prof, 40, planar_top_uv=True), t=(-0.026, 0.041, 0)),
        transform_geom(gen_cyl(0.015, 0.015, 0.014, 16), t=(0.100, 0.056, -0.068)),
        transform_geom(gen_beveled_box(0.011, 0.006, 0.012, bevel=0.001, segs=1), t=(0.116, 0.047, 0.042)),
    ]
    tt_dark = [
        transform_geom(gen_beveled_box(0.268, 0.008, 0.208, bevel=0.001, segs=1), t=(0, 0.010, 0)),
        transform_geom(gen_beveled_box(0.264, 0.0025, 0.204, bevel=0.0005, segs=1), t=(0, 0.0425, 0)),
        transform_geom(gen_cyl(0.024, 0.026, 0.011, 20), t=(0.100, 0.047, -0.068)),
        transform_geom(gen_beveled_box(0.014, 0.003, 0.064, bevel=0.0006, segs=1), t=(0.116, 0.0435, 0.044)),
    ]
    vinyl_node = b.add_node("DESK_VINYL_DISC", children=[
        add_part_node(b, "VINYL_RECORD", transform_geom(gen_cyl(0.095, 0.095, 0.0028, 44, bevel=0.0004, planar_top_uv=True), t=(0, 0.0014, 0)), mats["vinyl"]),
        add_part_node(b, "VINYL_LABEL", transform_geom(gen_cyl(0.034, 0.034, 0.0034, 28, bevel=0.0, planar_top_uv=True), t=(0, 0.0018, 0)), mats["vinyl_label"]),
        add_part_node(b, "VINYL_SPINDLE", transform_geom(gen_cyl(0.003, 0.0026, 0.014, 10, bevel=0.0), t=(0, 0.007, 0)), mats["brass"]),
    ], translation=(-0.026, 0.051, 0.0))

    arm_pts = [(0, 0, -0.026), (0, 0, 0), (0.002, 0, 0.045), (-0.004, 0, 0.082), (-0.016, -0.002, 0.112), (-0.028, -0.004, 0.130)]
    tonearm_node = b.add_node("DESK_TONEARM", children=[
        add_part_node(b, "TONEARM_TUBE", gen_tapered_tube(arm_pts, 0.0025, 10), mats["aluminum"]),
        add_part_node(b, "TONEARM_WEIGHT", merge_parts([
            transform_geom(gen_cyl(0.0095, 0.0095, 0.018, 14), t=(0, 0, -0.024), r=(math.pi / 2, 0, 0)),
            transform_geom(gen_beveled_box(0.005, 0.006, 0.008, bevel=0.0005, segs=1), t=(-0.033, -0.009, 0.139), r=(0, -0.32, 0)),
        ]), mats["brass"]),
        add_part_node(b, "TONEARM_SHELL", transform_geom(gen_beveled_box(0.013, 0.007, 0.024, bevel=0.001, segs=1), t=(-0.032, -0.004, 0.136), r=(0, -0.32, 0)), mats["charcoal"]),
    ], translation=(0.100, 0.060, -0.068))

    root_nodes.append(b.add_node("DESK_TURNTABLE_LOFI", children=[
        add_part_node(b, "TT_PLINTH", transform_geom(gen_beveled_box(0.284, 0.034, 0.224, bevel=0.0038, segs=2), t=(0, 0.025, 0)), mats["walnut"]),
        add_part_node(b, "TT_BRASS", merge_parts(tt_brass), mats["brass"]),
        add_part_node(b, "TT_ALUM", merge_parts(tt_alum), mats["aluminum"]),
        add_part_node(b, "TT_DARK", merge_parts(tt_dark), mats["charcoal"]),
        add_part_node(b, "TT_LED", transform_geom(gen_cyl(0.0032, 0.0032, 0.004, 10, bevel=0.001), t=(0.072, 0.044, 0.084)), mats["led_green"]),
        vinyl_node,
        tonearm_node,
    ], translation=(-0.50, 0.0, -0.12), rotation_euler_xyz=(0.0, 0.12, 0.0)))

    # --- 3. DESK_MATCHA_CHAWAN (-0.42, 0, +0.10) ---
    coaster_prof = [(0, 0), (0.072, 0), (0.070, 0.008), (0.061, 0.009), (0.059, 0.006), (0, 0.006)]
    bowl_prof = [(0, 0.009), (0.026, 0.009), (0.028, 0.006), (0.034, 0.006), (0.035, 0.014),
                 (0.048, 0.022), (0.057, 0.036), (0.060, 0.054), (0.061, 0.068), (0.060, 0.074),
                 (0.056, 0.075), (0.053, 0.071), (0.050, 0.052), (0.042, 0.028), (0.024, 0.016), (0, 0.014)]
    foam_prof = [(0, 0.064), (0.025, 0.0648), (0.046, 0.0638), (0.0525, 0.0652)]
    handle_prof = [(0, -0.028), (0.010, -0.028), (0.0105, -0.010), (0.0085, -0.004), (0.0095, 0.004), (0, 0.004)]
    whisk_parts = [gen_lathe(handle_prof, 14)]
    for i in range(16):
        a = (i / 16) * math.tau
        ca, sa = math.cos(a), math.sin(a)
        whisk_parts.append(gen_tapered_tube([
            (ca * 0.0085, 0.002, sa * 0.0085), (ca * 0.014, 0.018, sa * 0.014),
            (ca * 0.0185, 0.036, sa * 0.0185), (ca * 0.0155, 0.050, sa * 0.0155),
            (ca * 0.0115, 0.056, sa * 0.0115),
        ], 0.00085, 5))
    whisk_geom = transform_geom(merge_parts(whisk_parts), t=(0.074, 0.034, 0.022), r=(0.28, -0.36, -0.44))
    steam_anchor = b.add_node("ANCHOR_MATCHA_STEAM", translation=(0.0, 0.080, 0.0))
    root_nodes.append(b.add_node("DESK_MATCHA_CHAWAN", children=[
        add_part_node(b, "MATCHA_COASTER", gen_lathe(coaster_prof, 28, planar_top_uv=True), mats["cedar"]),
        add_part_node(b, "MATCHA_BOWL", gen_lathe(bowl_prof, 36), mats["ceramic"]),
        add_part_node(b, "MATCHA_CREMA", gen_lathe(foam_prof, 28, planar_top_uv=True), mats["matcha_foam"]),
        add_part_node(b, "MATCHA_CHASEN", whisk_geom, mats["bamboo"]),
        steam_anchor,
    ], translation=(-0.42, 0.0, 0.10)))

    # --- 4. DESK_MONITOR_ARISU (-0.08, 0, -0.14) + 72-Keycap 75% Mechanical Keyboard + Mouse ---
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

    # 72 Individual Sculpted Cylindrical-Dish PBT Keycaps (merged into 1 draw call w/ 1024x512 legend atlas!)
    keycap_parts = [
        transform_geom(gen_keycap(kw, 0.0092, kd, kx, kz, board_w, board_d), t=(kx, 0.0095, kz))
        for kx, kz, kw, kd, _, _ in key_layout
    ]
    keys_node = b.add_node("DESK_KEYBOARD_KEYS", children=[
        add_part_node(b, "KBD_KEYS_ALL_72", merge_parts(keycap_parts), mats["kbd_pbt"]),
    ])
    # Knurled Brass Rotary Knob at top-right corner of 75% board
    knob_prof = [(0, 0), (0.0086, 0), (0.0092, 0.002), (0.0092, 0.0115), (0.0082, 0.013), (0, 0.013)]
    kbd_node = b.add_node("DESK_KEYBOARD_RIG", children=[
        add_part_node(b, "KBD_CASE", gen_beveled_box(0.334, 0.018, 0.126, bevel=0.0032, segs=2), mats["walnut"]),
        add_part_node(b, "KBD_PLATE", transform_geom(gen_beveled_box(0.318, 0.003, 0.110, bevel=0.0008, segs=1), t=(0, 0.0085, 0)), mats["anodized"]),
        add_part_node(b, "KBD_BRASS_ACC", merge_parts([
            transform_geom(gen_beveled_box(0.322, 0.008, 0.006, bevel=0.001, segs=1), t=(0, -0.002, -0.062)),
            transform_geom(gen_lathe(knob_prof, 24), t=(0.145, 0.0095, -0.040)),
        ]), mats["brass"]),
        keys_node,
    ], translation=(-0.020, 0.013, 0.175), rotation_euler_xyz=(math.radians(6.0), 0.0, 0.0))

    coil_parts = [transform_geom(gen_cyl(0.0066, 0.0066, 0.0052, 10, bevel=0.001), t=(-0.135 + i * 0.0072, 0.008, 0.098), r=(0, 0, math.pi / 2)) for i in range(11)]
    coil_parts.append(gen_tapered_tube([(-0.031, 0.008, 0.098), (-0.018, 0.005, 0.088), (-0.014, 0.004, -0.02)], 0.0024, 8))
    mouse_body = transform_geom(gen_beveled_box(0.056, 0.026, 0.096, bevel=0.012, segs=3), t=(0.212, 0.014, 0.175), r=(0, -0.08, 0))
    mouse_brass = merge_parts([
        transform_geom(gen_cyl(0.0056, 0.0056, 0.026, 12), t=(-0.044, 0.008, 0.098), r=(0, 0, math.pi / 2)),
        transform_geom(gen_cyl(0.0058, 0.0058, 0.0055, 14), t=(0.212, 0.028, 0.156), r=(0, -0.08, math.pi / 2)),
    ])

    root_nodes.append(b.add_node("DESK_MONITOR_ARISU", children=[
        add_part_node(b, "MON_ANODIZED", merge_parts(mon_anod + [mouse_body]), mats["anodized"]),
        add_part_node(b, "MON_TITANIUM", merge_parts(mon_ti), mats["titanium"]),
        add_part_node(b, "MON_CABLE", merge_parts(coil_parts), mats["charcoal"]),
        add_part_node(b, "MON_BRASS", mouse_brass, mats["brass"]),
        add_part_node(b, "MON_BIAS", transform_geom(gen_beveled_box(0.38, 0.010, 0.008, bevel=0.001, segs=1), t=(0, 0.258, -0.012)), mats["bias_warm"]),
        add_part_node(b, "MON_LED", transform_geom(gen_beveled_box(0.010, 0.0028, 0.003, bevel=0.0005, segs=1), t=(0.240, 0.092, 0.0085)), mats["led_green"]),
        add_part_node(b, "SCREEN_ARISU", gen_screen_quad(0.534, 0.312, facing="+Z"), mats["screen_arisu"], t=(0.0, 0.260, 0.0068)),
        kbd_node,
    ], translation=(-0.08, 0.0, -0.14)))

    # --- 5. DESK_PHONE_CELENGAN (+0.30, 0, +0.02, rotY -0.22) ---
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

    root_nodes.append(b.add_node("DESK_PHONE_CELENGAN", children=[
        add_part_node(b, "PHONE_STAND", merge_parts(phone_brass), mats["brass"]),
        unit_node,
    ], translation=(0.30, 0.0, 0.02), rotation_euler_xyz=(0.0, -0.22, 0.0)))

    # --- 6. DESK_NOTEBOOK_CV (+0.48, 0, +0.10, rotY -0.14) — Linen Hardcover + Arched Cotton Pages + Brass Pen ---
    nb_cover = merge_parts([
        transform_geom(gen_beveled_box(0.240, 0.0055, 0.186, bevel=0.0018, segs=2), t=(0, 0.0028, 0)),
        # Rounded stitched spine cylinder running along center Z
        transform_geom(gen_cyl(0.0052, 0.0052, 0.188, 12, bevel=0.0008), t=(0, 0.0035, 0), r=(math.pi / 2, 0, 0)),
    ])
    nb_edges = merge_parts([
        transform_geom(gen_beveled_box(0.109, 0.0085, 0.174, bevel=0.0006, segs=1), t=(-0.057, 0.0088, 0)),
        transform_geom(gen_beveled_box(0.109, 0.0085, 0.174, bevel=0.0006, segs=1), t=( 0.057, 0.0088, 0)),
    ])
    nb_pages = transform_geom(gen_arched_notebook_pages(0.224, 0.168), t=(0, 0.0132, 0))
    nb_ribbon = transform_geom(gen_beveled_box(0.0075, 0.0012, 0.206, bevel=0.0003, segs=1), t=(0.002, 0.0144, 0.018))

    # Sculpted Brass Fountain Pen resting diagonally across right page
    pen_t, pen_r = (0.044, 0.0225, 0.046), (0.0, 0.46, 0.0)
    pen_brass = merge_parts([
        transform_geom(gen_cyl(0.0036, 0.0046, 0.094, 14, bevel=0.0006), t=(0.012, 0, 0), r=(0, 0, math.pi / 2)),
        transform_geom(gen_cyl(0.0025, 0.0004, 0.016, 10, bevel=0.0), t=(-0.060, 0, 0), r=(0, 0, math.pi / 2)),
        transform_geom(gen_beveled_box(0.036, 0.0016, 0.0024, bevel=0.0004, segs=1), t=(0.034, 0.0054, 0)),
    ])
    pen_grip = merge_parts([
        transform_geom(gen_cyl(0.0030, 0.0038, 0.022, 12, bevel=0.0004), t=(-0.044, 0, 0), r=(0, 0, math.pi / 2)),
        transform_geom(gen_cyl(0.0048, 0.0048, 0.003, 14, bevel=0.0004), t=(0.006, 0, 0), r=(0, 0, math.pi / 2)),
    ])
    pen_brass = transform_geom(pen_brass, t=pen_t, r=pen_r)
    pen_grip = transform_geom(pen_grip, t=pen_t, r=pen_r)

    root_nodes.append(b.add_node("DESK_NOTEBOOK_CV", children=[
        add_part_node(b, "NB_LINEN_COVER", nb_cover, mats["notebook_linen"]),
        add_part_node(b, "NB_PAGE_EDGES", nb_edges, mats["notebook_edges"]),
        add_part_node(b, "NB_ARCHED_PAGES", nb_pages, mats["notebook_pages"]),
        add_part_node(b, "NB_RIBBON", nb_ribbon, mats["ribbon"]),
        add_part_node(b, "NB_PEN_BRASS", pen_brass, mats["brass"]),
        add_part_node(b, "NB_PEN_GRIP", pen_grip, mats["anodized"]),
    ], translation=(0.48, 0.0, 0.10), rotation_euler_xyz=(0.0, -0.14, 0.0)))

    out_path = OUT_MODELS / "desk-hero-props-v6.glb"
    b.write(out_path, root_nodes)
    print(f"[GLB] Wrote {out_path.name} ({out_path.stat().st_size / 1024:.1f} KB)")


def main() -> None:
    build_studio_shell_glb()
    build_hero_props_v6_glb()
    print("[Done] Desk v7.0 studio-craft-shell.glb and desk-hero-props-v6.glb built!")


if __name__ == "__main__":
    main()

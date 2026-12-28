# Phase 2 Specification — Interactive 3D Cozy Japanese Lo-Fi Engineer Desk (Blender `.glb` Asset Contract)

> **Status:** **Phase 2 is now live at `/[locale]/desk`** using a hybrid procedural Three.js engine + automatic Blender `.glb` drop-in (`public/models/desk/manifest.json`).  
> **Default Site Entry:** **Lite Mode** (`/[locale]`, Dark Mode `Night Pine` default) remains the default instant, recruiter-friendly entry point. Visitors can switch directly into the interactive 3D showcase via the **"Explore 3D Desk"** hero CTA, **`06 3D Desk`** monograph rail link, or **`⌘K` Command Palette** (with **"Back to Lite Mode"** always visible inside `/[locale]/desk`).

---

## 1. Confirmed Product Intent
- **Outcome:** A memorable, interactive **Cozy Japanese Lo-Fi Engineer Desk** 3D showcase reflecting Abyan's real craft & hobbies (software/AI engineering, Jakarta–Saitama experience, Matcha & Rain calm, anime/game touch, Japanese Lo-Fi audio, gadgets, and **Amazfit Bip Max**) paired with the fast default Lite Monograph.
- **Mood & Dual Lighting:**
  - **Dark Mode (Default — Midnight Lo-Fi Study):** Warm brass desk lamp (`#FFB86B`), moonlight + gentle rain streaks outside the window overlooking the nocturnal Matcha hills, soft glowing screens.
  - **Light Mode (Morning Mist Study):** Diffused overcast morning daylight through the window, calm mist over the Matcha hills, desk lamp dimmed off by default.
- **Anti-Motion-Sickness Contract:** Bounded smooth orbit drag (clamped azimuth `±32°`, polar `58°..82°`), smooth click-to-focus camera easing (no whip-pans, no continuous camera wobble), full `prefers-reduced-motion` static fallback, and muted-by-default Web Audio procedural Lo-Fi + rain synthesizer.

---

## 2. World Scale, Coordinate System & Deployment Budgets

Use **Real-World Metric Units (1 Blender unit = 1 meter)** with **Apply All Transforms (`Ctrl+A -> All Transforms`)** before exporting.

- **Origin `(0, 0, 0)`:** Center of the top desk surface (`Y = 0` is the tabletop plane so every prop sits cleanly at `Y = 0`!).
- **Forward Axis:** `+Z` faces the visitor/camera; `-Z` faces the Japanese window looking out onto the Matcha hills.
- **Desk Surface Envelope:** `1.40 m` wide (`X: -0.70 .. +0.70`) × `0.70 m` deep (`Z: -0.35 .. +0.35`).
- **Cloud Run Starter Tier Asset Budget:**
  - **Total `.glb` payload (Draco-compressed):** `<= 1.8 MB` combined across all files (target `~0.8–1.2 MB` for snappy loading over mobile data).
  - **Total scene triangles:** `<= 45,000` tris (stylized low-to-mid poly with crisp bevels, NOT sculpted high-poly millions).
  - **Textures:** Embedded **WebP** (or PNG) `<= 512×512` per prop (`<= 1024×1024` for the main wood desk + wall atlas). Keep PBR strictly to `Base Color`, `Roughness`, `Metallic`, and optional baked `AO` / `Normal`.

---

## 3. Target Folder & Modular Drop-In Structure

Drop exported `.glb` files into:

```text
public/models/desk/
├── room-shell.glb        # Desk wood table, warm wall, window frame & sill
├── tech-setup.glb        # Monitor, keyboard/mouse, phone on stand, Amazfit Bip Max
├── cozy-props.glb        # Matcha chawan, brass desk lamp, turntable, notebook/CV, PeDaS plaque
└── hobby-props.glb       # Handheld game console & original Arisu desk figurine
```

*(Splitting into 3–4 modular `.glb` bundles lets you iterate on one prop group in Blender without re-exporting the entire room, and allows progressive loading in Three.js.)*

---

## 4. Object & Mesh Naming Contract (Raycasting + Live Screen Binding)

Name your top-level Blender objects **literally** as listed below so Three.js raycasting, hover outlines, and live `CanvasTexture` screen updates bind automatically with zero hardcoded mesh indices:

| Blender Object Name | Optional Dynamic Child Mesh | Target Size (approx.) | Desk Placement (`X, Z`) | Interactive Action on Click | Poly Budget |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `DESK_MONITOR_ARISU` | `SCREEN_ARISU` | `0.56m × 0.34m` | `(-0.08, -0.14)` | Opens **Arisu AI** drawer (`arisu-computer-use` & `arisu-flow`) | `<= 3,500` tris |
| `DESK_PHONE_CELENGAN` | `SCREEN_CELENGAN` | `0.075m × 0.16m` | `(+0.30, +0.02)` | Opens **CelenganKita** drawer + interactive preview | `<= 1,500` tris |
| `DESK_WATCH_AMAZFIT` | `SCREEN_AMAZFIT` | `0.042m × 0.048m` (on small cradle) | `(+0.18, +0.12)` | Live ticking local digital clock on screen + opens **Arisu Watch (Amazfit Bip Max WIP)** drawer | `<= 2,500` tris |
| `DESK_MATCHA_CHAWAN` | `ANCHOR_MATCHA_STEAM` (Empty) | `0.11m` dia × `0.08m` | `(-0.42, +0.10)` | Opens **About / Jakarta–Saitama** card; emits calm procedural steam wisps | `<= 2,000` tris |
| `DESK_TURNTABLE_LOFI` | `DESK_VINYL_DISC` (pivot at center) | `0.28m × 0.22m` | `(-0.50, -0.12)` | Toggles **Web Audio Japanese Lo-Fi & Rain Synth** (muted by default); disc spins while playing | `<= 3,500` tris |
| `DESK_HANDHELD_GAME` | `SCREEN_HANDHELD` | `0.21m × 0.095m` | `(-0.24, +0.18)` | Opens **Hobbies, Game/AR & Earlier Builds** (Changhong AR Unity + personal craft) | `<= 3,000` tris |
| `DESK_FIGURINE_ARISU` | — | `0.12m` tall | `(+0.46, -0.14)` | Original stylized Arisu mascot (zero third-party IP); triggers friendly micro-nod / greeting toast | `<= 5,000` tris |
| `DESK_PLAQUE_PEDAS` | — | `0.12m × 0.16m` | `(+0.36, -0.22)` | Opens **Honors & Open Source** (1st Place National PeDaS 2026 + repos) | `<= 1,500` tris |
| `DESK_NOTEBOOK_CV` | — | `0.21m × 0.29m` (A4 pad) | `(+0.48, +0.10)` | Opens **Experience Timeline & Printable Resume (A4)** | `<= 1,200` tris |
| `DESK_LAMP_WARM` | `LAMP_BULB_EMISSIVE` | `0.38m` tall | `(-0.58, -0.24)` | Toggles warm desk lamp glow (`PointLight` / `SpotLight`) | `<= 2,500` tris |
| `DESK_WINDOW_VALLEY` | `WINDOW_GLASS_PANE` | `1.30m × 0.85m` | `(0.00, -0.36)` | Toggles **Dark Mode (Midnight Lo-Fi Rain) ↔ Light Mode (Morning Mist)** | `<= 1,500` tris |

### Dynamic Screen UV Rules (`SCREEN_*`)
For `SCREEN_ARISU`, `SCREEN_CELENGAN`, `SCREEN_AMAZFIT`, and `SCREEN_HANDHELD`:
- Make each screen a **separate flat quad/mesh** with a clean `0..1` full-bleed UV unwrap (top-left = `(0, 1)`, bottom-right = `(1, 0)`, not rotated 90°).
- Assign a dedicated material slot (`MAT_SCREEN_*`) so Three.js can swap `material.map` with live `CanvasTexture` renders (e.g., real-time clock on the **Amazfit Bip Max** screen, live terminal animation on **Arisu AI**, and live budget bars on **CelenganKita**).

---

## 5. Blender 4.x Export Checklist (glTF 2.0 Binary `.glb`)
1. Select the objects for one bundle (e.g., `tech-setup.glb`).
2. `Ctrl+A` → **Apply All Transforms** (Scale must be `1.0, 1.0, 1.0`; keep pivot of `DESK_VINYL_DISC` at disc center so Y-axis rotation works cleanly).
3. `File → Export → glTF 2.0 (.glb/.gltf)`:
   - **Format:** `glTF Binary (.glb)`
   - **Include:** `Selected Objects` (+ `Punctual Lights` unchecked — lighting is managed dynamically in Three.js for Dark/Light sync).
   - **Transform:** `+Y Up` checked.
   - **Data → Mesh:** `Apply Modifiers` checked, `UVs` checked, `Normals` checked.
   - **Data → Material:** `Export` (Images: `WebP` if supported or `Automatic`).
   - **Data → Compression:** Enable **Draco Mesh Compression** (Compression Level `6`, Position Quantization `14`, Normal `10`, TexCoord `12`).
4. Verify locally with `threejsresources.com/glb-viewer` or `gltf-transform inspect` that each file stays well under budget before dropping into `public/models/desk/`.

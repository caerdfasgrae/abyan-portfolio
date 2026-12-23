# DESIGN.md — Matcha & Rain Monograph (`abyan-portfolio` v2.1)

**Governance:** `design-forge` v2.0 (Mode 1 · *The Floor + Reflex Gates + Finish Checks*)  
**Materiality:** Kyoto Rainy Moss Garden (*Matcha & Rain*)  
**Layout Topology:** Sticky Left-Rail Monograph (with ScrollSpy & Reading Hairline) + Inverted Deep-Pine Visual Showcase Band + Unboxed Editorial Honors, Open-Source & Career

---

## 1. Material Atmosphere & Vibe
Inspired by a quiet Kyoto moss garden during morning mist: cool rain-washed mist paper (`#F4F6F1`), soft dew stone (`#E8EFE8`), deep wet pine (`#132322`), fresh ceremonial matcha (`#27543A` / `#8AD1A2`), and one sparing accent of *Tsubaki* camellia rose (`#9E3348` / `#F2A3B3`). Calm, poetic, human-crafted, and completely removed from generic dark-neon tech templates.

---

## 2. Empirically Verified Color Roles (`contrast-check.py` PASS)

| Semantic Token | Light (*Morning Mist*) | Dark (*Night Pine*) | Verified Contrast |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#F4F6F1` | `#0E1A19` | Base surface |
| `--bg-rail` | `#E8EFE8` | `#132322` | Left monograph rail / subtle surface |
| `--bg-stage` | `#132322` | `#162928` | Inverted deep-pine showcase band |
| `--border-hairline` | `#D4DFD7` | `#233B39` | Structural 1px rules |
| `--text-primary` | `#132322` | `#F4F6F1` | **14.95:1** (AAA) |
| `--text-secondary` | `#445753` | `#B7C9C3` | **7.06:1** / **9.41:1** (AAA) |
| `--accent-matcha` | `#27543A` | `#8AD1A2` | **7.99:1** / **9.08:1** (AAA) |
| `--accent-on-matcha` | `#FFFFFF` | `#132322` | **8.69:1** / **9.08:1** (AAA) |
| `--accent-camellia` | `#9E3348` | `#F2A3B3` | **6.39:1** / **8.26:1** (AA+/AAA) |

---

## 3. Typography Voice (Trilingual EN / JA / ID)
- **Display Serif (`--font-display`):** `Fraunces` (EN/ID) paired seamlessly with `Shippori Mincho` (loaded exclusively on `/ja`) for warm editorial authority.
- **Body Sans (`--font-sans`):** `Plus Jakarta Sans` + `Noto Sans JP` (loaded exclusively on `/ja`, `line-height: 1.7` EN/ID, `1.85` JA).
- **Mono Metadata (`--font-mono`):** `JetBrains Mono` (`tabular-nums`) used strictly for years, language switchers, repository slugs, and technical stack metadata.

---

## 4. Layout Topology & Border Discipline (Anti-Boxiness Contract)
1. **Desktop Sticky Left Rail (`lg:w-[276px]`, `lg:sticky lg:top-0 lg:h-dvh`)**: Holds the `AZ` seal, Abyan's name, ScrollSpy-aware section anchors, 2px GPU-composited reading progress hairline, `EN · 日本語 · ID` switcher (`min-h-[44px]`), and Light/Dark toggle — **zero boxy card wrappers**.
2. **Open Editorial Hero + Live Three.js / GLSL 3D Stage**: Large Fraunces headline paired with a lazy-loaded Three.js WebGL stage combining **Procedural GLSL Kyoto Mist Condensation Reveal**, **Interactive Dew Particle Field** (*cursor scatter → damped spring return*), and **3D Sculpted Drifting Matcha Tea Leaves** driven by cursor breeze and active `scrollVel`.
3. **Full-Bleed Inverted Deep-Pine Showcase Band (`#132322`)**: Showcases ONLY the **2 real ecosystems** (`CelenganKita` & `Arisu AI`, with honest *"Smartwatch: Still in Development"* framing and zero broken private repo links) inside interactive **Dew-Glass Depth Stages** (`<= 4°` tilt + specular cursor sheen) separated by a single hairline rule.
4. **Borderless Honors, Open Source & Experience Sections**: **1st Place National PeDaS 2026** (linked directly to `PEDAS-2026` on GitHub), an unboxed **Public Open-Source & Research** strip (`arisu-computer-use`, `arisu-flow`, `PEDAS-2026`, `gdrive-onedrive-switch`), and clean chronological experience rows (PT Softem Mitra Indonesia, PT Changhong Meiling Electric Indonesia, Ninomiya Manufacturing Saitama Japan, Shollu Phillein, UNSADA).

---

## 5. Three.js, GLSL & GSAP Hard Guardrails
- Dynamic client-only import (`next/dynamic`, `ssr: false`) with static Uji tea valley fallback for `prefers-reduced-motion: reduce`, missing WebGL, or `webglcontextlost`.
- `devicePixelRatio` capped at `Math.min(window.devicePixelRatio, 1.5)`.
- Pauses `requestAnimationFrame` automatically when scrolled off-screen (`IntersectionObserver`) or tab hidden (`document.hidden`).
- Disposes every `BufferGeometry`, `ShaderMaterial`, `Material`, `Texture`, and `WebGLRenderer` explicitly on unmount.
- GSAP + ScrollTrigger wrapped strictly inside `gsap.context()` with `ctx.revert()` cleanup; completely bypassed under `prefers-reduced-motion: reduce`; GPU-only `transform`/`opacity` and never `scale(0)`.
- Zero `h-screen` (use `h-dvh` / `min-h-dvh`), zero `transition-all`, interaction feedback `<= 200ms`, `min-h-[44px]` touch targets.

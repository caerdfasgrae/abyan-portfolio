# DESIGN.md — Matcha & Rain Monograph (`abyan-portfolio` v2.0)

**Governance:** `design-forge` v2.0 (Mode 1 · *The Floor + Reflex Gates + Finish Checks*)  
**Materiality:** Kyoto Rainy Moss Garden (*Matcha & Rain*)  
**Layout Topology:** Left-Rail Architectural Monograph + Inverted Deep-Pine Visual Showcase Band + Unboxed Editorial Career & Honors

---

## 1. Material Atmosphere & Vibe
Inspired by a quiet Kyoto moss garden during afternoon rain: cool rain-washed mist paper (`#F4F6F1`), soft dew stone (`#E8EFE8`), deep wet pine (`#132322`), fresh ceremonial matcha (`#27543A` / `#8AD1A2`), and one sparing accent of *Tsubaki* camellia rose (`#9E3348` / `#F2A3B3`). Calm, poetic, human-crafted, and completely removed from generic dark-neon tech templates.

---

## 2. Empirically Verified Color Roles (`contrast-check.py` PASS)

| Semantic Token | Light (*Morning Mist*) | Dark (*Night Pine*) | Verified Contrast |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#F4F6F1` | `#0E1A19` | Base surface |
| `--bg-rail` | `#E8EFE8` | `#132322` | Left monograph rail / subtle surface |
| `--bg-stage` | `#132322` | `#172B2A` | Inverted deep-pine showcase & Three.js sky |
| `--border-hairline` | `#D4DFD7` | `#233B39` | Structural 1px rules |
| `--text-primary` | `#132322` | `#F4F6F1` | **14.95:1** (AAA) |
| `--text-secondary` | `#445753` | `#B7C9C3` | **7.06:1** / **9.41:1** (AAA) |
| `--accent-matcha` | `#27543A` | `#8AD1A2` | **7.99:1** / **9.08:1** (AAA) |
| `--accent-on-matcha` | `#FFFFFF` | `#132322` | **8.69:1** / **9.08:1** (AAA) |
| `--accent-camellia` | `#9E3348` | `#F2A3B3` | **6.39:1** / **8.26:1** (AA+/AAA) |

---

## 3. Typography Voice (Trilingual EN / JA / ID)
- **Display Serif (`--font-display`):** `Instrument Serif` (EN/ID) paired seamlessly with `Shippori Mincho` (JA) for calm editorial authority.
- **Body Sans (`--font-sans`):** `Plus Jakarta Sans` + `Noto Sans JP` (`line-height: 1.7` EN/ID, `1.85` JA).
- **Mono Metadata (`--font-mono`):** `JetBrains Mono` (`tabular-nums`) used strictly for years, language switchers, and technical stack metadata.

---

## 4. Layout Topology & Border Discipline (Anti-Boxiness Contract)
1. **Desktop Sticky Left Rail (`lg:col-span-3`, `lg:sticky lg:top-0 lg:h-dvh`)**: Holds the `AZ` seal, Abyan's name, clean section anchor list, `EN · 日本語 · ID` switcher, and Light/Dark toggle — **zero boxy card wrappers**.
2. **Open Editorial Hero + Live Three.js 3D Stage**: Large serif headline with zero tracked-uppercase eyebrow and zero lazy colored-word gimmicks, paired directly with the lazy-loaded Three.js WebGL **Rain-on-Pond Ripples & Organic Silk Wave** scene.
3. **Full-Bleed Inverted Deep-Pine Showcase Band (`#132322`)**: Showcases ONLY the **2 real ecosystems** (`CelenganKita` & `Arisu AI`, with honest *"Smartwatch: In Active Development"* framing) using authentic device compositions (Mobile PWA/APK frame & Amazfit Smartwatch + Desktop frame) separated by a single hairline rule — **no repetitive boxed grid cards**.
4. **Borderless Honors & Experience Sections**: **1st Place National PeDaS 2026** presented with a single left accent rule (never a fake product card), followed by clean unboxed chronological experience rows (PT Softem Mitra Indonesia, Ninomiya Manufacturing Saitama Japan, Shollu Phillein, UNSADA).

---

## 5. Three.js & Motion Hard Guardrails
- Dynamic client-only import (`next/dynamic`, `ssr: false`) with static architectural fallback for `prefers-reduced-motion: reduce` or missing WebGL.
- `devicePixelRatio` capped at `Math.min(window.devicePixelRatio, 2)`.
- Pauses `requestAnimationFrame` automatically when scrolled off-screen (`IntersectionObserver`) or tab hidden (`document.hidden`).
- Disposes every `BufferGeometry`, `Material`, and `WebGLRenderer` explicitly on unmount.
- Zero `h-screen` (use `h-dvh` / `min-h-dvh`), zero `transition-all`, interaction feedback `<= 160ms`.

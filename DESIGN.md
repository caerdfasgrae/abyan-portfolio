# DESIGN.md — Matcha & Rain Editorial Monograph (`abyan-portfolio` v3.0)

**Governance:** `design-forge` v3.0 (Mode 1 · *The Floor + Reflex Gates + Finish Checks*)  
**Materiality:** Kyoto Rainy Moss Garden (*Matcha & Rain*)  
**Layout Topology:** Museum-Catalogue Left-Rail Monograph (with `01`–`06` Index, Vertical Active Bar, ScrollSpy & Reading Hairline) + Inverted Deep-Pine Visual Showcase Band + Unboxed Editorial Honors, Open-Source & Career + Closing Colophon + Live Phase 2 Interactive 3D Desk (`/[locale]/desk`)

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

## 3. Typography Voice & v3.0 Editorial Utilities (Trilingual EN / JA / ID)
- **Display Serif (`--font-display`):** `Fraunces` (EN/ID) paired seamlessly with `Shippori Mincho` (loaded exclusively on `/ja`) for warm editorial authority.
- **Body Sans (`--font-sans`):** `Plus Jakarta Sans` + `Noto Sans JP` (loaded exclusively on `/ja`, `line-height: 1.7` EN/ID, `1.85` JA).
- **Mono Metadata (`--font-mono`):** `JetBrains Mono` (`tabular-nums`) used strictly for section indices (`01`–`06`), years, language switchers, repository slugs, coordinates, and technical stack metadata.
- **v3.0 CSS Utilities (`src/app/globals.css`):**
  - `.editorial-kicker` — uppercase monospace section label preceded by a 20px matcha hairline rule.
  - `.editorial-chip` / `.editorial-chip-stage` — monochromatic, token-backed pill metadata tags for light/dark canvas and inverted deep-pine stages.
  - `.editorial-rule` / `.editorial-rule-subtle` — structural 1px hairline and fading dividers.
  - `.editorial-link-underline` — GPU-safe `scaleX` underline reveal on hover.

---

## 4. Layout Topology & Border Discipline (Anti-Boxiness Contract)
1. **Desktop Sticky Left Monograph Rail (`lg:w-[276px]`, `lg:sticky lg:top-0 lg:h-dvh`)**: Holds the `AZ` seal, Abyan's name, museum-catalogue `01`–`06` `font-mono font-tabular` navigation index (including `06 3D Desk` at `/[locale]/desk`) with a crisp vertical active indicator accent bar, 2px GPU-composited reading progress hairline, calm steady availability status dot + `JKT · WIB (UTC+7) — TYO · JST (UTC+9)` colophon (zero pulsing slop), `EN · 日本語 · ID` switcher (`min-h-[44px]`), Light/Dark toggle, and `⌘K` search trigger.
2. **Mobile Header & Drawer (`< lg`, zero overflow at `375px`)**: Single-row sticky header with `min-h-[44px]` controls, `01`–`06` drawer index with active vertical bar, localized `⌘K` search trigger inside the drawer, and coordinate colophon.
3. **Localized Command Palette (`⌘K` / `Ctrl+K`)**: Fully localized for `en` / `id` / `ja` (group headings, search placeholder, action labels, toasts, empty state, and keyboard hints), elevated Night Pine / Morning Mist frame, grouped sections (including `3D Desk` navigation), active-row hairline border + return arrow cue, and `↑↓` / `↵` / `Esc` keycap footer.
4. **Open Editorial Hero + Live Three.js / GLSL 3D Stage**: Large Fraunces headline with primary, Resume, and trilingual **Explore 3D Desk** (`/[locale]/desk`) CTAs paired with a lazy-loaded Three.js WebGL stage combining **Procedural GLSL Kyoto Mist Condensation Reveal**, **Interactive Dew Particle Field**, and **3D Sculpted Drifting Matcha Tea Leaves**.
5. **Full-Bleed Inverted Deep-Pine Showcase Band (`#132322`)**: Showcases ONLY the **2 real ecosystems** (`CelenganKita` & `Arisu AI`, with honest *"Smartwatch: Still in Development"* framing and zero broken private repo links) inside interactive **Dew-Glass Depth Stages** separated by a single hairline rule.
6. **Borderless Honors, Open Source & Experience Sections**: **1st Place National PeDaS 2026** (linked directly to `PEDAS-2026` on GitHub), an unboxed **Public Open-Source & Research** strip (`arisu-computer-use`, `arisu-flow`, `PEDAS-2026`, `gdrive-onedrive-switch`), and clean chronological experience rows.
7. **Editorial Closing Colophon (`editorial-footer.tsx`)**: Crisp top hairline divider, localized colophon kicker, contact & A4 resume actions, subtle edition stamp, and a localized `Back to top` button (`min-h-[44px]`, honoring `prefers-reduced-motion: reduce`).
8. **Phase 2 Interactive 3D Desk (`/[locale]/desk`)**: Live cozy Japanese Lo-Fi Engineer Desk powered by a hybrid procedural Three.js engine with automatic Blender `.glb` drop-in (`public/models/desk/manifest.json`), while Lite Mode (`/[locale]`) remains the default instant entry point.

---

## 5. Three.js, GLSL & GSAP Hard Guardrails
- Dynamic client-only import (`next/dynamic`, `ssr: false`) with static Uji tea valley fallback for `prefers-reduced-motion: reduce`, missing WebGL, or `webglcontextlost`.
- `devicePixelRatio` capped at `Math.min(window.devicePixelRatio, 1.5)`.
- Pauses `requestAnimationFrame` automatically when scrolled off-screen (`IntersectionObserver`) or tab hidden (`document.hidden`).
- Disposes every `BufferGeometry`, `ShaderMaterial`, `Material`, `Texture`, and `WebGLRenderer` explicitly on unmount.
- GSAP + ScrollTrigger wrapped strictly inside `gsap.context()` with `ctx.revert()` cleanup; completely bypassed under `prefers-reduced-motion: reduce`; GPU-only `transform`/`opacity` and never `scale(0)`.
- Zero `h-screen` (use `h-dvh` / `min-h-dvh`), zero `transition-all`, interaction feedback `<= 200ms`, `min-h-[44px]` touch targets.

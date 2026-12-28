# DESIGN.md — Matcha & Rain Editorial Monograph (`abyan-portfolio` v4.0)

**Governance:** `design-forge` v3.0+ (Mode 1 · *The Floor + Reflex Gates + Finish Checks*)  
**Materiality:** Kyoto Rainy Moss Garden (*Matcha & Rain*) + Cinema 3D Cozy Kyoto Studio Desk  
**Layout Topology:** Museum-Catalogue Left-Rail Monograph (`01`–`06` Index, Vertical Active Bar, ScrollSpy & Reading Hairline) + Inverted Deep-Pine Visual Showcase Band + Unboxed Editorial Honors, Open-Source & Career + Closing Colophon + Full-Bleed Phase 2 v4.0 Cinema 3D Studio Desk (`/[locale]/desk`)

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

## 3. Typography Voice & Editorial Utilities (Trilingual EN / JA / ID)
- **Display Serif (`--font-display`):** `Fraunces` (EN/ID) paired seamlessly with `Shippori Mincho` (loaded exclusively on `/ja`) for warm editorial authority.
- **Body Sans (`--font-sans`):** `Plus Jakarta Sans` + `Noto Sans JP` (loaded exclusively on `/ja`, `line-height: 1.7` EN/ID, `1.85` JA).
- **Mono Metadata (`--font-mono`):** `JetBrains Mono` (`tabular-nums`) used strictly for section indices (`01`–`06`), years, language switchers, repository slugs, coordinates, tour progress (`01 / 07`), and technical stack metadata.
- **CSS Utilities (`src/app/globals.css`):** `.editorial-kicker`, `.editorial-chip` / `.editorial-chip-stage`, `.editorial-rule` / `.editorial-rule-subtle`, and GPU-safe `.editorial-link-underline`.

---

## 4. Layout Topology & Border Discipline (Anti-Boxiness Contract)
1. **Desktop Sticky Left Monograph Rail (`lg:w-[276px]`, `lg:sticky lg:top-0 lg:h-dvh`)**: Holds the `AZ` seal, Abyan's name, `01`–`06` `font-mono font-tabular` index (including `06 3D Desk` at `/[locale]/desk`), vertical active indicator bar, 2px GPU-composited reading hairline, calm steady availability dot + `JKT · WIB (UTC+7) — TYO · JST (UTC+9)` colophon (zero pulsing slop), `EN · 日本語 · ID` switcher (`min-h-[44px]`), Light/Dark toggle, and `⌘K` trigger.
2. **Mobile Header & Drawer (`< lg`, zero overflow at `375px`)**: Single-row sticky header with `min-h-[44px]` controls, `01`–`06` drawer index, localized `⌘K` trigger, and coordinate colophon.
3. **Localized Command Palette (`⌘K` / `Ctrl+K`)**: Fully localized for `en` / `id` / `ja` with grouped sections (including `3D Desk` navigation) and `↑↓` / `↵` / `Esc` keycap footer.
4. **Open Editorial Hero + Live Three.js / GLSL 3D Stage**: Large Fraunces headline with primary, Resume, and trilingual **Explore 3D Desk** (`/[locale]/desk`) CTAs paired with a lazy-loaded Three.js WebGL stage combining **Procedural GLSL Kyoto Mist Condensation Reveal**, **Interactive Dew Particle Field**, and **3D Sculpted Drifting Matcha Tea Leaves**.
5. **Full-Bleed Inverted Deep-Pine Showcase Band (`#132322`)**: Showcases ONLY the **2 real ecosystems** (`CelenganKita` & `Arisu AI`, with honest *"Smartwatch: Still in Development"* framing and zero broken private repo links) inside interactive **Dew-Glass Depth Stages**.
6. **Borderless Honors, Open Source & Experience Sections**: **1st Place National PeDaS 2026** (`PEDAS-2026`), unboxed **Public Open-Source & Research** strip (`arisu-computer-use`, `arisu-flow`, `PEDAS-2026`, `gdrive-onedrive-switch`), and clean chronological experience rows.
7. **Editorial Closing Colophon (`editorial-footer.tsx`)**: Crisp hairline divider, localized colophon kicker, contact & A4 resume actions, subtle edition stamp, and localized `Back to top` button (`min-h-[44px]`).

---

## 5. Phase 2 v4.0 Cinema 3D Cozy Kyoto Studio Desk (`/[locale]/desk`)
Lite Mode (`/[locale]`) remains the default instant entry point; `/[locale]/desk` launches a **100% full-bleed edge-to-edge studio viewport** (`h-[calc(100dvh-65px)] lg:h-dvh`) with automatic Blender `.glb` drop-in (`public/models/desk/manifest.json`):
- **Enclosed Kyoto Room & Procedural PBR Textures**: Full enclosed plaster/cedar studio shell (`desk-room-decor.ts`, `desk-procedural-room.ts`) with recessed cedar window alcove, walnut floorboards, floating cedar shelves, *Andon* washi lantern, procedural offscreen `<canvas>` wood/plaster/felt/contact-AO/art textures (`desk-textures.ts`), and sculpted hero props (`desk-props-craft.ts`, `desk-procedural-props.ts`, `desk-screen-textures.ts`).
- **4-Layer Parallax Window & Bespoke GLSL Shaders (`desk-shaders.ts`)**: Window raindrop condensation glass, gradient moon/star/dawn sky backdrop, diagonal volumetric Komorebi/moonlight shafts, swaying outdoor bamboo + curved Matcha Valley panorama, and soft-disc drifting dust motes.
- **Cinema PBR Lighting & Reflections (`desk-scene-canvas.tsx`)**: `PCFSoftShadowMap`, `ACESFilmicToneMapping`, lightweight procedural `PMREMGenerator` studio reflections, 5-light practical rig (brass lamp spot, window key, monitor bounce, *Andon* lantern point, hemisphere + depth fog) with real-time theme/lamp lerp, opening dolly-in, damped mouse parallax, glowing tabletop hover ring, and 0-rerender 3D-projected spatial tooltip.
- **Full-Bleed Studio HUD, 4 Camera Presets & Guided Exhibition Tour**: Floating top HUD pill clusters (`← Back to Lite Mode`, weather status pill, 4 localized camera presets — `Overview` / `Workspace` / `Lo-Fi` / `Window` with `1`–`4` & `0` keyboard shortcuts — Tour trigger, Lamp, Audio, Theme, Reset), non-truncating floating hint pill + single-row horizontally scrollable Quick Prop Dock (`<= 2` `backdrop-blur` surfaces across the entire view), and `DeskPropDrawer` Guided Exhibition Tour (`Previous` / `01 / 07` / `Next` + `ArrowLeft`/`ArrowRight` & `Escape` keyboard support).
- **Weather-Reactive Procedural Lo-Fi Soundscape (`desk-lofi-audio.ts`)**: Muted by default until interaction; extended warm Rhodes jazz-lofi chords + subtle vinyl crackle + live `setMode(isDark)` crossfade between Midnight Rain patter and Morning Mist breeze with occasional Kyoto glass *furin* wind chimes.

---

## 6. Three.js, GLSL & GSAP Hard Guardrails
- Dynamic client-only import (`next/dynamic`, `ssr: false`) with static Uji tea valley fallback for `prefers-reduced-motion: reduce`, missing WebGL, or `webglcontextlost`.
- Strictly named imports from `three` (zero `import * as THREE`), `devicePixelRatio` capped, `powerPreference: "low-power"`, automatic rAF pause off-screen (`IntersectionObserver`) and on hidden tabs (`visibilitychange`), and explicit `.dispose()` of every geometry, material, texture, `PMREMGenerator`/render target, and renderer on unmount.
- GSAP + ScrollTrigger wrapped strictly inside `gsap.context()` with `ctx.revert()` cleanup; bypassed under `prefers-reduced-motion: reduce`; GPU-only `transform`/`opacity` and never `scale(0)`.
- Zero `h-screen` (use `h-dvh` / `min-h-dvh`), zero `transition-all`, zero `animate-pulse`, zero `<Sparkles>`, `min-h-[44px]` mobile touch targets, zero horizontal overflow at `375px`.

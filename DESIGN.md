# DESIGN.md — Matcha & Rain Monograph (`abyan-portfolio` v4.1)

**Governance:** `design-forge` v2.0 (Mode 1 · *The Floor + Reflex Gates + Finish Checks*)  
**Materiality:** Rainy Moss Garden (*Matcha & Rain Monograph*) + Studio-Grade 3D Interactive Desk (`Software Engineer · Full-Stack & MCP`)  
**Layout Topology:** Sticky Left-Rail Monograph (with ScrollSpy, `01`–`06` Catalogue Index & Reading Hairline; collapsed on `/[locale]/desk` for `>= 80%` *Ma*) + Inverted Deep-Pine Visual Showcase Band + Unboxed Editorial Honors, Open-Source & Career

---

## 1. Material Atmosphere & Vibe
Inspired by a quiet Japanese moss garden during morning mist and a rainy nocturnal engineering study: cool rain-washed mist paper (`#F4F6F1`), soft dew stone (`#E8EFE8`), deep wet pine (`#132322`), fresh ceremonial matcha (`#27543A` / `#7FA67E` / `#8AD1A2`), and one sparing accent of *Tsubaki* camellia rose (`#9E3348` / `#F2A3B3`). Calm, restrained (*Weniger, aber besser*), human-crafted, and completely removed from generic dark-neon tech templates.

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

### 2.1 `/[locale]/desk` 60-30-10 Studio Palette Tokens
- **Midnight Lo-Fi (Default):** Ground `#121518` · Panel `rgba(18, 21, 24, 0.72)` (`blur(12px)`) · Walnut/Charcoal `#2B241F` / `#1E2226` · Hairline `rgba(236, 233, 226, 0.12)` · Ink `#ECE9E2` / `#9CA3A8` · Matcha `#7FA67E` · Tungsten `#FFB86B` (`2800K`).
- **Morning Mist (Overcast Daylight):** Ground `#E9E7E1` · Panel `rgba(246, 244, 239, 0.78)` (`blur(12px)`) · Ash/Silver `#B89F84` / `#D6D3CB` · Hairline `rgba(26, 30, 34, 0.12)` · Ink `#1A1E22` / `#5A626A` · Matcha `#4E7A50` · Daylight `#F4F7FA` (`5600K`).

---

## 3. Typography Voice (Trilingual `EN` / `日本語` / `ID`)
- **Display Serif (`--font-display`):** `Fraunces` (EN/ID) paired seamlessly with `Shippori Mincho` (loaded exclusively on `/ja`) for warm editorial authority.
- **Body Sans (`--font-sans`):** `Plus Jakarta Sans` + `Noto Sans JP` (loaded exclusively on `/ja`, `line-height: 1.7` EN/ID, `1.85` JA).
- **Mono Metadata (`--font-mono`):** `JetBrains Mono` (`tabular-nums`) used strictly for years, live `WIB`/`JST` clocks, uniform `EN` / `日本語` / `ID` switchers, preloader progress (`0–100%`), tour counters (`01 / 05`), and technical stack metadata.

---

## 4. Layout Topology & Border Discipline (v3.0–v4.1 Editorial Monograph)
1. **Desktop Sticky Left Rail (`lg:w-[276px]`, `lg:sticky lg:top-0 lg:h-dvh`)**: Holds the `AZ` seal, Abyan Nandana Zachary's name, `01`–`06` `font-tabular` index prefixes with vertical `bg-matcha` active bar, 2px GPU-composited reading progress hairline, calm availability & `JKT · WIB (UTC+7) — TYO · JST (UTC+9)` colophon, uniform `EN · 日本語 · ID` switcher (`min-h-[44px]`), Light/Dark toggle, and `⌘K` Command Palette trigger — collapsed on `/[locale]/desk` to preserve `>= 80%` *Ma*.
2. **Mobile Sticky Header & Drawer (`< lg`)**: Single-row `min-h-[44px]` header with zero horizontal overflow at `375px`/`390px`, uniform `EN` / `日本語` / `ID` switcher, and `⌘K` quick search trigger inside the drawer.
3. **Localized Command Palette (`⌘K`) & Editorial Footer Colophon**: Full `EN` / `日本語` / `ID` localization; footer hidden on `/[locale]/desk` for zero scroll-trapping.
4. **Open Editorial Hero + Live Three.js / GLSL 3D Stage**: Large Fraunces headline with primary, Resume, and trilingual **Explore 3D Desk** (`/[locale]/desk`) CTAs paired with a lazy-loaded Three.js WebGL stage combining **Procedural GLSL Mist Condensation Reveal**, **Interactive Dew Particle Field**, and **3D Sculpted Drifting Matcha Tea Leaves**.
5. **Full-Bleed Inverted Deep-Pine Showcase Band (`#132322`)**: Showcases ONLY the **2 real ecosystems** (`CelenganKita` & `Arisu AI`, with honest *"Smartwatch: Still in Development"* framing and zero broken private repo links) inside interactive **Dew-Glass Depth Stages** separated by a single hairline rule.
6. **Borderless Honors, Open Source & Experience Sections**: **1st Place National PeDaS 2026** (linked directly to `PEDAS-2026` on GitHub), an unboxed **Public Open-Source & Research** strip (`arisu-computer-use`, `arisu-flow`, `PEDAS-2026`, `gdrive-onedrive-switch`), and clean chronological experience rows.

---

## 5. Studio-Grade 3D Interactive Desk (`/[locale]/desk`)
- **Zero-Scroll `100dvh` Spatial Studio & `>= 80%` *Ma***: Full-bleed WebGL2 canvas wrapped in a React **WebGL ErrorBoundary** and **Monograph Progressive Preloader** (`0–100%` `tabular-nums` + instant Lite Mode link).
- **Calibrated PBR Realism & Motivated Three-Point Kelvin Lighting**: `ACESFilmicToneMapping`, `PCFSoftShadowMap`, procedural `PMREMGenerator` reflections, `2800K` tungsten desk lamp key (`#FFB86B`) vs `6800K–7500K` nocturnal window rain fill (`#7A99C2`) + silhouette rim light in Midnight Lo-Fi, smoothly interpolated (`650–800ms`) into `5600K` overcast Morning Mist (`#EEF3F8`) with incandescent `~180ms` lamp warm-up/cool-down, plus Matte/Satin/Clearcoat-Ceramic/Optical-Glass roughness separation.
- **Gestalt 3-Zone Editorial HUD**: Replaces flat `01–11` pills with **Featured Engineering** (`Arisu AI`, `CelenganKita`, `Bip Max`), **Dossier & Profile** (`About`, `Honors`, `Resume`, `Hobbies`, `Say Hi`), and an isolated corner **Studio Utility Rail** (`Lamp`, `Window`, `Theme`, `Audio` muted by default, `?` shortcuts), plus auto-fading onboarding hint.
- **Rule-of-Thirds Focus, Recruiter Proof Drawer & 5-Stop Guided Tour**: Off-center left-third desktop framing so the right frosted drawer (`440px`) never obscures the inspected prop; mobile bottom sheet (`< 768px`) framing the prop in the upper half; structured **Engineering Proof Matrix** (`Challenge · Architecture / Stack · Outcome`) + one-click email copy; and a 5-stop cinematic tour (`01 / 05` Overview → Arisu AI → Bip Max → CelenganKita → Resume & Collaborate).
- **Hybrid `.glb` Drop-In & Strict Lifecycle Guardrails**: Auto-swaps optional Draco `.glb` bundles listed in `public/models/desk/manifest.json`; dynamic DPR clamping (`[1, 1.5]` desktop / `[1, 1.25]` mobile), named Three.js imports only, hidden-tab & off-screen pause, `webglcontextlost` recovery, `prefers-reduced-motion: reduce` fallback, and complete GPU disposal.

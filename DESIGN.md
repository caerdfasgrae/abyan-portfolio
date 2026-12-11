# DESIGN.md — Editorial Paper & Ink Design System (`abyan-portfolio`)

**Governance:** `design-forge` Mode 1 · Preset 2 (*Editorial / Academic Showcase*)  
**Precedence:** This `DESIGN.md` is the authoritative visual contract for `abyan-portfolio`.

---

## 1. 4-Line Design Brief
- **Audience:** Engineering Hiring Managers & Tech Leads in Japan, Global Tech, and Indonesia.
- **Aesthetic Direction:** High-contrast *Editorial Paper & Ink* — inspired by Japanese architectural monographs and technical journals; structural hairline grids, generous whitespace, asymmetric editorial hierarchy, zero generic dark-neon or bento slop.
- **Active Palette:** Warm archival paper (`#FAFAF8`) & crisp ink (`#111113`) in Light Mode; deep slate ink (`#0E0E11`) & soft chalk (`#F4F4F5`) in Dark Mode; 1 authoritative accent (*Deep Sapphire* `#1E40AF` / *Moonlit Sky* `#93C5FD`).
- **Creative Layer:** Purposeful interactive SVG System Architecture Explorer + empirical benchmark bars + crisp GPU-composited transitions (`<= 150ms ease-out`, full `prefers-reduced-motion` compliance).

---

## 2. Three-Layer Token Architecture & Verified WCAG AAA Contrast

All pairs verified empirically via `antislop-human/contrast-check.py`:

| Semantic CSS Variable | Light (*Editorial Paper*) | Dark (*Moonlit Ink*) | Empirical Contrast |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#FAFAF8` | `#0E0E11` | Canvas base |
| `--bg-surface` | `#FFFFFF` | `#16161B` | Elevated card / SVG frame |
| `--bg-subtle` | `#F3F3EF` | `#1E1E25` | Quiet structural surface |
| `--border-hairline` | `#E4E4E7` | `#27272A` | 1px editorial rules |
| `--text-primary` | `#111113` | `#F4F4F5` | **18.05:1** / **17.53:1** (AAA) |
| `--text-secondary` | `#52525B` | `#A1A1AA` | **7.40:1** / **7.52:1** (AAA) |
| `--accent-primary` | `#1E40AF` | `#93C5FD` | **8.35:1** / **10.69:1** (AAA) |
| `--accent-on-primary` | `#FFFFFF` | `#0E0E11` | **8.72:1** / **10.69:1** (AAA) |

---

## 3. Trilingual Typography Scale
- **Display (`--font-display`):** `Archivo` (500/600/700, tracking `-0.025em`) for EN/ID headlines.
- **Body (`--font-sans`):** `Plus Jakarta Sans` (400/500/600) paired seamlessly with `Noto Sans JP` (400/500/700) so Japanese typography never degrades to mismatched system fallbacks.
- **Technical / Metrics (`--font-mono`):** `JetBrains Mono` with `font-variant-numeric: tabular-nums` for commit counts, Macro-F1 scores, test ratios, and architecture node tags.

---

## 4. Motion Physics & Anti-Slop Rules
- **Frequency Rule:** Navigation & filter clicks `< 150ms ease-out`; active press tactile scale `0.98`; never animate from `scale(0)`.
- **GPU-Safe Only:** Animate only `transform`, `opacity`, `color`, `background-color`, and `border-color`. Never animate `width`, `height`, `top`, `left`, or `transition-all`.
- **Anti-Slop Bans:** No decorative `<Sparkles>`, no blurred glowing gradient blobs, no uniform equal-weight bento grids, no arbitrary percentage skill bars (`React 95%`), and no hollow buzzwords.
- **Ponytail Rule:** Keep every UI component modular and strictly under 300 lines.

---

## 5. Architecture & Design Decision Log

| # | Decision | Alternatives Considered | Rationale | Orchestrated Skill |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Next.js 15 App Router SSG + Tailwind v4 | Astro 5, Next.js + Supabase CMS | Shared stack with `CelenganKita`, zero runtime DB cost (\$0/mo), native `[locale]` SSG & `next/font/google`. | `senior-frontend`, `brainstorming` |
| 2 | URL-segmented Trilingual (`/en`, `/ja`, `/id`) | Client-only i18n toggle | Shareable recruiter links per language, proper `hreflang` SEO, clean Japanese `<html lang="ja">` typography. | `seo`, `typescript-expert` |
| 3 | Editorial Paper & Ink Light default + Dark toggle | Dark-only developer template | Differentiates sharply from generic dark-neon AI portfolios while hitting >7.4:1 AAA contrast in both modes. | `design-forge`, `antislop-human` |
| 4 | Privacy-guarded JSON Evidence Snapshot | Live GitHub API runtime fetch or manual prose | Zero rate-limit failures, strict allowlist blocking phone/NDA/local paths, verified metrics only. | `portfolio-cv-sync` |
| 5 | Print-ready `/[locale]/resume` instead of raw personal PDF | Direct upload of personal `.pdf` | Prevents exposing personal phone number publicly while giving recruiters instant A4 print/PDF export in EN/JA/ID. | `design-forge`, `prd-architect` |

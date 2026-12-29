# Abyan Nandana Zachary — Matcha & Rain Portfolio (`abyan-portfolio`)

Trilingual (`EN` / `日本語` / `ID`) software engineering portfolio pairing a fast editorial Lite Mode (`/[locale]`) with an opt-in WebGL2 Interactive 3D Developer Desk (`/[locale]/desk`).

Built with **Next.js 15 App Router**, **TypeScript strict mode**, **Tailwind CSS v4**, **Three.js** (strictly code-split to `/desk` & Hero mist), **Blender 4.2 Cycles AO/GI lightmaps**, and **GSAP ScrollTrigger**.

## Architecture & Design Intent
- **Default Lite Mode Entry (`/[locale]`):** Instant recruiter-first reading flow (`01` Intro → `02` Featured Systems & Earlier Builds → Engineering Notes ADRs → `03` Honors & Open Source with CLI quick-start snippets → `04` Experience & Education → `06` Interactive 3D Studio invitation).
- **Cozy 3D Studio Desk (`/[locale]/desk`):** Full-bleed `100dvh` WebGL2 desk featuring **8 interactive exhibits** (`Portfolio Monitor`, `CelenganKita`, `Amazfit Bip Max`, `Shibuya Portrait`, `About / Matcha`, `PeDaS 2026 Plaque`, `CV Notebook`, `Arisu Figurine`) and **5 ambience controls** (`Desk Lamp`, `Washi Lantern`, `Window Rain / Theme`, `Lo-Fi Turntable`, `Pegboard Audio Mixer`), plus a 30-second auto-guided tour (`T`) and graceful `Static Desk View` fallback.
- **Zero-Fabrication Guardrail:** All project claims, Architecture Decision Records (`ADR-01`–`ADR-03`), and open-source CLI commands are verified against real codebases — zero invented metrics, zero broken private repo links, zero personal phone numbers or local filesystem paths.
- **Accessible & Share-Ready:** Keyboard focus trapping (`useDialogFocusTrap`) across all modals/drawers, route-specific dynamic OpenGraph images (`next/og`), print-ready A4 Resume (`/[locale]/resume`), and machine-readable `/llms.txt`.
- **Cloud Run Starter Tier Hosting:** Deployed to `https://abyan-portofolio.cloud.run` on Google Cloud Run Starter Tier (zero billing, `--no-build --run-upload`, `npm prune --omit=dev`).

## Development Commands

```bash
npm ci
npm run dev
npm run typecheck
npm test
npm run build
```

## Deployment Notes

See [`HANDOFF_CLOUD_RUN.md`](./HANDOFF_CLOUD_RUN.md) and [`DESIGN.md`](./DESIGN.md) for Cloud Run Starter Tier deployment steps, asset guardrails, and visual design tokens.

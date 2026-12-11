# PRD — Abyan Interactive Engineering Portfolio (`abyan-portfolio`)

**Version:** 1.0.0  
**Owner:** Abyan Nandana Zachary  
**Status:** Active Implementation (Approved Plan)

---

## 1. Product Vision & Objectives

`abyan-portfolio` is an evidence-backed, trilingual (`EN` / `JA` / `ID`) interactive engineering showcase built for global, Japanese, and Indonesian engineering hiring managers, technical leads, and collaborators.

Unlike static résumé websites that rely on unverified claims, every quantitative figure on `abyan-portfolio` traces directly to verified Git repositories, official competition records, or audited build artifacts via `export_public_manifest.py`.

## 2. Target Personas
1. **Japanese Tech Recruiter / Engineering Manager (`ja`):** Evaluates cross-cultural readiness (6-month Saitama internship, *Hou-Ren-So* discipline, JLPT progression) and enterprise backend craft (Java 21, Spring Boot, zero-defect audits).
2. **Global Software & AI Hiring Manager (`en`):** Evaluates shipped systems architecture, end-to-end engineering ownership (Next.js/TypeScript/Supabase, Capacitor Android, ML/OCR pipelines), and automated test rigor.
3. **Indonesian Tech Lead / Competition Evaluator (`id`):** Reviews national competition achievements (*Juara 1 Nasional PeDaS 2026*), practical mobile-first products (`CelenganKita`), and open engineering tooling (`Arisu AI Kit`, `design-forge`).

## 3. Core Functional Requirements
- **FR-01 Trilingual Locale Routing:** Static routes for `/en`, `/ja`, and `/id` with instant segmented locale switcher, localized `<html lang>`, and `hreflang` metadata.
- **FR-02 Verified Evidence Sync:** Consumes `src/data/evidence.snapshot.json` exported from `portfolio-sync/export_public_manifest.py` with automated PII/NDA redaction guards.
- **FR-03 Flagship Case Study Index & Detail Pages:** Filterable index (`All`, `Full-Stack`, `AI / ML`, `Developer Tools`) linking to `/[locale]/work/[slug]` for 4 verified flagship systems (`celengankita`, `tifis-id`, `arisu-ai-kit`, `enterprise-chohyou`).
- **FR-04 Interactive System Architecture Explorer:** Keyboard-accessible interactive SVG diagrams allowing visitors to click architecture nodes and inspect real technical trade-offs, failure fallbacks, and security boundaries.
- **FR-05 Verified Benchmark Visualizer:** Renders empirical evidence tables and horizontal comparison bars (e.g., PeDaS 2026 4-model ensemble CV sweep; CelenganKita WCAG AAA & performance optimizations).
- **FR-06 Print-Ready Executive Summary (`/[locale]/resume`):** Clean A4 `@media print` resume sheet in all 3 languages with zero personal phone number exposure.
- **FR-07 Light & Dark Mode Editorial Surfaces:** Default *Editorial Paper* (Light) with accessible toggle to *Moonlit Ink* (Dark), persisted without flash of unstyled theme.

## 4. Non-Functional Requirements (NFR)
- **Accessibility:** WCAG 2.2 AAA text contrast (`>= 7.4:1` verified via `contrast-check.py`), `min-h-[44px]` mobile tap targets, visible `:focus-visible` rings, full keyboard navigation, and `prefers-reduced-motion` support.
- **Performance:** Static Site Generation (SSG) via Next.js 15 App Router, zero backend database dependency, zero layout-thrashing animations (GPU-only `transform`/`opacity`), zero horizontal overflow at `375px`.
- **Privacy & NDA:** Automated test invariants guaranteeing zero phone numbers, zero local Windows paths, zero secrets, and zero proprietary Softem client/code leakage.
- **SEO & GEO:** Complete Schema.org `Person` JSON-LD, `sitemap.xml`, `robots.txt`, Open Graph cover, and `/llms.txt`.

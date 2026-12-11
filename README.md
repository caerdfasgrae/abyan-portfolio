# Abyan Nandana Zachary — Interactive Engineering Portfolio

Evidence-backed, trilingual (`EN` / `日本語` / `ID`) software engineering & applied ML portfolio built with Next.js 15 App Router, TypeScript strict mode, Tailwind CSS v4, and `design-forge` (Preset 2: *Editorial Paper & Ink*).

## Highlights
- **Verified Evidence Pipeline:** Metrics and repository stats sync from `portfolio-sync/export_public_manifest.py` with automated PII/NDA redaction guards.
- **Trilingual Static Routes:** `/en`, `/ja`, and `/id` with localized typography (`Archivo`, `Plus Jakarta Sans`, `Noto Sans JP`, `JetBrains Mono`).
- **Interactive Engineering Explorers:** Clickable SVG system architecture diagrams and verified benchmark tables for flagship projects.
- **Print-Ready Resume:** `/[locale]/resume` formatted for clean A4 printing/PDF export without exposing personal phone numbers.
- **WCAG 2.2 AAA Verified:** Every text/accent pair passes `> 7.4:1` contrast in both Light (*Editorial Paper*) and Dark (*Moonlit Ink*) modes.

## Development Commands

```bash
npm install
npm run dev
npm test
npm run build
```

## Syncing Verified Evidence

```powershell
python C:\Users\SMI-CPU014\Documents\Abyan\AI\projects\portfolio-sync\export_public_manifest.py --out src\data\evidence.snapshot.json
```

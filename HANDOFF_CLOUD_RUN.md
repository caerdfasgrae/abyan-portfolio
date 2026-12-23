# Handoff: Google Cloud Starter Tier & Cloud Run Deployment (`abyan-portfolio`)

> **Untuk Agen Lokal:** Dokumen ini berisi ringkasan lengkap status deploy, konfigurasi Google Cloud Starter Tier, perubahan kode/optimasi, preferensi pengguna, dan konteks percakapan terakhir agar kamu bisa langsung melanjutkan tanpa mengulang dari awal.

---

## 1. Preferensi Pengguna (Wajib Diikuti)

- **Bahasa komunikasi:** Selalu gunakan **Bahasa Indonesia** yang natural, jelas, dan ringkas untuk penjelasan, ringkasan, dan pertanyaan (pertahankan istilah teknis seperti *deploy*, *region*, *billing*, *domain*, *build*, serta identifier kode/CLI apa adanya).
  - *Catatan:* Di lingkungan remote sebelumnya sudah disimpan aturan global `~/.gemini/config/GEMINI.md`. Pastikan agen lokal juga mengikuti preferensi ini.
- **Keputusan arsitektur & biaya:**
  - Pengguna **tetap ingin bertahan di Google Cloud Starter Tier (gratis, tanpa kartu kredit/billing)** untuk saat ini — **jangan** memicu upgrade billing tanpa permintaan eksplisit.
  - Domain utama yang dipilih adalah **`https://abyan-portofolio.cloud.run`** (perhatikan ejaan **`portofolio`**, bukan `portfolio`).
  - Pengguna tidak mengejar GitHub Student Developer Pack via email kampus (tidak perlu menyarankan aktivasi email kampus lagi).

---

## 2. Status Live Deployment Saat Ini

| Properti | Nilai |
| :--- | :--- |
| **Platform** | Google Cloud Run (Starter Tier — No-cost) |
| **GCP Project ID** | `focal-gearbox-cm2sj` |
| **Akun Google Cloud** | `abyannz1122@gmail.com` |
| **Canonical Region** | `us-east1` *(terkunci di Starter Tier)* |
| **Cloud Run Service** | `abyan-portfolio` (`1 / 10` slot layanan Starter Tier terpakai) |
| **Revisi Aktif** | `abyan-portfolio-00003-28d` (`Ready: True`, publik `--allow-unauthenticated`) |
| **URL Kustom (Utama)** | `https://abyan-portofolio.cloud.run` |
| **URL Default (Tetap Aktif)** | `https://abyan-portfolio-1075283964327.us-east1.run.app` |
| **Runtime Base Image** | `nodejs22` (`--no-build --run-upload`) |
| **Batas Scaling Starter Tier** | `--max=1 --no-cpu-boost`, `min-instances=0` (*scale to zero*) |

---

## 3. Perubahan yang Sudah Di-commit & Di-push (`origin/main`)

1. **`283cc4e` — `chore(deploy): configure Cloud Run Starter Tier and update site URL to abyan-portofolio.cloud.run`**
   - Menambahkan `.firebaserc` (terikat ke `focal-gearbox-cm2sj`) dan `.gcloudignore` (menjaga `node_modules/` & `.next/` tetap ikut upload, mengecualikan `.git/`, `.env*`, `.next/cache/`, `tests/`, dll.).
   - Mengubah pemuatan Google Fonts di `src/app/layout.tsx` & `src/app/globals.css` dari `next/font/google` (build-time fetch) ke runtime `<link rel="stylesheet">` agar `npm run build` berjalan lancar tanpa ketergantungan jaringan saat build.
   - Memperbarui fallback `SITE_URL` ke `https://abyan-portofolio.cloud.run` di `src/app/layout.tsx`, `src/app/sitemap.ts`, dan `src/app/robots.ts`.

2. **`82fa05c` — `perf(web): eliminate root redirect round-trip, split JP fonts, and add Cache-Control headers`**
   - **`next.config.ts`:**
     - Menambahkan `rewrites()` dengan `beforeFiles` dari `/` → `/en` untuk menghilangkan 1 *round-trip* `307 Redirect` ekstra antara Indonesia ↔ `us-east1`.
     - Menambahkan header `Cache-Control`:
       - `/brand/:path*` & `/scenes/:path*`: `public, max-age=31536000, immutable`
       - `/`, `/en`, `/id`, `/ja`, dan sub-rutenya: `public, max-age=60, stale-while-revalidate=86400`
   - **`src/app/layout.tsx` & `src/app/[locale]/layout.tsx`:**
     - Memisahkan pemuatan font Jepang (`Noto Sans JP` & `Shippori Mincho`) agar **hanya dimuat di locale `/ja`**, sehingga halaman `/en` dan `/id` hanya memuat 3 font Latin (`Fraunces`, `Plus Jakarta Sans`, `JetBrains Mono`).
   - **Verifikasi terakhir:** `npm test` lolos **5/5** (`tests/portfolio-invariants.test.mjs`) dan `npm run build` menghasilkan **19/19** halaman Static/SSG tanpa error.

---

## 4. Panduan Redeploy dari Agen Lokal

Jika ada perubahan kode di lokal dan ingin men-deploy ulang ke service Cloud Run yang sama:

```bash
# 1. Pastikan gcloud mengarah ke proyek Starter Tier yang benar
gcloud config set project focal-gearbox-cm2sj --quiet

# 2. Jalankan test dan build produksi (wajib sebelum --no-build)
npm install
npm test
npm run build

# 3. Deploy ulang ke Cloud Run (flag wajib Starter Tier: --no-build --run-upload --max=1 --no-cpu-boost)
CLOUDSDK_CORE_INTERACTIVE_UX_STYLE=OFF gcloud alpha run deploy abyan-portfolio \
  --project=focal-gearbox-cm2sj \
  --source . --no-build --base-image=nodejs22 --run-upload \
  --region=us-east1 --allow-unauthenticated \
  --labels=managed-by=antigravity --max=1 --no-cpu-boost --quiet

# 4. Verifikasi status Ready
gcloud run services describe abyan-portfolio \
  --project=focal-gearbox-cm2sj --region=us-east1 \
  --format="yaml(status.conditions)" --quiet
```

> **Catatan:** Mapping domain `abyan-portofolio.cloud.run` sudah terhubung ke service `abyan-portfolio`, jadi tidak perlu membuat ulang domain mapping saat redeploy. Jangan pernah menjalankan `gcloud services enable` atau `gcloud builds submit` pada proyek Starter Tier (akan ditolak oleh kebijakan Starter Tier).

---

## 5. Konteks Diskusi Terakhir & Referensi Starter Tier

Di akhir percakapan, pengguna menanyakan kapabilitas dan spesifikasi **Google Cloud Starter Tier** untuk pengembangan aplikasi full-stack berikutnya (termasuk kemungkinan menambah database atau men-deploy aplikasi lain seperti CelenganKita di sisa **9 slot gratis**):

- **Yang sudah tersedia gratis di Starter Tier (`focal-gearbox-cm2sj`):**
  - **Cloud Run:** Maks **10 service**, 1 region (`us-east1`), `--max=1`, `min-instances=0`, `--no-cpu-boost`, upload source ≤ **250 MiB** *(batas 250 MiB hanya untuk paket kode, bukan data database)*, gratis `<subdomain>.cloud.run`.
  - **Cloud Firestore (NoSQL):** **Gratis permanen**, 1 database gratis/proyek, **1 GiB storage**, **50.000 reads / 20.000 writes / 20.000 deletes per hari**, **10 GiB/bulan** egress. Pilihan paling aman & permanen tanpa billing.
  - **Cloud SQL / Firebase SQL Connect (PostgreSQL + RLS + PostgREST):** Bisa langsung dipakai tanpa kartu kredit (spek default **10 GB storage**, 1 vCPU, ~628 MB RAM; limit no-cost 8.200 ops/hari & 330 MiB egress/hari), **tetapi berupa trial gratis 90 hari (3 bulan)** — diarsipkan setelah 90 hari jika tidak upgrade billing.
  - **Firebase Auth:** Google Sign-In gratis hingga **50.000 MAU**.
  - **Google Maps Platform:** Demo API keys gratis (client & server).
  - **Google Workspace APIs:** 9 API end-user (Drive, Docs, Sheets, Slides, Calendar, Gmail, Forms, Tasks, Picker).
  - **Cloud Logging & Monitoring:** Bawaan untuk debugging.
- **Yang TIDAK tersedia di Starter Tier (butuh upgrade billing):**
  - Cloud Storage (GCS bucket), Secret Manager (untuk API key rahasia backend seperti `GEMINI_API_KEY`), domain pihak ketiga (`.com`/`.my.id`), scaling `>1` instance / `min-instances > 0`, custom CPU/RAM, custom `Dockerfile`/Cloud Build, atau pindah ke region lain (mis. `asia-southeast2`).
- **Catatan performa:** Fluktuasi kecepatan di `abyan-portofolio.cloud.run` (kadang sangat cepat, kadang ~250 ms, kadang 1–3 detik) adalah hal wajar karena kombinasi browser cache, jarak Jakarta ↔ `us-east1`, dan *cold start* `min-instances=0` di Starter Tier.

---

## 6. Opsi Langkah Lanjutan untuk Agen Lokal

Beberapa hal yang mungkin diminta pengguna selanjutnya:
1. Menambahkan fitur berbasis **Cloud Firestore** (mis. form kontak/guestbook atau CMS ringan) ke `abyan-portfolio` atau proyek baru.
2. Men-deploy proyek full-stack lain ke salah satu dari **9 slot Cloud Run Starter Tier** yang masih kosong di proyek `focal-gearbox-cm2sj`.
3. Memoles UI/konten/performa `abyan-portfolio` lalu redeploy menggunakan panduan di Bagian 4.

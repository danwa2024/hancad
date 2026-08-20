# HanCAD

3D CAD modeling di browser — MVP awal untuk produk yang dikembangkan jadi bisnis.

## Fitur yang sudah ada (Phase 0 — MVP)

- Viewport 3D (orbit, pan, zoom) dengan grid teknis
- Tambah primitif: box, cylinder, sphere, cone
- Transform gizmo: move / rotate / scale
- Boolean operations: union, subtract, intersect (CSG, via `three-bvh-csg`)
- Panel objek (outliner) + editor properti (posisi, rotasi, skala, warna)
- Export model ke `.stl` (siap cetak 3D atau dibuka di software lain)

## Menjalankan secara lokal

```bash
npm install
npm run dev
```

Buka http://localhost:3000

## Push ke GitHub

```bash
git init
git add .
git commit -m "Initial HanCAD MVP"
git branch -M main
git remote add origin https://github.com/USERNAME/hancad.git
git push -u origin main
```

## Deploy ke Vercel

1. Buka https://vercel.com/new
2. Import repo GitHub `hancad` kamu
3. Framework preset otomatis terdeteksi sebagai **Next.js** — tidak perlu ubah apa-apa
4. Klik **Deploy**

Setiap push ke `main` akan otomatis re-deploy.

## Roadmap ke arah "SolidWorks-lite"

Ini bertahap — jangan coba lompat langsung ke fitur lengkap:

**Phase 1 — Sketch & Feature-based modeling**
- Sketch mode 2D di atas plane (garis, arc, circle, constraint dasar seperti coincident/parallel)
- Extrude & Revolve dari sketch jadi solid (parametric, bukan cuma primitif statis)
- Feature tree (history) — supaya user bisa edit langkah sebelumnya, ciri khas parametric CAD

**Phase 2 — Precision & assembly**
- Snap ke titik/edge, dimension/measurement tool
- Assembly: gabung beberapa part jadi satu produk, dengan mate constraints (coincident, concentric, dll)
- Upgrade kernel geometri ke `opencascade.js` (WASM port OpenCASCADE) untuk B-rep solid modeling yang presisi — ini kernel yang sama seperti dipakai FreeCAD

**Phase 3 — Produk siap bisnis**
- Autosave project ke database (Supabase/Postgres) + cloud storage file besar
- Auth & multi-user (kolaborasi real-time opsional)
- Import/export format industri: STEP, IGES, DXF (untuk 2D drafting)
- Versioning project, sharing link view-only

## Struktur proyek

```
app/            Next.js App Router (layout, halaman utama)
components/     Viewport 3D, tool rail, panel properti, header, status bar
lib/            Zustand store (scene graph), geometry & CSG helper, export STL
```

## Catatan teknis

- Geometri dibangun langsung dari parameter primitif (`lib/geometry.ts`), bukan file mesh statis — ini fondasi menuju parametric modeling sungguhan di Phase 1.
- Boolean CSG saat ini beroperasi pada 2 objek (selected + objek terakhir lainnya). Nanti perlu UI multi-select untuk boolean >2 objek.
- Belum ada persistence (refresh browser = project hilang). Prioritas berikutnya kalau mau dipakai serius: save/load project (JSON scene graph ke localStorage dulu, lalu database).

# BIKEVERSE — panduan untuk agen penerus

Tugas kuliah (non-komersial): marketplace sepeda premium, frontend saja. Komunikasi dengan pemilik dalam bahasa Indonesia.
PRD ada di Notion pemilik: "BikeVerse" (https://app.notion.com/43fe3ff200618129aa44e5fb4a2ada8f).

## Menjalankan
`npm install`, lalu `npm run dev`. Cek dengan `npm run build`. Pemilik memakai Windows PowerShell:
tulis tiap perintah di blok kode terpisah.

## Stack dan struktur
React, TypeScript, Vite, Tailwind 4, React Router, React Three Fiber, Drei, GSAP ScrollTrigger.

- `src/pages/Home.tsx` — hero + exploded view saat scroll (satu section 400vh)
- `src/features/bicycle-3d/` — canvas, animasi, fallback WebGL
- `src/components/CatalogPanel.tsx` — katalog part yang diklik
- `src/data/bicycle-parts.ts` — 10 komponen dari 13 mesh `tripo_part_N`, jarak pisah
- `src/data/products.ts` — 20 produk fiktif (2 per komponen)

## Keputusan pemilik (berbeda dari PRD)
- Explore berada di halaman awal; `/explore` hanya dialihkan ke `/#explore`. PRD belum diperbarui.
- Saat terpisah, sepeda memenuhi layar tanpa daftar komponen terlihat. Pilih lewat klik/tap part.
- Part yang disorot sedikit membesar. Katalog muncul di sisi berlawanan, beranimasi, tidak menutupi part.
- Transisi dari hero ke explore harus mulus.

## Status
Selesai: fondasi, hero, exploded view, katalog per part.
Belum: marketplace (pencarian, filter), detail produk, keranjang (tahap 3); login, register,
checkout simulasi, pengujian acceptance criteria (tahap 4). Route-nya masih halaman penanda.
Ide yang ditawarkan, belum diputuskan: warna frame/fork (tekstur asli hitam).

## Batasan
- Model `public/models/bicycle.glb` dari COREVIS Library (lib.corevisos.com). Pertahankan kredit di footer.
- Jangan gabungkan mesh atau hapus metadata penanda AI saat optimasi.
- Model tanpa pedal; rem tidak punya mesh sendiri; bekas potongan mesh tidak tertutup.
- Belum diuji di perangkat sentuh asli.

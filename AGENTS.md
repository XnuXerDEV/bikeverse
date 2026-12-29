# BIKEVERSE — panduan untuk agen penerus

Tugas kuliah (non-komersial): marketplace sepeda premium, frontend saja, tanpa backend.
Komunikasi dengan pemilik dalam bahasa Indonesia.
PRD ada di Notion pemilik: "BikeVerse" (https://app.notion.com/43fe3ff200618129aa44e5fb4a2ada8f).
Repo GitHub (private): https://github.com/XnuXerDEV/bikeverse (branch `main`).

## Menjalankan
Pemilik memakai Windows PowerShell: tulis tiap perintah di blok kode terpisah.

```powershell
npm install
npm run dev
```

- `npm run build` — typecheck (`tsc --noEmit`) + build Vite.
- `npm test` — seluruh tes Vitest sekali jalan; `npm run test:watch` untuk mode pantau.
- `node scripts/render-product-images.mjs` — regenerasi 20 gambar produk (butuh Chrome + Vite dev server internal di port 5199 dan CDP 9333; jangan jalankan saat `npm run dev` memakai port itu).

## Stack dan struktur
React 19, TypeScript, Vite, Tailwind 4, React Router, React Three Fiber, Drei, GSAP ScrollTrigger.
Tes: Vitest + jsdom + Testing Library + jest-dom + user-event.

- `src/pages/Home.tsx` — hero + exploded view + transisi ke section marketplace satu baris kartu dalam satu section sticky (`900vh` untuk semua perangkat); fase scroll dihitung di `features/landing/sequence.ts`; panel katalog ditutup saat transisi mulai; kartu digeser oleh scroll vertikal di semua perangkat, dan usapan menyamping di layar sentuh diteruskan ke `window.scrollBy`; 3D jangan diubah tanpa perlu
- `src/features/landing/sequence.ts` — peta murni progress scroll → `intro`, `heroFade`, `explode`, `exit`, `enter`, `cards`, `exploring`, `entered`, `closed` (+ `exploreProgress` untuk `/#explore`) dan tes `sequence.test.ts`
- `src/features/bicycle-3d/` — `ExploreCanvas` (kamera, OrbitControls, zoom), `ExplodedScene` (animasi pisah, highlight, poros rotasi di titik tengah sepeda), `layout.ts` (penempatan sepeda di layar lewat view offset kamera + tes `layout.test.ts`), `BicycleViewer.tsx` (`TARGET`, `Fit`, fallback WebGL, loading)
- `src/components/CatalogPanel.tsx` — katalog part yang diklik; tiap produk (gambar, nama) menaut ke detail, ada tautan "Lihat spare part <komponen>" ke `/marketplace?part=<partId>`
- `src/components/layout/Layout.tsx` — header sticky di atas (nav, ikon keranjang + badge jumlah, Masuk/Daftar atau nama + Keluar), footer kredit COREVIS, scroll-to-top saat pindah halaman (kecuali URL dengan `#`); judul "Pilih Komponen." saat explore ada di `Home.tsx` di bawah header
- `src/components/RequireAuth.tsx` — guard `/checkout`; tamu dialihkan ke `/login` dengan `state.from` (jalur asal) lalu kembali setelah login/daftar
- `src/components/ui/` — `icons.tsx`, `ProductCard.tsx`, `QuantityStepper.tsx`, `AuthShell.tsx`, `Field.tsx`
- `src/data/bicycle-parts.ts` — 10 komponen dari 13 mesh `tripo_part_N`, jarak pisah
- `src/data/products.ts` — 20 produk spare part fiktif (2 per komponen), kategori, deskripsi, spesifikasi, stok dummy, daftar gambar
- `src/features/catalog/filter.ts` — logika pencarian/filter/urut marketplace (murni, tanpa React)
- `src/features/cart/` — `cart.ts` (operasi keranjang murni + total + ongkir, `CART_KEY`, `SHIPPING_COST`, `FREE_SHIPPING_MIN`) dan `CartProvider.tsx` (Context, persist ke localStorage)
- `src/features/auth/` — `auth.ts` (validasi, akun di localStorage `bikeverse:users:v1`, sesi di sessionStorage `bikeverse:session:v1`, `safePath`) dan `AuthProvider.tsx`
- `src/features/orders/order.ts` — tipe pesanan, `makeOrderId`, `validateBuyer`, `PAYMENT_METHODS`, simpan/baca pesanan terakhir di sessionStorage (`bikeverse:last-order:v1`)
- `src/hooks/useTitle.ts`, `src/utils/format.ts` (`rupiah`, `formatDateTime`)
- `src/pages/` — `Marketplace`, `ProductDetail`, `Cart`, `Login`, `Register`, `Checkout`, `OrderSuccess`, `NotFound`
- `src/test/` — setup (`setup.ts`) dan tes integrasi RTL (`catalog.test.tsx`, `catalog-panel.test.tsx`, `shop-flow.test.tsx`, `landing.test.tsx`); tes unit di samping modul (`*.test.ts`)
- `public/images/products/<partId>-1.png` dan `<partId>-2.png` — 20 PNG hasil render mesh asli `bicycle.glb` (latar grid gelap seperti stage); produk 1 pakai sudut 1, produk 2 pakai sudut 2, galeri menampilkan keduanya

## Rute
`/` (beranda + explore) · `/explore` → alihkan ke `/#explore` · `/marketplace` · `/product/:id` · `/cart` · `/login` · `/register` · `/checkout` (wajib login; keranjang kosong → `/`) · `/order-success` (tanpa pesanan → `/`) · `*` → halaman 404.

## Keputusan pemilik (berbeda dari PRD)
- Explore berada di halaman awal; `/explore` hanya dialihkan ke `/#explore`. PRD belum diperbarui.
- Saat terpisah, sepeda memenuhi layar tanpa daftar komponen terlihat. Pilih lewat klik/tap part.
- Part yang disorot sedikit membesar. Katalog muncul di sisi berlawanan, beranimasi, tidak menutupi part.
- Transisi dari hero ke explore harus mulus.
- Alur scroll beranda: hero → komponen terurai → jeda eksplorasi (masih bisa diklik) → komponen menyatu lagi, sepeda utuh keluar ke kiri bersamaan section marketplace masuk dari kanan → kartu produk bergeser horizontal satu baris → footer. Semua mengikuti posisi scroll dan berjalan mundur saat scroll ke atas. Menu Marketplace tetap ke `/marketplace`; section marketplace punya tombol "Lihat semua" ke `/marketplace`.
- Marketplace hanya berisi spare part road bike dari model 3D (bukan sepeda utuh/aksesori), 20 produk fiktif yang sudah ada. Kategori turunan komponen (5): `frame-fork` Frame & Fork, `wheels` Roda, `cockpit` Cockpit, `saddle` Saddle & Seatpost, `drivetrain` Drivetrain.
- Filter marketplace disimpan di URL search params: `q`, `kategori`, `part`, `harga` (`di-bawah-2`, `2-5`, `5-10`, `di-atas-10`), `urut` (`default`, `termurah`, `termahal`). Tautan dari katalog memakai `/marketplace?part=<partId>`.
- State global memakai React Context + localStorage/sessionStorage, bukan Zustand seperti di PRD.
- Ongkir simulasi `Rp 50.000`; gratis jika subtotal ≥ `Rp 5.000.000`. Total = subtotal + ongkir. Tidak ada payment gateway/backend.
- Stok dummy per produk menjadi batas jumlah item di keranjang (1..stok).
- Akun tersimpan di localStorage (kata sandi apa adanya — murni demo, jangan untuk produksi); sesi login di sessionStorage; daftar langsung login; login salah memberi pesan umum "Email atau kata sandi salah."; logout menghapus sesi. `from` redirect disanitasi agar hanya jalur internal.
- Pesanan disimpan di sessionStorage; nomor pesanan `BV-YYYYMMDD-XXXXXX` (tanggal lokal + 6 karakter acak dari alfabet 32 karakter tanpa I/O/0/1: `ABCDEFGHJKLMNPQRSTUVWXYZ23456789`). Keranjang dikosongkan setelah pesanan berhasil.
- Gambar produk dibuat dengan merender mesh asli dari `bicycle.glb` (bukan gambar stok/AI).

## Status
Selesai: fondasi, hero, exploded view, katalog per part, marketplace (pencarian, kategori, komponen, harga, urut), detail produk (galeri, spesifikasi, stok, produk terkait, 404 produk), keranjang (persist, ubah jumlah, hapus, ongkir), register/login/logout lokal, checkout tervalidasi + guard login, halaman sukses pesanan, halaman 404, perbaikan poros rotasi 3D (sepeda diputar di titik tengahnya sendiri di hero, explore, saat katalog terbuka, desktop & mobile — tidak lagi mengorbit titik lain/melenceng ke belakang katalog), navbar sticky saat scroll + judul bagian explore "PILIH KOMPONEN." (eyebrow + helper, gaya lime/wide sendiri, animasi masuk bertahap via `.explore-head` di `index.css`, hilang saat katalog terbuka), posisi akhir exploded view saddle/seatpost dan handlebar digeser lebih ke samping dan lebih rendah (hanya offset keduanya di `bicycle-parts.ts`), judul hero "BIKE BETTER.", transisi scroll beranda → section marketplace horizontal + tombol "Lihat semua" (branch `feat/explore-transition-marketplace`, belum di-merge ke `main`), perbaikan geser di ponsel (kartu marketplace digeser scroll vertikal dengan usapan menyamping diteruskan ke `window.scrollBy`; scroll sentuh di atas canvas 3D tidak dicegat OrbitControls lewat `touch-action: pan-y`) yang sudah diuji pemilik di HP, tes otomatis (81 tes) dan build hijau. Sudah dicek manual di Chrome: alur marketplace → detail → keranjang → login/daftar → checkout → sukses, redirect `/explore`, beranda 3D + rotasi hero/explore/katalog terbuka (desktop 1600×900, 1280×720 dan mobile 390×844), tampilan mobile marketplace/detail 360–390 px, serta transisi explore → marketplace (desktop 1440×900, mobile sentuh 390×844, reduced-motion, scroll naik-turun, usap kartu, `/#explore`, tautan "Lihat semua").

Belum dikerjakan / ide:
- Fitur warna frame/fork (non-destruktif): tint tekstur baseColor `tripo_part_3` (frame) & `tripo_part_8` (fork) lewat canvas pada material clone di `ExplodedScene`; rencana swatch Lime/Merah/Biru/Oranye + Asli. Jangan mengubah file GLB. Status: tawaran, belum diputuskan pemilik.
- Pengujian acceptance criteria PRD secara formal dan pembaruan PRD Notion (masih menyebut `/explore` sebagai halaman dan Zustand).

## Catatan teknis & temuan lama
- Tes integrasi me-mock `src/pages/Home` (`vi.mock('../pages/Home', ...)`) karena Home memuat WebGL/GSAP; alur 3D diuji manual di browser.
- `tsconfig.json` hanya meng-include `src`, jadi file tes ikut diperiksa `tsc --noEmit` saat `npm run build`; impor `describe/it/expect` eksplisit dari `vitest`.
- Di jsdom, `window.scrollTo` dan `window.matchMedia` di-stub di `src/test/setup.ts`; `localStorage`/`sessionStorage` dibersihkan tiap tes.
- **Transisi beranda:** jangan ubah `LANDING` di `sequence.ts` tanpa menyesuaikan tes dan `layout.ts`. `bikeLayout` menerima argumen ke-5 `exit` (0..1, menggeser offsetX ke kiri); `ExplodedScene` menerima prop `scrollCards` agar fase `explode`/`exit` sama dengan peta di `Home`. `Home` selalu memakai `scrollCards = true` untuk semua perangkat: track `900vh`, baris kartu digeser lewat `translate3d` dari scroll vertikal, dan usapan menyamping (pointer non-mouse) diteruskan ke `window.scrollBy`. `prefers-reduced-motion` mematikan damping 3D, geser teks hero, dan membuat marketplace muncul langsung di batas `entered`. Padding atas section marketplace mengikuti tinggi header via `ResizeObserver`.
- Jangan mengandalkan `inert` di jsdom untuk menyembunyikan elemen dari query role (jsdom belum menerapkannya; di browser nyata bekerja).
- Temuan 3D yang sengaja belum ditangani: scaling hover multi-mesh (front_wheel mesh 1+11, handlebar 4+7, front_derailleur 9+12), `Fit` reset zoom saat resize, fokus keyboard belum dikelola di CatalogPanel, dan path aset absolut `/models/...`, `/images/...` (deploy hanya via server yang menyajikan root, mis. `npm run dev`/`npm run preview`).
- **Poros rotasi 3D:** model dipusatkan ke `TARGET` lewat inner group (`Box3` center) sehingga `OrbitControls` (target = `TARGET`) memutar sepeda di titik tengahnya. Penempatan di layar (kanan saat hero, kiri saat katalog kanan, naik di mobile, dsb.) diatur lewat `camera.setViewOffset` di `ExplodedScene` dengan nilai dari `bikeLayout` (`layout.ts`). Jangan menggeser `root.position`/`z` untuk offset layar — itu memindahkan sepeda dari target orbit dan membuatnya melayang saat diputar. Hanya beranda/explore yang punya canvas 3D; semua state memakai scene ini.
- Alur CSS: `.btn`, `.btn-sm`, `.btn-primary`, `.btn-ghost`, `.input` di `src/index.css` (Tailwind 4 `@utility`); `:root { color-scheme: dark }`.

## Batasan
- Model `public/models/bicycle.glb` dari COREVIS Library (lib.corevisos.com). Pertahankan kredit di footer.
- Jangan gabungkan mesh atau hapus metadata penanda AI saat optimasi.
- Model tanpa pedal; rem tidak punya mesh sendiri; bekas potongan mesh tidak tertutup.
- Gambar produk memperlihatkan mesh scan asli dengan latar grid; belum diganti ilustrasi/retouch.

## Catatan perbaikan geser di ponsel
Semua perangkat memakai track `900vh`; kartu marketplace digeser oleh scroll vertikal. Di layar sentuh, usapan menyamping diteruskan ke `window.scrollBy` sehingga posisi kartu tetap satu sumber. Scroll sentuh di atas canvas 3D tidak dicegat karena `.stage, .stage * { touch-action: pan-y !important; }` di `index.css` menimpa `touch-action: none` dari OrbitControls.

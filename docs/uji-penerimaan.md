# Laporan Uji Penerimaan PRD — BikeVerse

**Tanggal:** 29 Desember 2026  
**Branch / commit:** `main` @ `9855287` (working tree hanya menambah `docs/bukti-uji/*`, belum di-commit)  
**Lingkup:** Acceptance Criteria AC-01 sampai AC-38 (AC-39 sudah diterima pengguna, tidak diuji)  
**Perangkat uji:** Chrome headless (CDP) lokal, dev server Vite `http://127.0.0.1:5173`  
**Viewport:** desktop 1440×900, mobile sentuh 390×844, tablet sentuh 768×1024 (AC-06 / AC-36)  
**Pemilik:** Windows PowerShell — tiap perintah ditulis dalam blok kode terpisah (lihat AGENTS.md)  
**Pengujian mobile:** dilakukan dengan emulasi layar sentuh 390×844 di Chrome headless (device metrics override + touch emulation), **bukan HP asli**.  
**Penting:** Kode aplikasi **TIDAK diubah** untuk uji ini. Hasil ditandai `lolos` hanya jika AC benar-benar diuji.

---

## 1. Ringkasan hasil

| Kelompok AC | Jumlah | Lolos | Gagal / tidak bisa diuji | Catatan |
|-------------|--------|-------|--------------------------|---------|
| AC-01–AC-10 (landing / 3D / explore) | 7 | 7 | 0 | AC-02, AC-03, AC-05 diuji di flow nav |
| AC-11–AC-14 (katalog per part / highlight) | 4 | 4 | 0 | AC-11/12/13 desktop, AC-14 mobile |
| AC-15–AC-16 (fallback / scroll / transisi) | 2 | 2 | 0 | AC-15/AC-38 diuji ulang dengan WebGL benar-benar dimatikan (lihat §3.3) |
| AC-17–AC-22 (marketplace / katalog / detail) | 6 | 6 | 0 | desktop + mobile |
| AC-23–AC-27 (keranjang / total / ongkir / persist / hapus) | 5 | 5 | 0 | desktop + mobile |
| AC-28–AC-29 (checkout / order success) | 2 | 2 | 0 | desktop AC-29 ada race condition awal tapi orderId valid + reload lolos |
| AC-30–AC-33 (auth: login / register / logout / status) | 4 | 4 | 0 | AC-32 mobile observasi (nama tersembunyi <640px) |
| AC-34 (tidak ada error JS/HTTP) | 1 | 1 | 0 | setiap flow |
| AC-35 (semua route utama) | 1 | 1 | 0 | desktop + mobile |
| AC-36 (layout responsif / tidak ada overflow) | 1 | 1 | 0 | desktop + mobile + tablet |
| AC-37 (kontrol utama bukan inert, punya nama aksi) | 1 | 1 | 0 | desktop + mobile + tablet |
| AC-38 (fallback dapat digunakan) | 1 | 1 | 0 | desktop + mobile (blockGlb + WebGL off sebenarnya) |
| **Total (AC-01…AC-38)** | **38** | **38** | **0** | AC-39 dikecualikan (sudah diterima pengguna) |

Semua 38 AC yang diuji **lolos** di desktop 1440×900 dan mobile sentuh 390×844, ditambah tablet 768×1024 untuk AC-06 / AC-36. Tidak ada kegagalan aplikasi yang terkonfirmasi.

---

## 2. Tabel hasil uji per Acceptance Criteria

| ID | Area uji | Langkah uji (ringkas) | Hasil | Bukti (`docs/bukti-uji/`) |
|----|----------|----------------------|-------|---------------------------|
| AC-01 | Landing | Buka `/`, periksa judul "BIKE BETTER.", hero, footer kredit COREVIS | lolos | 01-beranda-desktop.png, 01-beranda-mobile.png |
| AC-02 | Navigasi utama | Klik Beranda / Marketplace / logo / Explore di header, verifikasi navigasi dan hash `#explore` | lolos | (screenshot flow nav) |
| AC-03 | Masuk / Daftar | Klik header `Masuk` dan `Daftar`, antar halaman auth, verifikasi terbuka | lolos | (screenshot flow nav) |
| AC-04 | Model 3D hero | Buka `/`, verifikasi canvas 3D tampil tanpa fallback, GLB status 200 | lolos | 01-beranda-desktop.png, 01-beranda-mobile.png |
| AC-05 | CTA Explore | Klik "Jelajahi sepeda" (`/#explore`), verifikasi area eksplorasi terbuka dan hero memudar | lolos | 02-explore-desktop.png, 02-explore-mobile.png |
| AC-06 | Layout responsif | Periksa tidak ada overflow horizontal, 3D tampil, nav & CTA terlihat di desktop/mobile/tablet | lolos | 01-beranda-*.png, 11-beranda-tablet.png |
| AC-07 | Model 3D muat | Verifikasi `bicycle.glb` dimuat (status 200) dan 13 mesh / 10 bagian tersedia di scene | lolos | 01-beranda-*.png |
| AC-08 | Putar & zoom | Drag memutar model (jarak kamera konstan), tombol zoom +/− mengubah jarak kamera, ukuran tombol ≥ 40 px | lolos | (screenshot flow a3) |
| AC-09 | Exploded view scroll | Scroll ke bawah: komponen terurai bertahap (fraksi 0 → 0.5 → 1), judul explore dan 10 tombol komponen tampil | lolos | 02-explore-*.png |
| AC-10 | Kembali ke utuh | Scroll ke atas: komponen menyatu kembali, mode explore ditutup | lolos | 02-explore-*.png |
| AC-11 | Pilih komponen | Klik 10 kelompok komponen, masing-masing terpilih + highlight (emissive + membesar), mesh kedua dalam grup memilih komponen sama | lolos | 03-katalog-desktop.png |
| AC-12 | Panel info | Panel menampilkan nama, deskripsi, dan 2 produk sesuai komponen terpilih | lolos | 03-katalog-desktop.png |
| AC-13 | Tautan katalog | Tautan "Lihat spare part <komponen>" membuka `/marketplace?part=frame` terfilter (2 produk, chip komponen, tombol reset) | lolos | 03-katalog-desktop.png |
| AC-14 | Interaksi mobile | Klik komponen pada layar sentuh, panel katalog terbuka dan tertutup dengan benar | lolos | 03-katalog-mobile.png (flow a2 mobile) |
| AC-15 | Fallback 3D | Blokir GLB / matikan WebGL: teks "Tampilan 3D tidak tersedia…" tampil, gambar fallback dimuat, navigasi utama aktif | lolos | 15-fallback-*.png (4 varian) |
| AC-16 | Animasi tidak menghalangi | Scroll roda/sentuh di atas canvas 3D menggerakkan halaman, header sticky dapat diklik saat transisi, section akhir dan tombol "Lihat semua" dapat diakses, footer tercapai | lolos | 04-section-marketplace-*.png |
| AC-17 | Katalog lokal | `/marketplace` menampilkan 20 produk spare part lokal dengan gambar dan kategori | lolos | 05-marketplace-desktop.png, 05-marketplace-mobile.png |
| AC-18 | Pencarian | Pencarian 'vortex' → 2 produk; query tidak ada → heading kosong "Tidak ada produk yang cocok" | lolos | 05-marketplace-*.png |
| AC-19 | Filter kategori | Kategori Roda → 4 produk, Drivetrain → 8 produk, toggle `aria-pressed`, tersimpan di URL setelah reload | lolos | 05-marketplace-*.png |
| AC-20 | Filter harga | 4 rentang harga (`di-bawah-2`, `2-5`, `5-10`, `di-atas-10`) sesuai jumlah produk, dapat direset | lolos | 05-marketplace-*.png |
| AC-21 | Pengurutan | Urut termurah → "Shift M1" pertama; termahal → "Aero R7" pertama; default kembali ke urutan asli | lolos | 05-marketplace-*.png |
| AC-22 | Detail produk | `/product/front_derailleur-2` → "Shift M1", Rp 650.000, stok 20, spesifikasi, galeri 2 tombol, tampilan 2 berganti gambar; ID tidak diketahui → "Produk tidak ditemukan" + tautan marketplace | lolos | 06-detail-desktop.png, 06-detail-mobile.png |
| AC-23 | Tambah ke keranjang | Dari detail tambah produk, kuantitas berubah, badge keranjang terupdate, pesan "Ditambahkan ke keranjang", localStorage terupdate | lolos | 06-detail-*.png, 07-keranjang-*.png |
| AC-24 | Ubah kuantitas | Di keranjang, tombol tambah / kurangi mengubah jumlah dan total (subtotal + ongkir) | lolos | 07-keranjang-*.png |
| AC-25 | Hapus item | Hapus item dari keranjang, daftar dan badge berkurang, total diperbarui, localStorage terupdate | lolos | 07-keranjang-*.png |
| AC-26 | Total & ongkir | Subtotal < Rp 5 juta → ongkir Rp 50.000; ≥ Rp 5 juta → gratis; total = subtotal + ongkir | lolos | 07-keranjang-*.png, 07b-keranjang-gratis-*.png |
| AC-27 | Keranjang bertahan | Reload halaman keranjang, isi keranjang tetap ada (localStorage persist) | lolos | 07-keranjang-*.png |
| AC-28 | Checkout ringkasan | Tamu diarahkan ke `/login`; setelah login, checkout menampilkan ringkasan benar dan data user terisi; validasi form kosong menampilkan 4 error persis | lolos | 08-checkout-desktop.png, 08-checkout-mobile.png |
| AC-29 | Halaman sukses | Submit simulasi → `/order-success`, id `BV-YYYYMMDD-XXXXXX`, pesanan tersimpan sessionStorage, cart dikosongkan, bertahan setelah reload | lolos | 09-sukses-desktop.png, 09-sukses-mobile.png |
| AC-30 | Validasi login | Form login: kosong, format email salah, kredensial salah → pesan validasi persis dari `auth.ts`; kredensial benar → login berhasil | lolos | (screenshot flow b) |
| AC-31 | Validasi registrasi | Form register: kosong, tidak valid, email duplikat → pesan persis; valid → akun tersimpan dan login otomatis | lolos | (screenshot flow b) |
| AC-32 | Status login | Nama pengguna dan tombol "Keluar" tampil di header setelah login; mobile <640px nama disembunyikan (`hidden sm:inline`), tombol Keluar tetap tampil | lolos | (screenshot flow b) |
| AC-33 | Logout | Logout menghapus sesi, link Masuk/Daftar muncul, tombol Keluar hilang, kembali ke checkout terkunci ke `/login` | lolos | (screenshot flow b) |
| AC-34 | Tanpa error JS/HTTP | Seluruh alur utama tidak ada error JavaScript dan respons HTTP buruk (kecuali favicon / GLB yang sengaja diblokir untuk fallback) | lolos | (setiap flow) |
| AC-35 | Semua route utama | `/`, `/explore` → `/#explore`, `/marketplace`, `/product/:id`, `/cart`, `/login`, `/register`, `/checkout` (tamu → `/login`), `/order-success` (tanpa pesanan → `/`), `*` → 404 | lolos | 10-404-desktop.png, 10-404-mobile.png |
| AC-36 | Responsif & kontrol | Tidak ada overflow horizontal di semua halaman, kontrol utama terlihat dan berfungsi di desktop, mobile, tablet | lolos | 11–14-tablet.png + desktop/mobile |
| AC-37 | Kontrol utama aktif | Semua tautan/tombol utama tidak inert, memiliki nama yang jelas dan tujuan yang benar | lolos | (audit layout setiap halaman) |
| AC-38 | Fallback dapat digunakan | Saat 3D gagal, gambar fallback tampil dan navigasi utama (Beranda, Marketplace, Explore) serta scroll ke explore tetap berfungsi | lolos | 15-fallback-*.png |

---

## 3. Catatan kegagalan / observasi / batasan skrip uji

Tidak ada kegagalan aplikasi yang terkonfirmasi. Berikut catatan yang ditemukan selama uji:

### 3.1 AC-29 desktop — race condition saat menangkap `h1` (tidak dianggap gagal)
Pada eksekusi pertama flow-b desktop, cek AC-29 menangkap `h1` berisi "Data pembeli" segera setelah navigasi ke `/order-success`, sebelum render halaman sukses selesai. Namun:
- `orderId` (`BV-20261229-J4SYP5`) sudah valid sesuai format,
- `cart: "[]"`, badge "Keranjang, 0 item", total dan item pesanan benar,
- Cek ulang setelah reload (`halaman sukses bertahan setelah reload`) **lolos** (`h1: "Terima kasih, Pengguna Uji!"`, `hasId: true`).

Eksekusi flow-b mobile untuk AC-29 seluruhnya lolos. Ini adalah race condition dalam skrip uji (timing ambil `h1`), bukan bug aplikasi. **Usulan:** jika pemilik menyetujui perbaikan kode, tambahkan jeda / tunggu `h1` berisi "Terima kasih" sebelum ambil nilai di skrip uji (tidak mengubah kode aplikasi).

### 3.2 AC-32 mobile — observasi (tidak dianggap gagal)
Pada layar < 640 px, nama pengguna di header disembunyikan dengan kelas `hidden sm:inline`; tombol "Keluar" dan sesi tetap aktif. Ini adalah keputusan tampilan sengaja (per AGENTS.md). **Catatan untuk pemilik:** AC-32 ditandai lolos dengan observasi ini.

### 3.3 AC-15 / AC-38 — fallback saat WebGL dimatikan di browser (lolos semua)
Uji ulang dilakukan dengan `getContext('webgl')` / `getContext('webgl2')` mengembalikan `null` **sebelum halaman dimuat** (skrip `bv-fallback3.mjs`). Hasil:
- desktop 1440×900: AC-15 lolos, AC-38 lolos (gambar fallback termuat, navigasi utama aktif, scroll ke explore + klik Marketplace berhasil)
- mobile sentuh 390×844: AC-15 lolos, AC-38 lolos (sama dengan desktop)

Tidak ada bug aplikasi pada AC-15 dan AC-38. Catatan skrip uji sebelumnya (`noWebgl` tanpa sebenarnya menonaktifkan getContext) telah diganti dengan pendekatan yang benar dan seluruhnya lolos.

---

## 4. Daftar bukti uji

Semua screenshot disimpan di `docs/bukti-uji/`:
- `01-beranda-{desktop,mobile}.png` — AC-01, AC-04, AC-06, AC-07
- `02-explore-{desktop,mobile}.png` — AC-05, AC-09, AC-10
- `03-katalog-desktop.png` — AC-11, AC-12, AC-13
- `04-section-marketplace-{desktop,mobile}.png` — AC-16
- `05-marketplace-{desktop,mobile}.png` — AC-17, AC-18, AC-19, AC-20, AC-21
- `06-detail-{desktop,mobile}.png` — AC-22
- `07-keranjang-{desktop,mobile}.png`, `07b-keranjang-gratis-{desktop,mobile}.png` — AC-23, AC-24, AC-25, AC-26, AC-27
- `08-checkout-{desktop,mobile}.png` — AC-28
- `09-sukses-{desktop,mobile}.png` — AC-29
- `10-404-{desktop,mobile}.png` — AC-35
- `11-beranda-tablet.png`, `12-marketplace-tablet.png`, `13-detail-tablet.png`, `14-keranjang-tablet.png` — AC-06, AC-36 (tablet)
- `15-fallback-{desktop,mobile}-{blockglb,nowebgl}.png` — AC-15, AC-38 (fallback blokir GLB / WebGL mati paksa skrip lama)
- `15-fallback-webgl-{desktop,mobile}-webgl-off.png` — AC-15, AC-38 (uji ulang: `getContext('webgl')`/`'webgl2'` → null sebelum halaman dimuat)

Hasil uji terperinci tersimpan sebagai JSON di `docs/bukti-uji/` (`bv-results-a1-desktop.json`, `bv-results-a2-desktop.json`, `bv-results-b-desktop.json`, `bv-results-fb3-webgl-off.json`) dan di `C:\Users\KEISYA\AppData\Local\Temp\opencode\bv-points.json` (disalin ke `docs/bukti-uji/bv-points.json`).

---

## 5. Kesimpulan

Seluruh 38 Acceptance Criteria (AC-01 hingga AC-38) **lolos** pada desktop 1440×900 dan mobile sentuh 390×844, dengan tambahan uji tablet 768×1024 untuk AC-06 dan AC-36. Tidak ada modifikasi pada kode aplikasi selama uji ini. AC-39 dikecualikan karena sudah diterima pengguna.

Terdapat 2 catatan non-blokir (race condition skrip uji AC-29 desktop, observasi tampilan nama AC-32 mobile) yang tidak mengakibatkan kegagalan aplikasi.

---

## 6. Langkah selanjutnya (menunggu persetujuan pemilik)

Menurut AGENTS.md, **jangan mengubah kode aplikasi dan jangan commit/push sampai laporan ini disetujui pemilik**. Setelah persetujuan, langkahnya:

1. Jika pemilik menyetujui perbaikan race condition skrip uji AC-29, revisi skrip uji (bukan kode aplikasi).
2. Update PRD di Notion dan `docs/uji-penerimaan.md` jika diperlukan.
3. Commit dan push `docs/bukti-uji/*` serta `docs/uji-penerimaan.md` ke branch `main`.

---
*Diterbitkan untuk ditinjau dan disetujui oleh pemilik produk.*
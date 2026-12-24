# BIKEVERSE

Marketplace spare part road bike premium — proyek tugas kuliah, **frontend saja** (tanpa backend, pembayaran, atau pengiriman sungguhan). Semua produk, harga, akun, dan pesanan bersifat fiktif/demo.

## Fitur

- **Beranda 3D** — sepeda road bike interaktif (React Three Fiber) dengan exploded view saat scroll; klik komponen untuk membuka katalog spare part-nya. Sepeda bisa diputar bebas dengan poros di tengah sepeda.
- **Marketplace** — 20 spare part fiktif; cari nama, filter kategori (5), filter komponen dari katalog, rentang harga, dan urutan harga. Filter tersimpan di URL.
- **Detail produk** — galeri 2 sudut, spesifikasi, stok dummy, pilihan jumlah, produk terkait.
- **Keranjang** — tersimpan di localStorage, ubah jumlah (dibatasi stok), hapus item, ongkir simulasi Rp 50.000 (gratis mulai Rp 5 juta).
- **Akun simulasi** — daftar/masuk lokal; akun di localStorage, sesi login di sessionStorage. Checkout mewajibkan login.
- **Checkout simulasi** — validasi data pembeli & metode bayar, nomor pesanan `BV-YYYYMMDD-XXXXXX`, halaman konfirmasi, keranjang dikosongkan setelah berhasil.
- **Lain-lain** — halaman 404, judul tab per halaman, dukungan `prefers-reduced-motion`, fallback WebGL, tata letak responsif.

## Menjalankan (Windows PowerShell)

```powershell
npm install
```

```powershell
npm run dev
```

Lalu buka alamat yang ditampilkan Vite (biasanya `http://localhost:5173`).

```powershell
npm test
```

```powershell
npm run build
```

## Rute

| Rute | Isi |
| --- | --- |
| `/` | Beranda + explore 3D (`/#explore`) |
| `/marketplace` | Katalog dengan filter (`q`, `kategori`, `part`, `harga`, `urut`) |
| `/product/:id` | Detail produk |
| `/cart` | Keranjang |
| `/login`, `/register` | Masuk / daftar akun simulasi |
| `/checkout` | Checkout (wajib login, keranjang tidak kosong) |
| `/order-success` | Konfirmasi pesanan terakhir |

## Catatan

- Kata sandi akun demo disimpan apa adanya di localStorage — jangan dipakai di produksi.
- Gambar produk (`public/images/products/`) dirender dari mesh asli `public/models/bicycle.glb`; skrip regenerasinya ada di `scripts/render-product-images.mjs` (butuh Chrome).
- Kredit model 3D: [COREVIS Library](https://lib.corevisos.com) (dibuat dengan Tripo Studio). Kredit ditampilkan di footer dan harus dipertahankan.
- Panduan lengkap untuk pengembang/agen berikutnya ada di [`AGENTS.md`](./AGENTS.md).

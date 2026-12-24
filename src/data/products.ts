export type CategoryId = 'frame-fork' | 'wheels' | 'cockpit' | 'saddle' | 'drivetrain';

export type Product = {
  id: string;
  partId: string;
  category: CategoryId;
  name: string;
  price: number;
  description: string;
  specs: Record<string, string>;
  images: string[];
  /** Ketersediaan dummy; juga menjadi batas jumlah per item di keranjang. */
  stock: number;
};

/** Kategori spare part road bike yang saat ini tersedia di marketplace. */
export const categories: { id: CategoryId; name: string }[] = [
  { id: 'frame-fork', name: 'Frame & Fork' },
  { id: 'wheels', name: 'Roda' },
  { id: 'cockpit', name: 'Cockpit' },
  { id: 'saddle', name: 'Saddle & Seatpost' },
  { id: 'drivetrain', name: 'Drivetrain' },
];

export const categoryName = (id: CategoryId) => categories.find((c) => c.id === id)?.name ?? id;

type Row = [name: string, price: number, stock: number, description: string, ...values: string[]];

// Gambar produk dirender dari model 3D yang sama (lihat scripts/render-product-images.mjs).
// Dua sudut per komponen dipakai bergantian sebagai gambar utama produk 1 dan 2.
const group = (partId: string, category: CategoryId, keys: string[], ...rows: Row[]): Product[] =>
  rows.map(([name, price, stock, description, ...values], i) => {
    const other = i === 0 ? 2 : 1;
    return {
      id: `${partId}-${i + 1}`,
      partId,
      category,
      name,
      price,
      stock,
      description,
      specs: Object.fromEntries(keys.map((k, j) => [k, values[j]])),
      images: [`/images/products/${partId}-${i + 1}.png`, `/images/products/${partId}-${other}.png`],
    };
  });

// Seluruh data produk dan harga fiktif, hanya untuk demo.
export const products: Product[] = [
  ...group(
    'frame',
    'frame-fork',
    ['Bahan', 'Ukuran', 'Berat'],
    ['Aero R7', 18500000, 6, 'Frame aero karbon T800 dengan tabung profil aerodinamis dan jalur kabel internal. Dirancang untuk riding cepat di jalan datar maupun tanjakan ringan.', 'Karbon T800', '52 cm', '980 g'],
    ['Alloy Sprint', 6200000, 12, 'Frame aluminium 6061 dengan geometri sprint yang responsif dan harga terjangkau. Cocok untuk pembalap pemula yang ingin naik kelas.', 'Aluminium 6061', '54 cm', '1.450 g'],
  ),
  ...group(
    'fork',
    'frame-fork',
    ['Bahan', 'Poros', 'Berat'],
    ['Blade SL', 4800000, 8, 'Fork karbon ringan dengan bentuk blade aerodinamis dan thru-axle 12×100. Meredam getaran jalan tanpa mengorbankan ketepatan arah.', 'Karbon', 'Thru-axle 12×100', '380 g'],
    ['Road Comfort', 2100000, 15, 'Fork karbon dengan steerer alloy yang memberi posisi berkendara lebih santai. Nyaman untuk perjalanan jarak jauh dan jalan yang kurang rata.', 'Karbon, steerer alloy', 'QR 9×100', '520 g'],
  ),
  ...group(
    'front_wheel',
    'wheels',
    ['Tinggi rim', 'Tipe ban', 'Berat'],
    ['Vortex 50 Depan', 6900000, 5, 'Roda depan karbon profil tinggi 50 mm untuk efisiensi aerodinamis maksimal. Siap tubeless agar rolling resistance lebih rendah.', '50 mm', 'Tubeless', '720 g'],
    ['Climb 30 Depan', 4300000, 9, 'Roda depan karbon profil 30 mm yang ringan dan lincah. Pilihan pas untuk tanjakan panjang dan rute bercampur tanjakan.', '30 mm', 'Clincher', '640 g'],
  ),
  ...group(
    'rear_wheel',
    'wheels',
    ['Tinggi rim', 'Freehub', 'Berat'],
    ['Vortex 60 Belakang', 8200000, 4, 'Roda belakang karbon profil 60 mm dengan freehub 12 speed. Menjaga momentum di kecepatan tinggi dengan kestabilan penuh.', '60 mm', '12 speed', '910 g'],
    ['Climb 30 Belakang', 5100000, 7, 'Roda belakang karbon profil 30 mm dengan freehub 11 speed. Ringan untuk climbing dan responsif saat akselerasi.', '30 mm', '11 speed', '820 g'],
  ),
  ...group(
    'handlebar',
    'cockpit',
    ['Bahan', 'Lebar', 'Tipe'],
    ['Cockpit Aero', 3900000, 6, 'Cockpit karbon terintegrasi dengan bentuk pipih aerodinamis dan jalur kabel internal. Tampilan bersih dengan posisi tangan yang nyaman.', 'Karbon', '400 mm', 'Terintegrasi'],
    ['Classic Drop', 950000, 18, 'Drop bar aluminium dengan bentuk klasik dan lebar 420 mm. Kokoh, mudah diatur, dan cocok untuk berbagai tipe pengendara.', 'Aluminium', '420 mm', 'Drop standar'],
  ),
  ...group(
    'saddle_seatpost',
    'saddle',
    ['Rel', 'Lebar', 'Berat'],
    ['Race Carbon', 2400000, 10, 'Saddle balap karbon dengan rel ringan dan busa tipis untuk posisi agresif. Bobot hanya 320 gram termasuk seatpost.', 'Karbon', '143 mm', '320 g'],
    ['Endurance Plus', 1150000, 16, 'Saddle lebar dengan rel Cr-Mo untuk kenyamanan jarak jauh. Bantalan lebih tebal membantu meredam jalan bergelombang.', 'Cr-Mo', '155 mm', '480 g'],
  ),
  ...group(
    'crankset_chain',
    'drivetrain',
    ['Gigi', 'Panjang crank', 'Rantai'],
    ['Torque Pro', 5600000, 7, 'Crankset 52/36 dengan lengan crank 172,5 mm dan rantai 12 speed. Kaku untuk sprint dan akurat saat berpindah gigi.', '52/36', '172,5 mm', '12 speed'],
    ['Torque Compact', 2700000, 13, 'Crankset 50/34 dengan lengan crank 170 mm dan rantai 11 speed. Rasio ringan memudahkan tanjakan curam.', '50/34', '170 mm', '11 speed'],
  ),
  ...group(
    'front_derailleur',
    'drivetrain',
    ['Kecepatan', 'Pemasangan', 'Kontrol'],
    ['Shift E2', 3200000, 5, 'Front derailleur elektronik untuk sistem 2×12 dengan pemasangan braze-on. Perpindahan gigi cepat dan presisi.', '2×12', 'Braze-on', 'Elektronik'],
    ['Shift M1', 650000, 20, 'Front derailleur mekanik 2×11 dengan klem 34,9 mm. Sederhana, bandel, dan mudah disetel sendiri.', '2×11', 'Klem 34,9 mm', 'Mekanik'],
  ),
  ...group(
    'rear_derailleur',
    'drivetrain',
    ['Kecepatan', 'Cage', 'Kontrol'],
    ['Glide E2', 6100000, 6, 'Rear derailleur elektronik 12 speed dengan cage pendek. Responsif, senyap, dan tahan getaran.', '12 speed', 'Pendek', 'Elektronik'],
    ['Glide M1', 1400000, 14, 'Rear derailleur mekanik 11 speed dengan cage sedang. Pilihan andal untuk pemakaian harian.', '11 speed', 'Sedang', 'Mekanik'],
  ),
  ...group(
    'cassette',
    'drivetrain',
    ['Rasio', 'Kecepatan', 'Berat'],
    ['Peak 11-30', 2300000, 8, 'Cassette 12 speed dengan rasio 11-30T dan bobot 250 gram. Rentang rapat untuk perpindahan gigi halus di medan datar.', '11-30T', '12 speed', '250 g'],
    ['Valley 11-34', 900000, 11, 'Cassette 11 speed dengan rasio 11-34T. Gigi terbesar lebih ringan untuk menaklukkan tanjakan panjang.', '11-34T', '11 speed', '380 g'],
  ),
];

export const findProduct = (id: string) => products.find((p) => p.id === id);

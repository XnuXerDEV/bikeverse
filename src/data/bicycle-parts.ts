export type Vec3 = [number, number, number];
export type BicyclePart = { id: string; name: string; meshNames: string[]; offset: Vec3; info: string; products: string };

const part = (id: string, name: string, meshes: number[], offset: Vec3, info: string, products: string): BicyclePart =>
  ({ id, name, meshNames: meshes.map((i) => `tripo_part_${i}`), offset, info, products });

// offset = jarak pisah pada exploded view [samping, atas, belakang]
export const bicycleParts: BicyclePart[] = [
  part('frame', 'Frame', [3], [0, 0, 0], 'Rangka utama tempat semua komponen terpasang.', 'Frame'),
  part('fork', 'Fork', [8], [0, -0.02, -0.14], 'Memegang roda depan dan meneruskan arah dari setang.', 'Fork, headset'),
  part('front_wheel', 'Roda depan', [1, 11], [0, 0, -0.38], 'Menentukan arah laju. Cakram rem menyatu dengan roda.', 'Ban, rim, hub, disc rotor'),
  part('rear_wheel', 'Roda belakang', [0], [0, 0, 0.38], 'Menyalurkan tenaga kayuhan ke jalan.', 'Ban, rim, hub, disc rotor'),
  part('handlebar', 'Handlebar', [4, 7], [0, 0.19, -0.14], 'Pusat kemudi, sekaligus tempat tuas rem dan pindah gigi.', 'Handlebar, stem, bar tape, brake/shift lever'),
  part('saddle_seatpost', 'Saddle dan seatpost', [6], [0, 0.21, 0.04], 'Dudukan pengendara dan tiang pengatur tingginya.', 'Saddle, seatpost'),
  part('crankset_chain', 'Crankset dan rantai', [2], [0.05, -0.17, 0], 'Mengubah kayuhan menjadi putaran roda belakang.', 'Crankset, chain'),
  part('front_derailleur', 'Front derailleur', [9, 12], [0.1, 0.17, -0.02], 'Memindahkan rantai di gigi depan.', 'Front derailleur'),
  part('rear_derailleur', 'Rear derailleur', [5], [0.1, -0.2, 0.22], 'Memindahkan rantai di gigi belakang.', 'Rear derailleur'),
  part('cassette', 'Cassette', [10], [0.2, 0.22, 0.24], 'Susunan gigi belakang untuk berbagai medan.', 'Cassette'),
];

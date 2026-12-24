export type Product = { id: string; partId: string; name: string; price: number; specs: Record<string, string> };

type Row = [name: string, price: number, ...values: string[]];
const group = (partId: string, keys: string[], ...rows: Row[]): Product[] =>
  rows.map(([name, price, ...values], i) => ({ id: `${partId}-${i + 1}`, partId, name, price, specs: Object.fromEntries(keys.map((k, j) => [k, values[j]])) }));

// Seluruh data fiktif, hanya untuk demo.
export const products: Product[] = [
  ...group('frame', ['Bahan', 'Ukuran', 'Berat'], ['Aero R7', 18500000, 'Karbon T800', '52 cm', '980 g'], ['Alloy Sprint', 6200000, 'Aluminium 6061', '54 cm', '1.450 g']),
  ...group('fork', ['Bahan', 'Poros', 'Berat'], ['Blade SL', 4800000, 'Karbon', 'Thru-axle 12×100', '380 g'], ['Road Comfort', 2100000, 'Karbon, steerer alloy', 'QR 9×100', '520 g']),
  ...group('front_wheel', ['Tinggi rim', 'Tipe ban', 'Berat'], ['Vortex 50 Depan', 6900000, '50 mm', 'Tubeless', '720 g'], ['Climb 30 Depan', 4300000, '30 mm', 'Clincher', '640 g']),
  ...group('rear_wheel', ['Tinggi rim', 'Freehub', 'Berat'], ['Vortex 60 Belakang', 8200000, '60 mm', '12 speed', '910 g'], ['Climb 30 Belakang', 5100000, '30 mm', '11 speed', '820 g']),
  ...group('handlebar', ['Bahan', 'Lebar', 'Tipe'], ['Cockpit Aero', 3900000, 'Karbon', '400 mm', 'Terintegrasi'], ['Classic Drop', 950000, 'Aluminium', '420 mm', 'Drop standar']),
  ...group('saddle_seatpost', ['Rel', 'Lebar', 'Berat'], ['Race Carbon', 2400000, 'Karbon', '143 mm', '320 g'], ['Endurance Plus', 1150000, 'Cr-Mo', '155 mm', '480 g']),
  ...group('crankset_chain', ['Gigi', 'Panjang crank', 'Rantai'], ['Torque Pro', 5600000, '52/36', '172,5 mm', '12 speed'], ['Torque Compact', 2700000, '50/34', '170 mm', '11 speed']),
  ...group('front_derailleur', ['Kecepatan', 'Pemasangan', 'Kontrol'], ['Shift E2', 3200000, '2×12', 'Braze-on', 'Elektronik'], ['Shift M1', 650000, '2×11', 'Klem 34,9 mm', 'Mekanik']),
  ...group('rear_derailleur', ['Kecepatan', 'Cage', 'Kontrol'], ['Glide E2', 6100000, '12 speed', 'Pendek', 'Elektronik'], ['Glide M1', 1400000, '11 speed', 'Sedang', 'Mekanik']),
  ...group('cassette', ['Rasio', 'Kecepatan', 'Berat'], ['Peak 11-30', 2300000, '11-30T', '12 speed', '250 g'], ['Valley 11-34', 900000, '11-34T', '11 speed', '380 g']),
];

export type BikeLayout = {
  /** Faktor skala akhir terhadap ukuran dasar sepeda. */
  scale: number;
  /** Geser tampilan sepeda dari tengah layar, fraksi lebar layar (+ = kanan). */
  offsetX: number;
  /** Geser tampilan sepeda dari tengah layar, fraksi tinggi layar (+ = bawah). */
  offsetY: number;
};

/**
 * Menentukan skala dan posisi tampilan sepeda. Nilai ini hanya menggeser proyeksi kamera
 * (view offset), bukan posisi sepeda di dunia 3D, sehingga poros rotasi tetap di tengah sepeda.
 */
export function bikeLayout(
  baseScale: number,
  wide: boolean,
  intro: number,
  selectedSide: 'left' | 'right' | null,
  exit = 0,
): BikeLayout {
  let scale = baseScale;
  let offsetX = wide ? 0.2 * (1 - intro) : 0;
  let offsetY = wide || intro >= 1 ? 0 : -0.17 * (1 - intro);
  if (selectedSide) {
    if (wide) {
      // Katalog di kanan -> sepeda di kiri; katalog di kiri -> sepeda di kanan.
      scale *= 0.72;
      offsetX = selectedSide === 'left' ? 0.13 : -0.13;
    } else {
      // Katalog bawah (mobile) -> sepeda naik.
      scale *= 0.9;
      offsetY = -0.24;
    }
  }
  // Transisi ke marketplace: sepeda utuh keluar layar ke kiri.
  if (exit > 0) offsetX -= 1.15 * exit;
  return { scale, offsetX, offsetY };
}

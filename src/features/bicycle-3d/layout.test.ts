import { describe, expect, it } from 'vitest';
import { bikeLayout } from './layout';

describe('bikeLayout', () => {
  it('beranda desktop: sepeda di kanan, lalu ke tengah saat masuk explore', () => {
    expect(bikeLayout(0.8, true, 0, null)).toEqual({ scale: 0.8, offsetX: 0.2, offsetY: 0 });
    expect(bikeLayout(1, true, 1, null)).toEqual({ scale: 1, offsetX: 0, offsetY: 0 });
    expect(bikeLayout(0.9, true, 0.5, null).offsetX).toBeCloseTo(0.1);
  });

  it('beranda mobile: sepeda naik agar tidak menutupi teks di bawah', () => {
    expect(bikeLayout(0.95, false, 0, null)).toEqual({ scale: 0.95, offsetX: 0, offsetY: -0.17 });
    expect(bikeLayout(0.9, false, 1, null)).toEqual({ scale: 0.9, offsetX: 0, offsetY: 0 });
  });

  it('katalog di kanan: sepeda menyingkir ke kiri dan mengecil', () => {
    expect(bikeLayout(1, true, 1, 'right')).toEqual({ scale: 0.72, offsetX: -0.13, offsetY: 0 });
  });

  it('katalog di kiri: sepeda menyingkir ke kanan dan mengecil', () => {
    expect(bikeLayout(1, true, 1, 'left')).toEqual({ scale: 0.72, offsetX: 0.13, offsetY: 0 });
  });

  it('mobile dengan katalog bawah: sepeda naik dan sedikit mengecil', () => {
    expect(bikeLayout(0.9, false, 1, 'right')).toEqual({ scale: 0.81, offsetX: 0, offsetY: -0.24 });
  });

  it('transisi ke marketplace menggeser sepeda keluar layar ke kiri tanpa mengubah skala', () => {
    expect(bikeLayout(1, true, 1, null, 0).offsetX).toBe(0);
    expect(bikeLayout(1, true, 1, null, 0.5).offsetX).toBeCloseTo(-0.575);
    expect(bikeLayout(1, true, 1, null, 1)).toEqual({ scale: 1, offsetX: -1.15, offsetY: 0 });
    expect(bikeLayout(0.9, false, 1, null, 1)).toEqual({ scale: 0.9, offsetX: -1.15, offsetY: 0 });
  });
});

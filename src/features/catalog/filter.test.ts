import { describe, expect, it } from 'vitest';
import { products } from '../../data/products';
import { PRICE_RANGES, filterProducts, priceRange } from './filter';

describe('filterProducts', () => {
  it('memuat 20 produk spare part', () => {
    expect(products).toHaveLength(20);
  });

  it('tanpa filter mengembalikan semua produk dengan urutan asli', () => {
    const result = filterProducts(products, {});
    expect(result.map((p) => p.id)).toEqual(products.map((p) => p.id));
  });

  it('mencari berdasarkan nama tanpa peduli huruf besar/kecil dan spasi', () => {
    const result = filterProducts(products, { q: '  vOrTeX ' });
    expect(result.map((p) => p.name)).toEqual(['Vortex 50 Depan', 'Vortex 60 Belakang']);
  });

  it('tidak menemukan apa pun untuk kata kunci yang tidak ada', () => {
    expect(filterProducts(products, { q: 'sepeda gunung' })).toEqual([]);
  });

  it('memfilter kategori', () => {
    expect(filterProducts(products, { kategori: 'wheels' })).toHaveLength(4);
    expect(filterProducts(products, { kategori: 'cockpit' })).toHaveLength(2);
    expect(filterProducts(products, { kategori: 'drivetrain' })).toHaveLength(8);
  });

  it('memfilter komponen (partId)', () => {
    const result = filterProducts(products, { part: 'front_derailleur' });
    expect(result.map((p) => p.name)).toEqual(['Shift E2', 'Shift M1']);
  });

  it('memfilter rentang harga secara inklusif', () => {
    const bawah2 = filterProducts(products, priceRange('di-bawah-2')!);
    expect(bawah2.map((p) => p.name)).toEqual(['Classic Drop', 'Endurance Plus', 'Shift M1', 'Glide M1', 'Valley 11-34']);
    expect(bawah2.every((p) => p.price <= 2_000_000)).toBe(true);

    const atas10 = filterProducts(products, priceRange('di-atas-10')!);
    expect(atasan(atas10)).toBe(true);
    expect(atas10.map((p) => p.name)).toEqual(['Aero R7']);
  });

  it('menggabungkan pencarian, kategori, dan harga', () => {
    const result = filterProducts(products, { q: 'vortex', kategori: 'wheels', min: 7_000_000, max: 10_000_000 });
    expect(result.map((p) => p.name)).toEqual(['Vortex 60 Belakang']);
  });

  it('mengurutkan harga termurah dan termahal tanpa mengubah array asli', () => {
    const original = [...products];
    const cheapest = filterProducts(products, { urut: 'termurah' });
    expect(cheapest[0].price).toBe(650_000);
    for (let i = 1; i < cheapest.length; i++) expect(cheapest[i - 1].price).toBeLessThanOrEqual(cheapest[i].price);

    const priciest = filterProducts(products, { urut: 'termahal' });
    expect(priciest[0].price).toBe(18_500_000);
    for (let i = 1; i < priciest.length; i++) expect(priciest[i - 1].price).toBeGreaterThanOrEqual(priciest[i].price);

    expect(products).toEqual(original);
  });

  it('setiap rentang harga di PRICE_RANGES bisa dipakai', () => {
    for (const range of PRICE_RANGES) {
      const result = filterProducts(products, { min: range.min, max: range.max });
      for (const p of result) {
        if (range.min !== undefined) expect(p.price).toBeGreaterThanOrEqual(range.min);
        if (range.max !== undefined) expect(p.price).toBeLessThanOrEqual(range.max);
      }
    }
  });
});

function atasan(list: { price: number }[]) {
  return list.every((p) => p.price >= 10_000_000);
}

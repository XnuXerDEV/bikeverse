import { describe, expect, it } from 'vitest';
import { findProduct } from '../../data/products';
import {
  CART_KEY,
  addToCart,
  cartTotals,
  clampQty,
  parseCart,
  readCart,
  removeLine,
  setLineQty,
  shippingFor,
  writeCart,
  type CartLine,
} from './cart';

const shiftM1 = findProduct('front_derailleur-2')!; // Rp 650.000, stok 20

describe('operasi keranjang', () => {
  it('menambah produk baru dan menambah kuantitas produk yang sudah ada', () => {
    const once = addToCart([], 'frame-1', 1);
    expect(once).toEqual([{ productId: 'frame-1', qty: 1 }]);
    const twice = addToCart(once, 'frame-1', 1);
    expect(twice).toEqual([{ productId: 'frame-1', qty: 2 }]);
  });

  it('mengabaikan produk yang tidak dikenal', () => {
    expect(addToCart([], 'tidak-ada')).toEqual([]);
    expect(setLineQty([{ productId: 'frame-1', qty: 1 }], 'tidak-ada', 3)).toEqual([{ productId: 'frame-1', qty: 1 }]);
  });

  it('membatasi kuantitas minimal 1 dan maksimal stok', () => {
    expect(clampQty(shiftM1, 0)).toBe(1);
    expect(clampQty(shiftM1, -5)).toBe(1);
    expect(clampQty(shiftM1, 2.9)).toBe(2);
    expect(clampQty(shiftM1, 999)).toBe(shiftM1.stock);
    expect(clampQty(shiftM1, Number.NaN)).toBe(1);

    const lines = addToCart([], 'front_derailleur-2', 1);
    expect(addToCart(lines, 'front_derailleur-2', 999)).toEqual([{ productId: 'front_derailleur-2', qty: shiftM1.stock }]);
    expect(setLineQty(lines, 'front_derailleur-2', 0)).toEqual([{ productId: 'front_derailleur-2', qty: 1 }]);
    expect(setLineQty(lines, 'front_derailleur-2', 50)).toEqual([{ productId: 'front_derailleur-2', qty: shiftM1.stock }]);
  });

  it('menghapus item', () => {
    const lines: CartLine[] = [
      { productId: 'frame-1', qty: 1 },
      { productId: 'front_derailleur-2', qty: 2 },
    ];
    expect(removeLine(lines, 'frame-1')).toEqual([{ productId: 'front_derailleur-2', qty: 2 }]);
  });
});

describe('total keranjang', () => {
  it('keranjang kosong menghasilkan nol dan ongkir gratis', () => {
    expect(cartTotals([])).toEqual({ items: [], count: 0, subtotal: 0, shipping: 0, total: 0 });
  });

  it('menghitung subtotal, ongkir, dan total di bawah batas gratis ongkir', () => {
    const totals = cartTotals([{ productId: 'front_derailleur-2', qty: 1 }]);
    expect(totals.count).toBe(1);
    expect(totals.subtotal).toBe(650_000);
    expect(totals.shipping).toBe(50_000);
    expect(totals.total).toBe(700_000);
    expect(totals.items[0]).toMatchObject({ qty: 1, lineTotal: 650_000 });
  });

  it('gratis ongkir mulai Rp 5 juta', () => {
    expect(shippingFor(4_999_999)).toBe(50_000);
    expect(shippingFor(5_000_000)).toBe(0);
    expect(shippingFor(12_000_000)).toBe(0);

    const totals = cartTotals([{ productId: 'front_derailleur-2', qty: 8 }]); // 5.200.000
    expect(totals.subtotal).toBe(5_200_000);
    expect(totals.shipping).toBe(0);
    expect(totals.total).toBe(5_200_000);
  });

  it('menjumlahkan beberapa item dan menghitung total dengan benar', () => {
    const totals = cartTotals([
      { productId: 'frame-1', qty: 1 }, // 18.500.000
      { productId: 'front_derailleur-2', qty: 2 }, // 1.300.000
    ]);
    expect(totals.count).toBe(3);
    expect(totals.subtotal).toBe(19_800_000);
    expect(totals.shipping).toBe(0);
    expect(totals.total).toBe(19_800_000);
  });

  it('membuang baris dengan produk yang sudah tidak ada', () => {
    const totals = cartTotals([
      { productId: 'produk-hilang', qty: 2 },
      { productId: 'front_derailleur-2', qty: 1 },
    ]);
    expect(totals.items).toHaveLength(1);
    expect(totals.subtotal).toBe(650_000);
  });
});

describe('penyimpanan keranjang', () => {
  it('membaca JSON rusak atau bentuk salah sebagai keranjang kosong', () => {
    expect(parseCart(null)).toEqual([]);
    expect(parseCart('bukan json')).toEqual([]);
    expect(parseCart('{"productId":"frame-1"}')).toEqual([]);
    expect(parseCart('[null, 5, "x", {"productId":"tidak-ada","qty":2}, {"productId":"frame-1","qty":"2"}]')).toEqual([]);
  });

  it('membuang produk tak dikenal, membatasi kuantitas, dan menggabungkan duplikat', () => {
    const raw = JSON.stringify([
      { productId: 'frame-1', qty: 100 },
      { productId: 'front_derailleur-2', qty: -3 },
      { productId: 'hilang', qty: 2 },
      { productId: 'front_derailleur-2', qty: 2 },
    ]);
    expect(parseCart(raw)).toEqual([
      { productId: 'frame-1', qty: findProduct('frame-1')!.stock },
      // -3 dibatasi menjadi 1, lalu digabung dengan entri duplikat berisi 2.
      { productId: 'front_derailleur-2', qty: 3 },
    ]);
  });

  it('menulis dan membaca kembali dari localStorage', () => {
    const lines: CartLine[] = [{ productId: 'cassette-1', qty: 3 }];
    writeCart(lines);
    expect(JSON.parse(localStorage.getItem(CART_KEY)!)).toEqual(lines);
    expect(readCart()).toEqual(lines);
  });
});

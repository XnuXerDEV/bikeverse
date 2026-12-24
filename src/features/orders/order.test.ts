import { describe, expect, it } from 'vitest';
import {
  ORDER_ALPHABET,
  ORDER_KEY,
  makeOrderId,
  paymentLabel,
  readOrder,
  saveOrder,
  validateBuyer,
  type Buyer,
  type Order,
} from './order';

const validBuyer: Buyer = {
  name: 'Rina Wijaya',
  email: 'rina@example.com',
  phone: '0812-3456-7890',
  address: 'Jl. Melati No. 12, Bandung',
  city: 'Bandung',
  postalCode: '40123',
  notes: '',
};

describe('makeOrderId', () => {
  it('membentuk BV-YYYYMMDD-XXXXXX dari tanggal lokal dan byte acak', () => {
    const date = new Date(2026, 11, 24); // 24 Desember 2026 waktu lokal
    const bytes = new Uint8Array([0, 1, 2, 3, 4, 5]);
    expect(makeOrderId(date, bytes)).toBe(`BV-20261224-${ORDER_ALPHABET.slice(0, 6)}`);
  });

  it('memakai alfabet tanpa karakter mirip dan selalu berformat benar', () => {
    expect(ORDER_ALPHABET).toHaveLength(32);
    expect(ORDER_ALPHABET).not.toMatch(/[IO01]/);
    for (let i = 0; i < 50; i++) {
      const id = makeOrderId();
      expect(id).toMatch(/^BV-\d{8}-[A-HJ-NP-Z2-9]{6}$/);
    }
  });

  it('menghasilkan kode acak yang berbeda-beda', () => {
    const ids = new Set(Array.from({ length: 50 }, () => makeOrderId(new Date(2026, 0, 1))));
    expect(ids.size).toBeGreaterThan(45);
  });
});

describe('validateBuyer', () => {
  it('lolos untuk data valid', () => {
    expect(validateBuyer(validBuyer, 'transfer')).toEqual({});
  });

  it('menandai field wajib yang kosong', () => {
    const errors = validateBuyer(
      { name: '', email: '', phone: '', address: '', city: '', postalCode: '', notes: '' },
      '',
    );
    expect(errors).toEqual({
      name: 'Nama lengkap wajib diisi.',
      email: 'Email wajib diisi.',
      phone: 'Nomor telepon wajib diisi.',
      address: 'Alamat wajib diisi.',
      city: 'Kota wajib diisi.',
      postalCode: 'Kode pos wajib diisi.',
      payment: 'Pilih metode pembayaran.',
    });
  });

  it('menolak format yang salah', () => {
    const errors = validateBuyer(
      { ...validBuyer, email: 'bukan-email', phone: '12345', address: 'pendek', postalCode: '12ab5' },
      'transfer',
    );
    expect(errors.email).toBe('Format email tidak valid.');
    expect(errors.phone).toBe('Nomor telepon harus 9–15 digit angka.');
    expect(errors.address).toBe('Alamat minimal 10 karakter.');
    expect(errors.postalCode).toBe('Kode pos harus 5 digit angka.');
  });

  it('menerima nomor telepon dengan spasi, tanda hubung, atau +', () => {
    expect(validateBuyer({ ...validBuyer, phone: '+62 812-3456-7890' }, 'cod')).toEqual({});
  });
});

describe('penyimpanan pesanan terakhir', () => {
  const order: Order = {
    id: 'BV-20261224-ABCDEF',
    createdAt: '2026-12-24T08:00:00.000Z',
    buyer: validBuyer,
    payment: 'cod',
    items: [{ productId: 'front_derailleur-2', name: 'Shift M1', price: 650_000, qty: 2 }],
    subtotal: 1_300_000,
    shipping: 50_000,
    total: 1_350_000,
  };

  it('menyimpan dan membaca kembali pesanan dari sessionStorage', () => {
    expect(readOrder()).toBeNull();
    saveOrder(order);
    expect(JSON.parse(sessionStorage.getItem(ORDER_KEY)!)).toEqual(order);
    expect(readOrder()).toEqual(order);
  });

  it('menganggap data rusak sebagai tidak ada pesanan', () => {
    sessionStorage.setItem(ORDER_KEY, '{"id":"x"}');
    expect(readOrder()).toBeNull();
    sessionStorage.setItem(ORDER_KEY, 'rusak');
    expect(readOrder()).toBeNull();
  });

  it('memberi label metode pembayaran', () => {
    expect(paymentLabel('transfer')).toBe('Transfer bank (simulasi)');
    expect(paymentLabel('cod')).toBe('Bayar di tempat (COD)');
    expect(paymentLabel('card')).toBe('Kartu kredit (simulasi)');
  });
});

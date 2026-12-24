import type { FieldErrors } from '../auth/auth';

export type PaymentMethod = 'transfer' | 'cod' | 'card';

export const PAYMENT_METHODS: { id: PaymentMethod; label: string }[] = [
  { id: 'transfer', label: 'Transfer bank (simulasi)' },
  { id: 'cod', label: 'Bayar di tempat (COD)' },
  { id: 'card', label: 'Kartu kredit (simulasi)' },
];

export const paymentLabel = (id: PaymentMethod) => PAYMENT_METHODS.find((m) => m.id === id)?.label ?? id;

export type Buyer = {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  notes: string;
};

export type OrderItem = { productId: string; name: string; price: number; qty: number };

export type Order = {
  id: string;
  createdAt: string;
  buyer: Buyer;
  payment: PaymentMethod;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
};

export const ORDER_KEY = 'bikeverse:last-order:v1';

// Tanpa huruf/angka yang mirip (I, O, 0, 1); panjangnya 32 agar byte acak bisa dipetakan tanpa bias.
export const ORDER_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** Format: BV-YYYYMMDD-XXXXXX (tanggal lokal + 6 karakter acak). */
export function makeOrderId(now: Date = new Date(), bytes?: Uint8Array): string {
  const date = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  const random = bytes ?? crypto.getRandomValues(new Uint8Array(6));
  let code = '';
  for (let i = 0; i < 6; i++) {
    const byte = random[i] ?? 0;
    code += ORDER_ALPHABET[byte % ORDER_ALPHABET.length];
  }
  return `BV-${date}-${code}`;
}

export function validateBuyer(buyer: Buyer, payment: string): FieldErrors {
  const errors: FieldErrors = {};

  const name = buyer.name.trim();
  if (!name) errors.name = 'Nama lengkap wajib diisi.';
  else if (name.length < 2) errors.name = 'Nama minimal 2 karakter.';

  const email = buyer.email.trim();
  if (!email) errors.email = 'Email wajib diisi.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Format email tidak valid.';

  const digits = buyer.phone.replace(/\D/g, '');
  if (!buyer.phone.trim()) errors.phone = 'Nomor telepon wajib diisi.';
  else if (digits.length < 9 || digits.length > 15) errors.phone = 'Nomor telepon harus 9–15 digit angka.';

  const address = buyer.address.trim();
  if (!address) errors.address = 'Alamat wajib diisi.';
  else if (address.length < 10) errors.address = 'Alamat minimal 10 karakter.';

  const city = buyer.city.trim();
  if (!city) errors.city = 'Kota wajib diisi.';
  else if (city.length < 2) errors.city = 'Nama kota terlalu pendek.';

  const postal = buyer.postalCode.trim();
  if (!postal) errors.postalCode = 'Kode pos wajib diisi.';
  else if (!/^\d{5}$/.test(postal)) errors.postalCode = 'Kode pos harus 5 digit angka.';

  if (payment !== 'transfer' && payment !== 'cod' && payment !== 'card') errors.payment = 'Pilih metode pembayaran.';

  return errors;
}

export function saveOrder(order: Order, storage: Storage = sessionStorage) {
  try {
    storage.setItem(ORDER_KEY, JSON.stringify(order));
  } catch {
    // abaikan
  }
}

export function readOrder(storage: Storage = sessionStorage): Order | null {
  try {
    const raw = storage.getItem(ORDER_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as Partial<Order>;
    if (
      typeof data.id !== 'string' ||
      typeof data.createdAt !== 'string' ||
      typeof data.total !== 'number' ||
      typeof data.subtotal !== 'number' ||
      typeof data.shipping !== 'number' ||
      !Array.isArray(data.items) ||
      !data.buyer ||
      typeof data.buyer.name !== 'string' ||
      typeof data.buyer.email !== 'string'
    ) {
      return null;
    }
    return data as Order;
  } catch {
    return null;
  }
}

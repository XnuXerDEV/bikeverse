import { findProduct, type Product } from '../../data/products';

export type CartLine = { productId: string; qty: number };
export type CartItem = { product: Product; qty: number; lineTotal: number };

export const CART_KEY = 'bikeverse:cart:v1';
// Ongkos kirim simulasi: gratis untuk belanja mulai Rp 5 juta.
export const SHIPPING_COST = 50_000;
export const FREE_SHIPPING_MIN = 5_000_000;

export function clampQty(product: Product, qty: number): number {
  if (!Number.isFinite(qty)) return 1;
  return Math.min(product.stock, Math.max(1, Math.floor(qty)));
}

/** Menambah produk; kuantitas dibatasi stok dummy. */
export function addToCart(lines: CartLine[], productId: string, amount = 1): CartLine[] {
  const product = findProduct(productId);
  if (!product) return lines;
  const existing = lines.find((l) => l.productId === productId);
  if (existing) {
    return lines.map((l) => (l.productId === productId ? { ...l, qty: clampQty(product, l.qty + amount) } : l));
  }
  return [...lines, { productId, qty: clampQty(product, amount) }];
}

export function setLineQty(lines: CartLine[], productId: string, qty: number): CartLine[] {
  const product = findProduct(productId);
  if (!product) return lines;
  return lines.map((l) => (l.productId === productId ? { ...l, qty: clampQty(product, qty) } : l));
}

export function removeLine(lines: CartLine[], productId: string): CartLine[] {
  return lines.filter((l) => l.productId !== productId);
}

export function shippingFor(subtotal: number): number {
  return subtotal === 0 || subtotal >= FREE_SHIPPING_MIN ? 0 : SHIPPING_COST;
}

export function cartTotals(lines: CartLine[]) {
  const items: CartItem[] = lines.flatMap((line) => {
    const product = findProduct(line.productId);
    if (!product) return [];
    const qty = clampQty(product, line.qty);
    return [{ product, qty, lineTotal: product.price * qty }];
  });
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const shipping = shippingFor(subtotal);
  const count = items.reduce((sum, item) => sum + item.qty, 0);
  return { items, count, subtotal, shipping, total: subtotal + shipping };
}

/** Membaca isi keranjang dari JSON; entri tidak dikenal atau rusak dibuang. */
export function parseCart(raw: string | null): CartLine[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    const lines: CartLine[] = [];
    for (const entry of data) {
      if (!entry || typeof entry !== 'object') continue;
      const { productId, qty } = entry as Partial<CartLine>;
      if (typeof productId !== 'string' || typeof qty !== 'number') continue;
      const product = findProduct(productId);
      if (!product) continue;
      const existing = lines.find((l) => l.productId === productId);
      if (existing) existing.qty = clampQty(product, existing.qty + qty);
      else lines.push({ productId, qty: clampQty(product, qty) });
    }
    return lines;
  } catch {
    return [];
  }
}

export function readCart(): CartLine[] {
  try {
    return parseCart(localStorage.getItem(CART_KEY));
  } catch {
    return [];
  }
}

export function writeCart(lines: CartLine[]) {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(lines));
  } catch {
    // Penyimpanan penuh atau diblokir: keranjang tetap jalan di memori.
  }
}

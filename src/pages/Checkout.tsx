import { useRef, useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router';
import Field from '../components/ui/Field';
import { useAuth } from '../features/auth/AuthProvider';
import type { FieldErrors } from '../features/auth/auth';
import { useCart } from '../features/cart/CartProvider';
import {
  PAYMENT_METHODS,
  makeOrderId,
  saveOrder,
  validateBuyer,
  type Buyer,
  type Order,
  type PaymentMethod,
} from '../features/orders/order';
import { useTitle } from '../hooks/useTitle';
import { rupiah } from '../utils/format';

const EMPTY_BUYER: Buyer = { name: '', email: '', phone: '', address: '', city: '', postalCode: '', notes: '' };

export default function Checkout() {
  useTitle('Checkout — BIKEVERSE');
  const { user } = useAuth();
  const { items, subtotal, shipping, total, clear } = useCart();
  const navigate = useNavigate();
  const [buyer, setBuyer] = useState<Buyer>(() => ({
    ...EMPTY_BUYER,
    name: user?.name ?? '',
    email: user?.email ?? '',
  }));
  const [payment, setPayment] = useState<PaymentMethod | ''>('transfer');
  const [errors, setErrors] = useState<FieldErrors>({});
  // Setelah pesanan dibuat, keranjang sengaja dikosongkan; guard ini tidak boleh mengalihkan ke beranda.
  const placed = useRef(false);

  if (items.length === 0 && !placed.current) return <Navigate to="/" replace />;

  const set = (field: keyof Buyer) => (value: string) => setBuyer((current) => ({ ...current, [field]: value }));

  const describe = (id: string, errorKey: string, hint?: string) =>
    errors[errorKey] ? `${id}-error` : hint ? `${id}-hint` : undefined;

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validateBuyer(buyer, payment);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }
    const order: Order = {
      id: makeOrderId(),
      createdAt: new Date().toISOString(),
      buyer: {
        name: buyer.name.trim(),
        email: buyer.email.trim().toLowerCase(),
        phone: buyer.phone.trim(),
        address: buyer.address.trim(),
        city: buyer.city.trim(),
        postalCode: buyer.postalCode.trim(),
        notes: buyer.notes.trim(),
      },
      payment: payment as PaymentMethod,
      items: items.map(({ product, qty }) => ({ productId: product.id, name: product.name, price: product.price, qty })),
      subtotal,
      shipping,
      total,
    };
    saveOrder(order);
    placed.current = true;
    clear();
    navigate('/order-success', { replace: true });
  };

  return (
    <section className="px-5 py-10 md:px-10 md:py-14">
      <p className="text-sm font-semibold tracking-widest text-lime uppercase">Checkout simulasi</p>
      <h1 className="wide mt-2 text-3xl font-extrabold tracking-tight md:text-4xl">Data pembeli</h1>
      <p className="mt-3 max-w-2xl text-mute">
        Tidak ada pembayaran atau pengiriman sungguhan. Data di bawah hanya dipakai untuk ringkasan pesanan demo.
      </p>

      <form onSubmit={onSubmit} noValidate className="mt-8 grid gap-8 lg:grid-cols-[1fr_22rem]">
        <div className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="name" label="Nama lengkap" error={errors.name}>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                className="input"
                value={buyer.name}
                onChange={(e) => set('name')(e.target.value)}
                aria-invalid={!!errors.name}
                aria-describedby={describe('name', 'name')}
              />
            </Field>
            <Field id="email" label="Email" error={errors.email}>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                className="input"
                value={buyer.email}
                onChange={(e) => set('email')(e.target.value)}
                aria-invalid={!!errors.email}
                aria-describedby={describe('email', 'email')}
              />
            </Field>
          </div>
          <Field id="phone" label="Nomor telepon" error={errors.phone}>
            <input
              id="phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              className="input"
              value={buyer.phone}
              onChange={(e) => set('phone')(e.target.value)}
              aria-invalid={!!errors.phone}
              aria-describedby={describe('phone', 'phone')}
            />
          </Field>
          <Field id="address" label="Alamat lengkap" error={errors.address}>
            <textarea
              id="address"
              name="address"
              rows={3}
              autoComplete="street-address"
              className="input min-h-24 py-2.5"
              value={buyer.address}
              onChange={(e) => set('address')(e.target.value)}
              aria-invalid={!!errors.address}
              aria-describedby={describe('address', 'address')}
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="city" label="Kota / kabupaten" error={errors.city}>
              <input
                id="city"
                name="city"
                type="text"
                autoComplete="address-level2"
                className="input"
                value={buyer.city}
                onChange={(e) => set('city')(e.target.value)}
                aria-invalid={!!errors.city}
                aria-describedby={describe('city', 'city')}
              />
            </Field>
            <Field id="postalCode" label="Kode pos" error={errors.postalCode}>
              <input
                id="postalCode"
                name="postalCode"
                type="text"
                inputMode="numeric"
                maxLength={5}
                autoComplete="postal-code"
                className="input"
                value={buyer.postalCode}
                onChange={(e) => set('postalCode')(e.target.value)}
                aria-invalid={!!errors.postalCode}
                aria-describedby={describe('postalCode', 'postalCode')}
              />
            </Field>
          </div>

          <fieldset aria-describedby={errors.payment ? 'payment-error' : undefined}>
            <legend className="mb-1.5 text-sm text-mute">Metode pembayaran</legend>
            <div className="flex flex-col gap-2">
              {PAYMENT_METHODS.map((method) => (
                <label
                  key={method.id}
                  className={`flex min-h-11 cursor-pointer items-center gap-3 border px-3 text-sm transition-colors ${
                    payment === method.id ? 'border-lime bg-lime/5' : 'border-line hover:border-mute'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value={method.id}
                    checked={payment === method.id}
                    onChange={() => setPayment(method.id)}
                    className="size-4 accent-lime"
                  />
                  {method.label}
                </label>
              ))}
            </div>
            {errors.payment && (
              <p id="payment-error" className="mt-1.5 text-sm text-red-400">
                {errors.payment}
              </p>
            )}
          </fieldset>

          <Field id="notes" label="Catatan pesanan (opsional)" error={errors.notes}>
            <textarea
              id="notes"
              name="notes"
              rows={2}
              className="input min-h-16 py-2.5"
              value={buyer.notes}
              onChange={(e) => set('notes')(e.target.value)}
            />
          </Field>
        </div>

        <aside className="h-fit border border-line bg-panel p-5 lg:sticky lg:top-6">
          <h2 className="text-lg font-semibold">Ringkasan pesanan</h2>
          <ul className="mt-4 space-y-3 border-b border-line pb-4 text-sm">
            {items.map(({ product, qty, lineTotal }) => (
              <li key={product.id} className="flex justify-between gap-4">
                <span className="text-mute">
                  {product.name} <span className="whitespace-nowrap">× {qty}</span>
                </span>
                <span className="shrink-0">{rupiah(lineTotal)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-mute">Subtotal</dt>
              <dd>{rupiah(subtotal)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-mute">Ongkos kirim</dt>
              <dd>{shipping === 0 ? 'Gratis' : rupiah(shipping)}</dd>
            </div>
          </dl>
          <div className="mt-4 flex justify-between gap-4 border-t border-line pt-4 text-lg font-bold">
            <span>Total</span>
            <span className="text-lime">{rupiah(total)}</span>
          </div>
          <button type="submit" className="btn-primary mt-5 w-full">
            Buat pesanan (simulasi)
          </button>
          <p className="mt-3 text-xs text-mute">Keranjang dikosongkan setelah pesanan berhasil dibuat.</p>
        </aside>
      </form>
    </section>
  );
}

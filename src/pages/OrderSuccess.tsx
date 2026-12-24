import { useMemo } from 'react';
import { Link, Navigate } from 'react-router';
import { CheckIcon } from '../components/ui/icons';
import { paymentLabel, readOrder } from '../features/orders/order';
import { useTitle } from '../hooks/useTitle';
import { formatDateTime, rupiah } from '../utils/format';

export default function OrderSuccess() {
  useTitle('Pesanan berhasil — BIKEVERSE');
  const order = useMemo(() => readOrder(), []);

  if (!order) return <Navigate to="/" replace />;

  const { buyer } = order;

  return (
    <section className="px-5 py-10 md:px-10 md:py-16">
      <div className="mx-auto max-w-3xl">
        <p className="inline-flex items-center gap-2 border border-lime/60 bg-lime/10 px-3 py-1 text-sm text-lime">
          <CheckIcon className="size-4" /> Pesanan berhasil dibuat
        </p>
        <h1 className="wide mt-4 text-3xl font-extrabold tracking-tight md:text-4xl">Terima kasih, {buyer.name}!</h1>
        <p className="mt-3 text-mute">
          Pesanan simulasi dengan nomor <strong className="text-chalk">{order.id}</strong> sudah tercatat. Tidak ada
          pembayaran atau pengiriman sungguhan.
        </p>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="border border-line bg-panel p-5">
            <h2 className="text-sm font-semibold tracking-widest text-mute uppercase">Data pembeli</h2>
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
              <dt className="text-mute">Nama</dt>
              <dd>{buyer.name}</dd>
              <dt className="text-mute">Email</dt>
              <dd className="break-all">{buyer.email}</dd>
              <dt className="text-mute">Telepon</dt>
              <dd>{buyer.phone}</dd>
              <dt className="text-mute">Alamat</dt>
              <dd>{buyer.address}</dd>
              <dt className="text-mute">Kota</dt>
              <dd>
                {buyer.city} {buyer.postalCode}
              </dd>
              {buyer.notes && (
                <>
                  <dt className="text-mute">Catatan</dt>
                  <dd>{buyer.notes}</dd>
                </>
              )}
            </dl>
          </div>
          <div className="border border-line bg-panel p-5">
            <h2 className="text-sm font-semibold tracking-widest text-mute uppercase">Pembayaran</h2>
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
              <dt className="text-mute">Nomor pesanan</dt>
              <dd className="font-semibold">{order.id}</dd>
              <dt className="text-mute">Tanggal</dt>
              <dd>{formatDateTime(order.createdAt)}</dd>
              <dt className="text-mute">Metode</dt>
              <dd>{paymentLabel(order.payment)}</dd>
              <dt className="text-mute">Status</dt>
              <dd className="text-lime">Simulasi berhasil</dd>
            </dl>
          </div>
        </div>

        <div className="mt-6 border border-line bg-panel p-5">
          <h2 className="text-sm font-semibold tracking-widest text-mute uppercase">Rincian pesanan</h2>
          <ul className="mt-4 space-y-3 border-b border-line pb-4 text-sm">
            {order.items.map((item) => (
              <li key={item.productId} className="flex justify-between gap-4">
                <span>
                  {item.name} <span className="text-mute">× {item.qty}</span>
                </span>
                <span className="shrink-0">{rupiah(item.price * item.qty)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-mute">Subtotal</dt>
              <dd>{rupiah(order.subtotal)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-mute">Ongkos kirim</dt>
              <dd>{order.shipping === 0 ? 'Gratis' : rupiah(order.shipping)}</dd>
            </div>
          </dl>
          <div className="mt-4 flex justify-between gap-4 border-t border-line pt-4 text-lg font-bold">
            <span>Total</span>
            <span className="text-lime">{rupiah(order.total)}</span>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/marketplace" className="btn-primary">
            Belanja lagi
          </Link>
          <Link to="/" className="btn-ghost">
            Kembali ke beranda
          </Link>
        </div>
      </div>
    </section>
  );
}

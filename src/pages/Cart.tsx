import { Link } from 'react-router';
import QuantityStepper from '../components/ui/QuantityStepper';
import { CartIcon, TrashIcon } from '../components/ui/icons';
import { categoryName } from '../data/products';
import { FREE_SHIPPING_MIN } from '../features/cart/cart';
import { useCart } from '../features/cart/CartProvider';
import { useTitle } from '../hooks/useTitle';
import { rupiah } from '../utils/format';

export default function Cart() {
  useTitle('Keranjang — BIKEVERSE');
  const { items, count, subtotal, shipping, total, setQty, remove } = useCart();

  if (items.length === 0) {
    return (
      <section className="px-5 py-20 text-center md:px-10">
        <CartIcon className="mx-auto size-12 text-mute" />
        <h1 className="wide mt-4 text-3xl font-extrabold tracking-tight md:text-4xl">Keranjang masih kosong</h1>
        <p className="mx-auto mt-3 max-w-md text-mute">
          Tambahkan spare part dari marketplace atau dari katalog komponen di beranda.
        </p>
        <Link to="/marketplace" className="btn-primary mt-8">
          Lihat marketplace
        </Link>
      </section>
    );
  }

  return (
    <section className="px-5 py-10 md:px-10 md:py-14">
      <h1 className="wide text-3xl font-extrabold tracking-tight md:text-4xl">Keranjang</h1>
      <p className="mt-2 text-mute">{count} item dalam keranjang</p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_22rem]">
        <ul className="border-t border-line">
          {items.map(({ product, qty, lineTotal }) => (
            <li key={product.id} className="flex flex-col gap-4 border-b border-line py-5 sm:flex-row">
              <Link to={`/product/${product.id}`} className="w-28 shrink-0 self-start border border-line">
                <img src={product.images[0]} alt={product.name} className="aspect-square w-full object-cover" />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className="text-lg font-semibold">
                    <Link to={`/product/${product.id}`} className="hover:text-lime">
                      {product.name}
                    </Link>
                  </h2>
                  <p className="text-sm text-mute">
                    {categoryName(product.category)} · {rupiah(product.price)} / unit
                  </p>
                  <p className="mt-2 font-semibold text-lime">{rupiah(lineTotal)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <QuantityStepper
                    value={qty}
                    max={product.stock}
                    onChange={(value) => setQty(product.id, value)}
                    label={`Jumlah ${product.name}`}
                  />
                  <button
                    type="button"
                    aria-label={`Hapus ${product.name} dari keranjang`}
                    onClick={() => remove(product.id)}
                    className="grid size-11 place-items-center border border-line text-mute hover:border-red-400 hover:text-red-400"
                  >
                    <TrashIcon className="size-5" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <aside className="h-fit border border-line bg-panel p-5 lg:sticky lg:top-6">
          <h2 className="text-lg font-semibold">Ringkasan belanja</h2>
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
          {shipping > 0 && (
            <p className="mt-2 text-xs text-mute">Gratis ongkir untuk belanja mulai {rupiah(FREE_SHIPPING_MIN)}.</p>
          )}
          <div className="mt-4 flex justify-between gap-4 border-t border-line pt-4 text-lg font-bold">
            <span>Total</span>
            <span className="text-lime">{rupiah(total)}</span>
          </div>
          <Link to="/checkout" className="btn-primary mt-5 w-full">
            Lanjut ke checkout
          </Link>
          <Link to="/marketplace" className="btn-ghost mt-3 w-full">
            Lanjut belanja
          </Link>
        </aside>
      </div>
    </section>
  );
}

import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import ProductCard from '../components/ui/ProductCard';
import QuantityStepper from '../components/ui/QuantityStepper';
import { ArrowLeftIcon } from '../components/ui/icons';
import { bicycleParts } from '../data/bicycle-parts';
import { categoryName, findProduct, products } from '../data/products';
import { useCart } from '../features/cart/CartProvider';
import { useTitle } from '../hooks/useTitle';
import { rupiah } from '../utils/format';

export default function ProductDetail() {
  const { id } = useParams();
  const product = findProduct(id ?? '');
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [view, setView] = useState(0);
  const [added, setAdded] = useState(false);

  useTitle(product ? `${product.name} — BIKEVERSE` : 'Produk tidak ditemukan — BIKEVERSE');

  useEffect(() => {
    setQty(1);
    setView(0);
    setAdded(false);
  }, [id]);

  if (!product) {
    return (
      <section className="px-5 py-20 md:px-10">
        <p className="wide text-5xl font-extrabold text-lime">404</p>
        <h1 className="wide mt-3 text-3xl font-extrabold tracking-tight md:text-4xl">Produk tidak ditemukan</h1>
        <p className="mt-3 max-w-md text-mute">
          Produk dengan ID itu tidak ada di katalog. Mungkin tautannya salah atau produk sudah tidak tersedia.
        </p>
        <Link to="/marketplace" className="btn-primary mt-8">
          Lihat marketplace
        </Link>
      </section>
    );
  }

  const part = bicycleParts.find((p) => p.id === product.partId);
  const related = [
    ...products.filter((p) => p.partId === product.partId && p.id !== product.id),
    ...products.filter((p) => p.category === product.category && p.partId !== product.partId),
  ].slice(0, 4);

  const addToCart = () => {
    add(product.id, qty);
    setAdded(true);
  };

  return (
    <section className="px-5 py-8 md:px-10 md:py-12">
      <Link to="/marketplace" className="inline-flex min-h-11 items-center gap-2 text-sm text-mute hover:text-lime">
        <ArrowLeftIcon className="size-4" /> Kembali ke marketplace
      </Link>

      <div className="mt-4 grid gap-8 lg:grid-cols-2 lg:gap-12">
        <div>
          <div className="aspect-square overflow-hidden border border-line bg-asphalt">
            <img
              src={product.images[view]}
              alt={`${product.name} tampilan ${view + 1}`}
              className="size-full object-cover"
            />
          </div>
          <div className="mt-3 flex gap-3">
            {product.images.map((image, index) => (
              <button
                key={image}
                type="button"
                onClick={() => setView(index)}
                aria-label={`Tampilan ${index + 1} ${product.name}`}
                aria-pressed={view === index}
                className={`size-20 border transition-colors ${view === index ? 'border-lime' : 'border-line hover:border-mute'}`}
              >
                <img src={image} alt="" className="size-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex flex-wrap gap-2 text-xs font-semibold tracking-wide uppercase">
            <span className="border border-line px-2.5 py-1 text-mute">{categoryName(product.category)}</span>
            {part && <span className="border border-line px-2.5 py-1 text-mute">Komponen: {part.name}</span>}
          </div>
          <h1 className="wide mt-4 text-3xl font-extrabold tracking-tight md:text-4xl">{product.name}</h1>
          <p className="mt-3 text-3xl font-bold text-lime">{rupiah(product.price)}</p>
          <p className="mt-2 text-sm text-mute">
            Ketersediaan:{' '}
            <span className={product.stock > 0 ? 'text-chalk' : 'text-red-400'}>
              {product.stock > 0 ? `tersedia ${product.stock} unit` : 'habis'}
            </span>
          </p>
          <p className="mt-5 leading-relaxed text-chalk/90">{product.description}</p>

          <div className="mt-6 border-t border-line pt-5">
            <h2 className="text-sm font-semibold tracking-widest text-mute uppercase">Spesifikasi</h2>
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
              {Object.entries(product.specs).map(([key, value]) => (
                <div key={key} className="contents">
                  <dt className="text-mute">{key}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <QuantityStepper value={qty} max={product.stock} onChange={setQty} label="Jumlah yang ditambahkan" />
            <button
              type="button"
              onClick={addToCart}
              disabled={product.stock === 0}
              className="btn-primary min-w-52 flex-1 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Tambah ke keranjang
            </button>
          </div>
          <div aria-live="polite" className="mt-3 min-h-6 text-sm">
            {added && (
              <p className="text-lime">
                Ditambahkan ke keranjang.{' '}
                <Link to="/cart" className="underline">
                  Lihat keranjang
                </Link>
              </p>
            )}
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <div className="mt-14 border-t border-line pt-8">
          <h2 className="wide text-2xl font-bold">Produk terkait</h2>
          <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

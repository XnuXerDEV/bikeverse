import { useMemo } from 'react';
import { useSearchParams } from 'react-router';
import ProductCard from '../components/ui/ProductCard';
import { SearchIcon } from '../components/ui/icons';
import { bicycleParts } from '../data/bicycle-parts';
import { categories, products } from '../data/products';
import { PRICE_RANGES, filterProducts, priceRange, type SortOrder } from '../features/catalog/filter';
import { useTitle } from '../hooks/useTitle';

const chip = (active: boolean) =>
  `min-h-11 border px-4 text-sm font-semibold transition-colors ${
    active ? 'border-lime bg-lime text-asphalt' : 'border-line text-mute hover:border-lime hover:text-chalk'
  }`;

export default function Marketplace() {
  useTitle('Marketplace — BIKEVERSE');
  const [params, setParams] = useSearchParams();

  const q = params.get('q') ?? '';
  const rawKategori = params.get('kategori') ?? '';
  const kategori = categories.some((c) => c.id === rawKategori) ? rawKategori : '';
  const rawPart = params.get('part') ?? '';
  const part = bicycleParts.some((p) => p.id === rawPart) ? rawPart : '';
  const range = priceRange(params.get('harga'));
  const harga = range?.id ?? '';
  const rawUrut = params.get('urut');
  const urut: SortOrder = rawUrut === 'termurah' || rawUrut === 'termahal' ? rawUrut : 'default';

  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(patch)) {
      if (value === null || value === '') next.delete(key);
      else next.set(key, value);
    }
    setParams(next, { replace: true });
  };

  const filtered = useMemo(
    () => filterProducts(products, { q, kategori, part, min: range?.min, max: range?.max, urut }),
    [q, kategori, part, range, urut],
  );

  const partName = bicycleParts.find((p) => p.id === part)?.name;
  const hasFilter = Boolean(q || kategori || part || harga || urut !== 'default');
  const reset = () => setParams({}, { replace: true });

  return (
    <section className="px-5 py-10 md:px-10 md:py-14">
      <header className="max-w-2xl">
        <p className="text-sm font-semibold tracking-widest text-lime uppercase">Marketplace</p>
        <h1 className="wide mt-2 text-3xl font-extrabold tracking-tight md:text-4xl">Spare part road bike</h1>
        <p className="mt-3 text-mute">
          Katalog suku cadang untuk road bike yang ada di model 3D. Semua produk dan harga bersifat fiktif untuk demo.
        </p>
      </header>

      <div className="mt-8 flex flex-col gap-4 border-y border-line py-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
          <label className="flex-1">
            <span className="mb-1.5 block text-sm text-mute">Cari produk</span>
            <span className="relative block">
              <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-mute" />
              <input
                type="search"
                value={q}
                onChange={(e) => update({ q: e.target.value })}
                placeholder="Cari nama produk…"
                className="input pl-10"
              />
            </span>
          </label>
          <label className="lg:w-52">
            <span className="mb-1.5 block text-sm text-mute">Rentang harga</span>
            <select value={harga} onChange={(e) => update({ harga: e.target.value })} className="input">
              <option value="">Semua harga</option>
              {PRICE_RANGES.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
          </label>
          <label className="lg:w-52">
            <span className="mb-1.5 block text-sm text-mute">Urutkan</span>
            <select
              value={urut}
              onChange={(e) => update({ urut: e.target.value === 'default' ? null : e.target.value })}
              className="input"
            >
              <option value="default">Default</option>
              <option value="termurah">Harga termurah</option>
              <option value="termahal">Harga termahal</option>
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter kategori">
          <button type="button" aria-pressed={!kategori} onClick={() => update({ kategori: null })} className={chip(!kategori)}>
            Semua
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={kategori === c.id}
              onClick={() => update({ kategori: kategori === c.id ? null : c.id })}
              className={chip(kategori === c.id)}
            >
              {c.name}
            </button>
          ))}
        </div>

        {(partName || hasFilter) && (
          <div className="flex flex-wrap items-center gap-4 text-sm text-mute">
            {partName && (
              <span className="inline-flex items-center gap-2 border border-lime/60 bg-lime/10 px-3 py-1 text-chalk">
                Komponen: <strong className="font-semibold">{partName}</strong>
                <button
                  type="button"
                  aria-label={`Hapus filter komponen ${partName}`}
                  onClick={() => update({ part: null })}
                  className="min-h-8 px-1 text-base text-lime hover:text-chalk"
                >
                  ×
                </button>
              </span>
            )}
            {hasFilter && (
              <button type="button" onClick={reset} className="min-h-11 underline hover:text-lime">
                Hapus semua filter
              </button>
            )}
          </div>
        )}
      </div>

      <p className="mt-6 text-sm text-mute" role="status">
        Menampilkan {filtered.length} dari {products.length} produk
      </p>

      {filtered.length > 0 ? (
        <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <div className="mt-4 border border-dashed border-line px-6 py-16 text-center">
          <h2 className="text-xl font-semibold">Tidak ada produk yang cocok</h2>
          <p className="mt-2 text-mute">Coba ubah kata kunci, kategori, atau rentang harga.</p>
          <button type="button" onClick={reset} className="btn-primary mt-6">
            Hapus semua filter
          </button>
        </div>
      )}
    </section>
  );
}

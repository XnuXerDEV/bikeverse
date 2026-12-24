import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { bicycleParts } from '../data/bicycle-parts';
import { products } from '../data/products';
import { rupiah } from '../utils/format';

export type Side = 'left' | 'right';

/** Selalu terpasang supaya animasi keluar ikut berjalan; isi terakhir disimpan saat ditutup. */
export default function CatalogPanel({ partId, side, onClose }: { partId: string | null; side: Side; onClose: () => void }) {
  const [shown, setShown] = useState(partId);
  useEffect(() => {
    if (partId) setShown(partId);
  }, [partId]);
  const part = bicycleParts.find((p) => p.id === (partId ?? shown));
  const open = partId !== null;
  const place = side === 'left' ? 'lg:left-5 lg:right-auto' : 'lg:right-5 lg:left-auto';
  const hidden = side === 'left' ? 'lg:-translate-x-[110%]' : 'lg:translate-x-[110%]';

  return (
    <aside
      aria-live="polite"
      inert={!open}
      className={`absolute inset-x-3 bottom-3 z-10 h-[46dvh] overflow-y-auto border border-line bg-panel/95 p-5 transition-[translate,opacity,visibility] duration-500 ease-out motion-reduce:transition-none lg:top-24 lg:bottom-20 lg:h-auto lg:w-[min(22rem,30vw)] ${place} ${open ? 'visible translate-x-0 translate-y-0 opacity-100' : `invisible translate-y-full opacity-0 lg:translate-y-0 ${hidden}`}`}
    >
      {part && (
        <div key={part.id} className="rise">
          <button aria-label="Tutup katalog" onClick={onClose} className="absolute top-2 right-2 size-11 text-2xl hover:text-lime">
            ×
          </button>
          <h2 className="wide pr-10 text-2xl font-bold">{part.name}</h2>
          <p className="mt-2 text-mute">{part.info}</p>
          {products
            .filter((p) => p.partId === part.id)
            .map((p) => (
              <article key={p.id} className="mt-4 flex gap-3 border-t border-line pt-4">
                <Link
                  to={`/product/${p.id}`}
                  tabIndex={-1}
                  aria-hidden="true"
                  className="h-fit shrink-0 border border-line"
                >
                  <img src={p.images[0]} alt="" className="size-16 object-cover" />
                </Link>
                <div className="min-w-0 flex-1">
                  <h3 className="text-lg font-semibold">
                    <Link to={`/product/${p.id}`} className="hover:text-lime">
                      {p.name}
                    </Link>
                  </h3>
                  <p className="font-semibold text-lime">{rupiah(p.price)}</p>
                  <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-3 text-sm">
                    {Object.entries(p.specs).map(([k, v]) => (
                      <div key={k} className="contents">
                        <dt className="text-mute">{k}</dt>
                        <dd>{v}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </article>
            ))}
          <Link to={`/marketplace?part=${part.id}`} className="btn-primary mt-5 w-full">
            Lihat spare part {part.name.toLowerCase()}
          </Link>
          <p className="mt-3 text-sm text-mute">Produk fiktif untuk demo.</p>
        </div>
      )}
    </aside>
  );
}

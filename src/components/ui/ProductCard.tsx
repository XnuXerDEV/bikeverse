import { Link } from 'react-router';
import { categoryName, type Product } from '../../data/products';
import { rupiah } from '../../utils/format';

export default function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      to={`/product/${product.id}`}
      className="group flex flex-col border border-line bg-panel transition-colors hover:border-lime/70"
    >
      <div className="relative aspect-square overflow-hidden border-b border-line bg-asphalt">
        <img
          src={product.images[0]}
          alt={product.name}
          loading="lazy"
          className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:transition-none"
        />
        <span className="absolute top-3 left-3 border border-line bg-asphalt/85 px-2 py-0.5 text-xs font-semibold text-mute">
          {categoryName(product.category)}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3 sm:p-4">
        <h3 className="text-sm leading-snug font-semibold group-hover:text-lime sm:text-base">{product.name}</h3>
        <p className="text-base font-bold text-lime sm:text-lg">{rupiah(product.price)}</p>
      </div>
    </Link>
  );
}

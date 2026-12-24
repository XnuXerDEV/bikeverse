import type { Product } from '../../data/products';

export type SortOrder = 'default' | 'termurah' | 'termahal';

export type PriceRange = { id: string; label: string; min?: number; max?: number };

// Batas memakai perbandingan inklusif (>= min dan <= max).
export const PRICE_RANGES: PriceRange[] = [
  { id: 'di-bawah-2', label: 'Di bawah Rp 2 juta', max: 2_000_000 },
  { id: '2-5', label: 'Rp 2 – 5 juta', min: 2_000_000, max: 5_000_000 },
  { id: '5-10', label: 'Rp 5 – 10 juta', min: 5_000_000, max: 10_000_000 },
  { id: 'di-atas-10', label: 'Di atas Rp 10 juta', min: 10_000_000 },
];

export function priceRange(id: string | null | undefined): PriceRange | undefined {
  return PRICE_RANGES.find((r) => r.id === id);
}

export type CatalogQuery = {
  q?: string;
  kategori?: string;
  part?: string;
  min?: number;
  max?: number;
  urut?: SortOrder;
};

export function filterProducts(list: Product[], query: CatalogQuery): Product[] {
  const q = query.q?.trim().toLowerCase() ?? '';
  const result = list.filter((p) => {
    if (q && !p.name.toLowerCase().includes(q)) return false;
    if (query.kategori && p.category !== query.kategori) return false;
    if (query.part && p.partId !== query.part) return false;
    if (query.min !== undefined && p.price < query.min) return false;
    if (query.max !== undefined && p.price > query.max) return false;
    return true;
  });
  if (query.urut === 'termurah') result.sort((a, b) => a.price - b.price);
  else if (query.urut === 'termahal') result.sort((a, b) => b.price - a.price);
  return result;
}

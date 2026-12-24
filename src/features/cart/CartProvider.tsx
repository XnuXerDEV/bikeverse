import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { addToCart, cartTotals, readCart, removeLine, setLineQty, writeCart, type CartLine } from './cart';

type CartContextValue = {
  lines: CartLine[];
  add: (productId: string, qty?: number) => void;
  setQty: (productId: string, qty: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
} & ReturnType<typeof cartTotals>;

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>(readCart);

  useEffect(() => {
    writeCart(lines);
  }, [lines]);

  const add = useCallback((productId: string, qty = 1) => setLines((current) => addToCart(current, productId, qty)), []);
  const setQty = useCallback((productId: string, qty: number) => setLines((current) => setLineQty(current, productId, qty)), []);
  const remove = useCallback((productId: string) => setLines((current) => removeLine(current, productId)), []);
  const clear = useCallback(() => setLines([]), []);

  const totals = useMemo(() => cartTotals(lines), [lines]);
  const value = useMemo<CartContextValue>(
    () => ({ lines, add, setQty, remove, clear, ...totals }),
    [lines, add, setQty, remove, clear, totals],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart harus dipakai di dalam CartProvider');
  return context;
}

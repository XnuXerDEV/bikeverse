import { useSyncExternalStore } from 'react';

// Status kecil lintas komponen: apakah bar "Pilih Komponen" di bawah navbar perlu tampil.
let visible = false;
const listeners = new Set<() => void>();

export function setExploreBar(next: boolean) {
  if (visible === next) return;
  visible = next;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useExploreBar() {
  return useSyncExternalStore(subscribe, () => visible);
}

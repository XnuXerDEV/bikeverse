import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// jsdom belum mengimplementasikan scrollTo; Layout memanggilnya tiap pindah halaman.
Object.defineProperty(window, 'scrollTo', { value: () => {}, writable: true });

// matchMedia jsdom tidak mengevaluasi hover/pointer secara wajar; tes mengatur sendiri bila perlu.
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  configurable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }),
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  sessionStorage.clear();
});

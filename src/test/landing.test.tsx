import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { products } from '../data/products';
import Home from '../pages/Home';

// Canvas 3D tidak relevan untuk tes struktur landing page.
vi.mock('../features/bicycle-3d/ExploreCanvas', () => ({ default: () => <div data-testid="canvas" /> }));

function renderHome() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Home />
    </MemoryRouter>,
  );
}

const marketSection = () => document.getElementById('marketplace-heading')!.closest('section')!;

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('landing page: transisi explore ke marketplace', () => {
  it('menampilkan judul hero, kartu marketplace satu baris, dan tautan Lihat semua', () => {
    renderHome();

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Bike\s*Better\./);
    expect(screen.getByRole('heading', { level: 2, name: /Spare Part Pilihan/i, hidden: true })).toBeInTheDocument();

    const market = marketSection();
    expect(market).toHaveAttribute('aria-hidden', 'true');
    expect(market).toHaveAttribute('inert');

    const allLink = screen.getByRole('link', { name: 'Lihat semua', hidden: true });
    expect(allLink).toHaveAttribute('href', '/marketplace');

    const productLinks = [...market.querySelectorAll('a[href^="/product/"]')];
    expect(productLinks).toHaveLength(products.length);
    expect(productLinks[0]).toHaveAttribute('href', `/product/${products[0].id}`);
    expect(productLinks.at(-1)).toHaveAttribute('href', `/product/${products.at(-1)!.id}`);
  });

  it('di layar sentuh memakai baris kartu yang bisa diusap dan track lebih pendek', () => {
    const { container } = renderHome();
    const section = container.querySelector('section')!;
    expect(section.style.height).toBe('560vh');
    expect(screen.getByText(/Geser kartu produk dengan jari/)).toBeInTheDocument();
  });

  it('di perangkat mouse kartu digeser oleh scroll vertikal', () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query.includes('hover: hover'),
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }));
    const { container } = renderHome();
    const section = container.querySelector('section')!;
    expect(section.style.height).toBe('900vh');
    expect(screen.getByText(/Gulir untuk menggeser kartu produk/)).toBeInTheDocument();
  });
});

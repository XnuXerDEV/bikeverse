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

  it('semua perangkat menggeser kartu lewat scroll, termasuk layar sentuh', () => {
    const { container } = renderHome();
    expect(container.querySelector('section')!.style.height).toBe('900vh');
    expect(screen.getByText(/Gulir atau usap untuk menggeser/)).toBeInTheDocument();
  });
});

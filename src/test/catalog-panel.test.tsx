import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import CatalogPanel from '../components/CatalogPanel';

function renderPanel(partId: string | null) {
  const onClose = vi.fn();
  const view = render(
    <MemoryRouter>
      <CatalogPanel partId={partId} side="right" onClose={onClose} />
    </MemoryRouter>,
  );
  return { ...view, onClose };
}

describe('CatalogPanel (katalog komponen)', () => {
  it('menampilkan produk komponen dengan tautan detail dan tautan ke marketplace terfilter', () => {
    renderPanel('front_derailleur');
    const panel = screen.getByRole('complementary');

    expect(within(panel).getByRole('heading', { level: 2, name: 'Front derailleur' })).toBeInTheDocument();
    expect(within(panel).getByText('Produk fiktif untuk demo.')).toBeInTheDocument();

    const productLinks = within(panel)
      .getAllByRole('link')
      .filter((a) => a.getAttribute('href')?.startsWith('/product/'));
    expect(productLinks.map((a) => a.getAttribute('href'))).toEqual([
      '/product/front_derailleur-1',
      '/product/front_derailleur-2',
    ]);
    expect(within(panel).getByRole('heading', { level: 3, name: 'Shift E2' })).toBeInTheDocument();
    expect(within(panel).getByRole('heading', { level: 3, name: 'Shift M1' })).toBeInTheDocument();
    expect(within(panel).getByText('Rp 3.200.000')).toBeInTheDocument();
    expect(within(panel).getByText('Rp 650.000')).toBeInTheDocument();

    const marketLink = within(panel).getByRole('link', { name: 'Lihat spare part front derailleur' });
    expect(marketLink).toHaveAttribute('href', '/marketplace?part=front_derailleur');

    const thumbs = [...panel.querySelectorAll('img')];
    expect(thumbs.map((img) => img.getAttribute('src'))).toEqual([
      '/images/products/front_derailleur-1.png',
      '/images/products/front_derailleur-2.png',
    ]);

    const closed = screen.getByRole('complementary');
    expect(closed).not.toHaveAttribute('inert');
  });

  it('panel tertutup tetap tanpa isi yang bisa diakses dan tombol tutup memanggil onClose', async () => {
    const user = userEvent.setup();
    const { onClose, rerender } = renderPanel('rear_derailleur');

    await user.click(screen.getByRole('button', { name: 'Tutup katalog' }));
    expect(onClose).toHaveBeenCalledTimes(1);

    rerender(
      <MemoryRouter>
        <CatalogPanel partId={null} side="right" onClose={onClose} />
      </MemoryRouter>,
    );
    const panel = screen.getByRole('complementary');
    expect(panel).toHaveAttribute('inert');
    // Isi terakhir dipertahankan (untuk animasi keluar), tapi tidak bisa dijangkau karena inert.
    expect(within(panel).getByRole('link', { name: /Lihat spare part/, hidden: true })).toHaveAttribute(
      'href',
      '/marketplace?part=rear_derailleur',
    );
  });
});

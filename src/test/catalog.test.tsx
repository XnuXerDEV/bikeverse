import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import App from '../App';
import { AuthProvider } from '../features/auth/AuthProvider';
import { CartProvider } from '../features/cart/CartProvider';

// Beranda memuat WebGL/GSAP yang tidak relevan untuk tes alur belanja.
vi.mock('../pages/Home', () => ({ default: () => <h1>Beranda tiruan</h1> }));

function renderApp(initial = '/') {
  return render(
    <MemoryRouter initialEntries={[initial]}>
      <AuthProvider>
        <CartProvider>
          <App />
        </CartProvider>
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe('marketplace', () => {
  it('menampilkan 20 produk dan mencari berdasarkan nama', async () => {
    const user = userEvent.setup();
    renderApp('/marketplace');

    expect(screen.getByRole('heading', { level: 1, name: 'Spare part road bike' })).toBeInTheDocument();
    expect(screen.getByText('Menampilkan 20 dari 20 produk')).toBeInTheDocument();

    const search = screen.getByLabelText('Cari produk');
    await user.type(search, 'vortex');
    expect(screen.getByText('Menampilkan 2 dari 20 produk')).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
      'Vortex 50 Depan',
      'Vortex 60 Belakang',
    ]);

    await user.clear(search);
    await user.type(search, 'tidak ada');
    expect(screen.getByText('Menampilkan 0 dari 20 produk')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Tidak ada produk yang cocok' })).toBeInTheDocument();

    await user.click(screen.getAllByRole('button', { name: 'Hapus semua filter' }).at(-1)!);
    expect(screen.getByText('Menampilkan 20 dari 20 produk')).toBeInTheDocument();
    expect(screen.getByLabelText('Cari produk')).toHaveValue('');
  });

  it('memfilter kategori dan bisa dinyalakan/dimatikan', async () => {
    const user = userEvent.setup();
    renderApp('/marketplace');
    const group = screen.getByRole('group', { name: 'Filter kategori' });

    await user.click(within(group).getByRole('button', { name: 'Roda' }));
    expect(screen.getByText('Menampilkan 4 dari 20 produk')).toBeInTheDocument();
    expect(within(group).getByRole('button', { name: 'Roda' })).toHaveAttribute('aria-pressed', 'true');

    await user.click(within(group).getByRole('button', { name: 'Drivetrain' }));
    expect(screen.getByText('Menampilkan 8 dari 20 produk')).toBeInTheDocument();
    expect(within(group).getByRole('button', { name: 'Roda' })).toHaveAttribute('aria-pressed', 'false');

    await user.click(within(group).getByRole('button', { name: 'Drivetrain' }));
    expect(screen.getByText('Menampilkan 20 dari 20 produk')).toBeInTheDocument();
  });

  it('memfilter rentang harga dan mengurutkan termurah/termahal', async () => {
    const user = userEvent.setup();
    renderApp('/marketplace');

    await user.selectOptions(screen.getByLabelText('Rentang harga'), 'Di bawah Rp 2 juta');
    expect(screen.getByText('Menampilkan 5 dari 20 produk')).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Rentang harga'), 'Di atas Rp 10 juta');
    expect(screen.getByText('Menampilkan 1 dari 20 produk')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Aero R7' })).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Rentang harga'), 'Semua harga');
    expect(screen.getByText('Menampilkan 20 dari 20 produk')).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Urutkan'), 'termurah');
    expect(screen.getAllByRole('heading', { level: 3 })[0]).toHaveTextContent('Shift M1');

    await user.selectOptions(screen.getByLabelText('Urutkan'), 'termahal');
    expect(screen.getAllByRole('heading', { level: 3 })[0]).toHaveTextContent('Aero R7');
  });

  it('menampilkan filter komponen dari parameter part (tautan dari katalog)', async () => {
    const user = userEvent.setup();
    renderApp('/marketplace?part=front_derailleur');

    expect(screen.getByText('Menampilkan 2 dari 20 produk')).toBeInTheDocument();
    expect(screen.getByText('Front derailleur')).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(['Shift E2', 'Shift M1']);

    await user.click(screen.getByRole('button', { name: 'Hapus filter komponen Front derailleur' }));
    expect(screen.getByText('Menampilkan 20 dari 20 produk')).toBeInTheDocument();
  });
});

describe('detail produk', () => {
  it('menampilkan informasi lengkap, galeri, produk terkait, dan menangani ID tidak dikenal', async () => {
    const user = userEvent.setup();
    const { unmount } = renderApp('/product/front_derailleur-2');

    expect(screen.getByRole('heading', { level: 1, name: 'Shift M1' })).toBeInTheDocument();
    expect(screen.getAllByText('Drivetrain').length).toBeGreaterThan(0);
    expect(screen.getByText('Komponen: Front derailleur')).toBeInTheDocument();
    expect(screen.getByText(/tersedia 20 unit/)).toBeInTheDocument();
    expect(screen.getByText('2×11')).toBeInTheDocument();
    expect(screen.getByText('Klem 34,9 mm')).toBeInTheDocument();
    expect(screen.getByText('Mekanik')).toBeInTheDocument();
    expect(screen.getByText(/Front derailleur mekanik 2×11/)).toBeInTheDocument();

    expect(screen.getByRole('img', { name: 'Shift M1 tampilan 1' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Tampilan 2 Shift M1' }));
    expect(screen.getByRole('img', { name: 'Shift M1 tampilan 2' })).toBeInTheDocument();

    expect(screen.getByRole('heading', { level: 2, name: 'Produk terkait' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Shift E2/ })).toBeInTheDocument();
    unmount();

    renderApp('/product/tidak-ada');
    expect(screen.getByRole('heading', { level: 1, name: 'Produk tidak ditemukan' })).toBeInTheDocument();
  });
});

describe('keranjang', () => {
  it('menambah dari detail, mengubah jumlah, menghitung total, dan menghapus item', async () => {
    const user = userEvent.setup();
    renderApp('/product/front_derailleur-2');

    await user.click(screen.getByRole('button', { name: 'Tambah jumlah' })); // qty 2
    await user.click(screen.getByRole('button', { name: 'Tambah ke keranjang' }));
    expect(screen.getByText(/Ditambahkan ke keranjang/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Keranjang, 2 item' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Lihat keranjang' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Keranjang' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Shift M1' })).toBeInTheDocument();
    expect(screen.getByText('2 item dalam keranjang')).toBeInTheDocument();
    const summary = screen.getByRole('heading', { name: 'Ringkasan belanja' }).closest('aside')!;
    // 2 × 650.000 = 1.300.000 + ongkir 50.000 = 1.350.000
    expect(within(summary).getByText(/1\.300\.000/)).toBeInTheDocument();
    expect(within(summary).getByText(/1\.350\.000/)).toBeInTheDocument();

    const stepper = screen.getByRole('group', { name: 'Jumlah Shift M1' });
    await user.click(within(stepper).getByRole('button', { name: 'Tambah jumlah' })); // qty 3
    // 3 × 650.000 = 1.950.000 + ongkir 50.000 = 2.000.000
    expect(screen.getByText(/2\.000\.000/)).toBeInTheDocument();
    expect(screen.getByText('3 item dalam keranjang')).toBeInTheDocument();

    await user.click(within(stepper).getByRole('button', { name: 'Kurangi jumlah' })); // qty 2
    expect(screen.getByText('2 item dalam keranjang')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Hapus Shift M1 dari keranjang' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Keranjang masih kosong' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Keranjang, 0 item' })).toBeInTheDocument();
  });

  it('memberi ongkir gratis saat subtotal mencapai Rp 5 juta', async () => {
    const user = userEvent.setup();
    renderApp('/product/front_derailleur-2');
    for (let i = 0; i < 7; i++) await user.click(screen.getByRole('button', { name: 'Tambah jumlah' })); // qty 8
    await user.click(screen.getByRole('button', { name: 'Tambah ke keranjang' }));
    await user.click(screen.getByRole('link', { name: 'Lihat keranjang' }));

    // 8 × 650.000 = 5.200.000, ongkir gratis.
    expect(screen.getByText('Gratis')).toBeInTheDocument();
    expect(screen.getAllByText(/5\.200\.000/).length).toBeGreaterThanOrEqual(2);
  });

  it('tidak bisa melebihi stok dummy', async () => {
    const user = userEvent.setup();
    renderApp('/product/rear_wheel-1'); // stok 4
    const plus = screen.getByRole('button', { name: 'Tambah jumlah' });
    for (let i = 0; i < 6; i++) await user.click(plus);
    expect(screen.getByRole('group', { name: 'Jumlah yang ditambahkan' })).toHaveTextContent('4');
    expect(plus).toBeDisabled();
  });

  it('isi keranjang bertahan setelah aplikasi dimuat ulang', async () => {
    const user = userEvent.setup();
    const first = renderApp('/product/cassette-1');
    await user.click(screen.getByRole('button', { name: 'Tambah ke keranjang' }));
    expect(screen.getByRole('link', { name: 'Keranjang, 1 item' })).toBeInTheDocument();
    first.unmount();

    renderApp('/cart');
    expect(screen.getByRole('heading', { level: 1, name: 'Keranjang' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Peak 11-30' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Keranjang, 1 item' })).toBeInTheDocument();
  });
});

describe('route lain', () => {
  it('menampilkan halaman 404 untuk alamat yang tidak dikenal', () => {
    renderApp('/alamat-ngawur');
    expect(screen.getByRole('heading', { level: 1, name: 'Halaman tidak ditemukan' })).toBeInTheDocument();
  });
});

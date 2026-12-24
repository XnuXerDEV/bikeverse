import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import App from '../App';
import { AuthProvider } from '../features/auth/AuthProvider';
import { SESSION_KEY, registerUser } from '../features/auth/auth';
import { CART_KEY } from '../features/cart/cart';
import { CartProvider } from '../features/cart/CartProvider';
import { ORDER_KEY } from '../features/orders/order';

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

function seedSession() {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify({ id: 'u1', name: 'Budi Santoso', email: 'budi@example.com' }));
}

function seedCart(productId: string, qty = 1) {
  localStorage.setItem(CART_KEY, JSON.stringify([{ productId, qty }]));
}

const fillCheckout = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.type(screen.getByLabelText('Nomor telepon'), '081234567890');
  await user.type(screen.getByLabelText('Alamat lengkap'), 'Jl. Melati No. 12, Bandung');
  await user.type(screen.getByLabelText('Kota / kabupaten'), 'Bandung');
  await user.type(screen.getByLabelText('Kode pos'), '40123');
};

describe('login dan register', () => {
  it('login memvalidasi input, menolak kredensial salah, berhasil, lalu logout menghapus sesi', async () => {
    const user = userEvent.setup();
    registerUser({ name: 'Rina Wijaya', email: 'rina@example.com', password: 'rahasia123', confirm: 'rahasia123' });
    renderApp('/login');

    await user.click(screen.getByRole('button', { name: 'Masuk' }));
    expect(screen.getByText('Email wajib diisi.')).toBeInTheDocument();
    expect(screen.getByText('Kata sandi wajib diisi.')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Email'), 'rina@example.com');
    await user.type(screen.getByLabelText('Kata sandi'), 'salah12345');
    await user.click(screen.getByRole('button', { name: 'Masuk' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Email atau kata sandi salah.');
    expect(sessionStorage.getItem(SESSION_KEY)).toBeNull();

    await user.clear(screen.getByLabelText('Kata sandi'));
    await user.type(screen.getByLabelText('Kata sandi'), 'rahasia123');
    await user.click(screen.getByRole('button', { name: 'Masuk' }));

    expect(screen.getByRole('heading', { level: 1, name: 'Beranda tiruan' })).toBeInTheDocument();
    expect(screen.getByText('Rina Wijaya')).toBeInTheDocument();
    expect(JSON.parse(sessionStorage.getItem(SESSION_KEY)!).email).toBe('rina@example.com');

    await user.click(screen.getByRole('button', { name: 'Keluar' }));
    expect(sessionStorage.getItem(SESSION_KEY)).toBeNull();
    expect(screen.queryByText('Rina Wijaya')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Masuk' })).toBeInTheDocument();
  });

  it('register memvalidasi field, konfirmasi sandi, dan menolak email ganda', async () => {
    const user = userEvent.setup();
    registerUser({ name: 'Rina Wijaya', email: 'rina@example.com', password: 'rahasia123', confirm: 'rahasia123' });
    renderApp('/register');

    await user.click(screen.getByRole('button', { name: 'Daftar' }));
    expect(screen.getByText('Nama wajib diisi.')).toBeInTheDocument();
    expect(screen.getByText('Email wajib diisi.')).toBeInTheDocument();
    expect(screen.getByText('Kata sandi wajib diisi.')).toBeInTheDocument();
    expect(screen.getByText('Konfirmasi kata sandi wajib diisi.')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Nama lengkap'), 'Budi');
    await user.type(screen.getByLabelText('Email'), 'rina@example.com');
    await user.type(screen.getByLabelText('Kata sandi'), 'rahasia123');
    await user.type(screen.getByLabelText('Ulangi kata sandi'), 'rahasia999');
    await user.click(screen.getByRole('button', { name: 'Daftar' }));
    expect(screen.getByText('Konfirmasi kata sandi tidak cocok.')).toBeInTheDocument();
    expect(sessionStorage.getItem(SESSION_KEY)).toBeNull();

    await user.clear(screen.getByLabelText('Ulangi kata sandi'));
    await user.type(screen.getByLabelText('Ulangi kata sandi'), 'rahasia123');
    await user.click(screen.getByRole('button', { name: 'Daftar' }));
    expect(screen.getByText('Email sudah terdaftar. Silakan masuk.')).toBeInTheDocument();
    expect(sessionStorage.getItem(SESSION_KEY)).toBeNull();
  });
});

describe('checkout', () => {
  it('tamu diarahkan ke login, mendaftar, kembali ke checkout, lalu pesanan berhasil', async () => {
    const user = userEvent.setup();
    renderApp('/product/cassette-1'); // Peak 11-30, Rp 2.300.000, stok 8

    await user.click(screen.getByRole('button', { name: 'Tambah ke keranjang' }));
    await user.click(screen.getByRole('link', { name: 'Keranjang, 1 item' }));
    await user.click(screen.getByRole('link', { name: 'Lanjut ke checkout' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Masuk' })).toBeInTheDocument();

    await user.click(within(screen.getByRole('main')).getByRole('link', { name: 'Daftar' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Daftar' })).toBeInTheDocument();

    await user.type(screen.getByLabelText('Nama lengkap'), 'Rina Wijaya');
    await user.type(screen.getByLabelText('Email'), 'rina@example.com');
    await user.type(screen.getByLabelText('Kata sandi'), 'rahasia123');
    await user.type(screen.getByLabelText('Ulangi kata sandi'), 'rahasia123');
    await user.click(screen.getByRole('button', { name: 'Daftar' }));

    // Kembali ke checkout dengan data terisi dari akun.
    expect(screen.getByRole('heading', { level: 1, name: 'Data pembeli' })).toBeInTheDocument();
    expect(screen.getByLabelText('Nama lengkap')).toHaveValue('Rina Wijaya');
    expect(screen.getByLabelText('Email')).toHaveValue('rina@example.com');
    expect(screen.getByRole('button', { name: 'Keluar' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Buat pesanan (simulasi)' }));
    expect(screen.getByText('Nomor telepon wajib diisi.')).toBeInTheDocument();
    expect(screen.getByText('Alamat wajib diisi.')).toBeInTheDocument();
    expect(screen.getByText('Kota wajib diisi.')).toBeInTheDocument();
    expect(screen.getByText('Kode pos wajib diisi.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Data pembeli' })).toBeInTheDocument();

    await user.type(screen.getByLabelText('Nomor telepon'), '123');
    await user.type(screen.getByLabelText('Kode pos'), '12ab');
    await user.click(screen.getByRole('button', { name: 'Buat pesanan (simulasi)' }));
    expect(screen.getByText('Nomor telepon harus 9–15 digit angka.')).toBeInTheDocument();
    expect(screen.getByText('Kode pos harus 5 digit angka.')).toBeInTheDocument();

    await user.clear(screen.getByLabelText('Nomor telepon'));
    await user.clear(screen.getByLabelText('Kode pos'));
    await fillCheckout(user);
    await user.click(screen.getByRole('radio', { name: 'Bayar di tempat (COD)' }));
    await user.click(screen.getByRole('button', { name: 'Buat pesanan (simulasi)' }));

    expect(screen.getByRole('heading', { level: 1, name: 'Terima kasih, Rina Wijaya!' })).toBeInTheDocument();
    expect(screen.getAllByText(/BV-\d{8}-[A-Z2-9]{6}/).length).toBeGreaterThan(0);
    expect(screen.getByText('Bayar di tempat (COD)')).toBeInTheDocument();
    expect(screen.getAllByText(/Peak 11-30/).length).toBeGreaterThan(0);
    // Peak 11-30 Rp 2.300.000 + ongkir Rp 50.000 = Rp 2.350.000
    expect(screen.getByText(/2\.350\.000/)).toBeInTheDocument();
    expect(screen.getAllByText(/2\.300\.000/).length).toBeGreaterThanOrEqual(2);
    expect(screen.getByRole('link', { name: 'Keranjang, 0 item' })).toBeInTheDocument();
    expect(localStorage.getItem(CART_KEY)).toBe('[]');
    expect(JSON.parse(sessionStorage.getItem(ORDER_KEY)!).id).toMatch(/^BV-\d{8}-[A-Z2-9]{6}$/);

    await user.click(screen.getByRole('link', { name: 'Belanja lagi' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Spare part road bike' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Keranjang, 0 item' })).toBeInTheDocument();
  });

  it('pengguna yang sudah login mendapat data terisi otomatis dan ongkir gratis di atas Rp 5 juta', async () => {
    const user = userEvent.setup();
    seedSession();
    seedCart('frame-1', 1); // Rp 18.500.000
    renderApp('/checkout');

    expect(screen.getByLabelText('Nama lengkap')).toHaveValue('Budi Santoso');
    expect(screen.getByLabelText('Email')).toHaveValue('budi@example.com');
    expect(screen.getByText('Gratis')).toBeInTheDocument();

    await fillCheckout(user);
    await user.click(screen.getByRole('button', { name: 'Buat pesanan (simulasi)' }));

    expect(screen.getByRole('heading', { level: 1, name: 'Terima kasih, Budi Santoso!' })).toBeInTheDocument();
    expect(screen.getAllByText(/18\.500\.000/).length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('Transfer bank (simulasi)')).toBeInTheDocument();
  });

  it('checkout tanpa isi keranjang dialihkan ke beranda meski sudah login', () => {
    seedSession();
    renderApp('/checkout');
    expect(screen.getByRole('heading', { level: 1, name: 'Beranda tiruan' })).toBeInTheDocument();
  });

  it('halaman sukses tanpa pesanan dialihkan ke beranda', () => {
    renderApp('/order-success');
    expect(screen.getByRole('heading', { level: 1, name: 'Beranda tiruan' })).toBeInTheDocument();
  });

  it('membuang item keranjang yang tidak dikenal dan mengalihkan ke login setelah keluar', async () => {
    const user = userEvent.setup();
    seedSession();
    localStorage.setItem(
      CART_KEY,
      JSON.stringify([
        { productId: 'front_derailleur-2', qty: 2 },
        { productId: 'classic-drop', qty: 1 },
      ]),
    );
    renderApp('/checkout');

    // classic-drop bukan ID produk yang valid sehingga dibuang; tersisa 2 × 650.000 = 1.300.000 + ongkir 50.000.
    expect(screen.getByText(/Shift M1/)).toBeInTheDocument();
    expect(screen.getAllByText(/1\.350\.000/).length).toBeGreaterThan(0);

    // Setelah keluar, halaman checkout yang butuh login langsung mengalihkan ke halaman Masuk.
    await user.click(screen.getByRole('button', { name: 'Keluar' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Masuk' })).toBeInTheDocument();
  });
});

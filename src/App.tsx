import { Navigate, Route, Routes } from 'react-router';
import Layout from './components/layout/Layout';
import Home from './pages/Home';
import Upcoming from './pages/Upcoming';

const upcoming = [
  ['/marketplace', 'Marketplace', 3], ['/product/:id', 'Detail produk', 3],
  ['/cart', 'Keranjang', 3], ['/login', 'Masuk', 4], ['/register', 'Daftar', 4],
  ['/checkout', 'Checkout', 4], ['/order-success', 'Pesanan berhasil', 4],
] as const;

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="explore" element={<Navigate to="/#explore" replace />} />
        {upcoming.map(([path, title, stage]) => <Route key={path} path={path} element={<Upcoming title={title} stage={stage} />} />)}
        <Route path="*" element={<Upcoming title="Halaman tidak ditemukan" />} />
      </Route>
    </Routes>
  );
}

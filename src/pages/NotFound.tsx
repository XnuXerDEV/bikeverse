import { Link } from 'react-router';
import { useTitle } from '../hooks/useTitle';

export default function NotFound() {
  useTitle('Halaman tidak ditemukan — BIKEVERSE');
  return (
    <section className="px-5 py-24 text-center md:px-10">
      <p className="wide text-6xl font-extrabold text-lime">404</p>
      <h1 className="wide mt-3 text-3xl font-extrabold tracking-tight md:text-4xl">Halaman tidak ditemukan</h1>
      <p className="mx-auto mt-3 max-w-md text-mute">Alamat yang kamu buka tidak tersedia atau sudah dipindahkan.</p>
      <Link to="/" className="btn-primary mt-8">
        Kembali ke beranda
      </Link>
    </section>
  );
}

import { useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { useAuth } from '../../features/auth/AuthProvider';
import { useCart } from '../../features/cart/CartProvider';
import { CartIcon } from '../ui/icons';
import { useExploreBar } from './explore-bar';

const nav = [
  ['/', 'Beranda'],
  ['/marketplace', 'Marketplace'],
];

export default function Layout() {
  const { pathname, hash } = useLocation();
  const { user, logout } = useAuth();
  const { count } = useCart();
  const exploring = useExploreBar();

  // Halaman baru selalu mulai dari atas; tautan dengan # (mis. /#explore) ditangani Home.
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0);
  }, [pathname, hash]);

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-40 border-b border-line bg-asphalt/90 backdrop-blur">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1 px-5 py-3 md:px-10">
          <Link to="/" className="wide text-xl font-extrabold tracking-tight">
            BIKEVERSE
          </Link>
          <nav aria-label="Utama" className="order-3 flex w-full gap-6 md:order-none md:w-auto">
            {nav.map(([to, label]) => (
              <NavLink
                key={to}
                to={to}
                end
                className={({ isActive }) => `py-2.5 ${isActive ? 'text-lime' : 'text-mute hover:text-chalk'}`}
              >
                {label}
              </NavLink>
            ))}
            <Link to="/#explore" className="py-2.5 text-mute hover:text-chalk">
              Explore
            </Link>
          </nav>
          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <Link
              to="/cart"
              aria-label={`Keranjang, ${count} item`}
              className="relative grid size-11 place-items-center border border-line text-chalk hover:border-lime hover:text-lime"
            >
              <CartIcon className="size-5" />
              {count > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -top-2 -right-2 grid min-w-5 place-items-center bg-lime px-1 text-xs leading-5 font-bold text-asphalt"
                >
                  {count > 99 ? '99+' : count}
                </span>
              )}
            </Link>
            {user ? (
              <>
                <span className="hidden max-w-32 truncate text-sm text-mute sm:inline" title={user.name}>
                  {user.name}
                </span>
                <button type="button" onClick={logout} className="btn-sm border border-line hover:border-lime">
                  Keluar
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn-sm hover:text-lime">
                  Masuk
                </Link>
                <Link to="/register" className="btn-sm border border-line hover:border-lime">
                  Daftar
                </Link>
              </>
            )}
          </div>
        </div>
        <div
          aria-hidden={!exploring}
          className={`absolute inset-x-0 top-full border-b border-line bg-asphalt/95 px-5 py-2 text-center backdrop-blur transition duration-300 md:px-10 ${
            exploring ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-1 opacity-0'
          }`}
        >
          <p className="text-sm font-semibold text-mute">Pilih Komponen</p>
        </div>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-line px-5 py-6 text-sm text-mute md:px-10">
        Demo tugas kuliah, tanpa transaksi sungguhan. Model 3D: COREVIS Library (dibuat dengan Tripo Studio),{' '}
        <a className="underline" href="https://lib.corevisos.com" target="_blank" rel="noreferrer">
          lib.corevisos.com
        </a>
      </footer>
    </div>
  );
}

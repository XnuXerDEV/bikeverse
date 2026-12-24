import { Link, NavLink, Outlet } from 'react-router';

const nav = [['/', 'Beranda'], ['/marketplace', 'Marketplace']];

export default function Layout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex flex-wrap items-center gap-x-8 border-b border-line px-5 py-3 md:px-10">
        <Link to="/" className="wide text-xl font-extrabold tracking-tight">BIKEVERSE</Link>
        <nav aria-label="Utama" className="order-3 flex w-full gap-6 md:order-none md:w-auto">
          {nav.map(([to, label]) => (
            <NavLink key={to} to={to} end className={({ isActive }) => `py-2.5 ${isActive ? 'text-lime' : 'text-mute hover:text-chalk'}`}>{label}</NavLink>
          ))}
          <Link to="/#explore" className="py-2.5 text-mute hover:text-chalk">Explore</Link>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Link to="/login" className="btn hover:text-lime">Masuk</Link>
          <Link to="/register" className="btn-ghost">Daftar</Link>
        </div>
      </header>
      <main className="flex-1"><Outlet /></main>
      <footer className="border-t border-line px-5 py-6 text-sm text-mute md:px-10">
        Demo tugas kuliah, tanpa transaksi sungguhan. Model 3D: COREVIS Library (dibuat dengan Tripo Studio),{' '}
        <a className="underline" href="https://lib.corevisos.com" target="_blank" rel="noreferrer">lib.corevisos.com</a>
      </footer>
    </div>
  );
}

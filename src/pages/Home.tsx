import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { bicycleParts } from '../data/bicycle-parts';
import CatalogPanel, { type Side } from '../components/CatalogPanel';
import { setExploreBar } from '../components/layout/explore-bar';
import { useTitle } from '../hooks/useTitle';

gsap.registerPlugin(ScrollTrigger);
const ExploreCanvas = lazy(() => import('../features/bicycle-3d/ExploreCanvas'));

export default function Home() {
  useTitle('BIKEVERSE — Kenali sepeda sampai komponennya');
  const track = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const [exploring, setExploring] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [side, setSide] = useState<Side>('right');
  const hero = useRef<HTMLDivElement>(null);
  const { hash, key } = useLocation();

  useLayoutEffect(() => {
    const trigger = ScrollTrigger.create({
      trigger: track.current, start: 'top top', end: 'bottom bottom',
      onUpdate: (self) => {
        progress.current = self.progress;
        // Teks beranda memudar dan bergeser mengikuti scroll, tanpa hilang mendadak.
        const fade = Math.min(1, self.progress / 0.22);
        const el = hero.current!;
        el.style.opacity = String(1 - fade);
        el.style.transform = `translateX(${-60 * fade}px)`;
        el.style.visibility = fade === 1 ? 'hidden' : 'visible';
        setExploring(self.progress > 0.6);
        if (self.progress < 0.55) setSelected(null);
      },
    });
    return () => trigger.kill();
  }, []);

  // "Explore" di navigasi langsung menggulir ke posisi komponen terpisah.
  useEffect(() => {
    const el = track.current!;
    const top = hash === '#explore' ? el.offsetTop + (el.offsetHeight - window.innerHeight) * 0.85 : 0;
    window.scrollTo({ top, behavior: hash ? 'smooth' : 'auto' });
  }, [hash, key]);

  useEffect(() => {
    const close = (e: KeyboardEvent) => { if (e.key === 'Escape') setSelected(null); };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, []);

  // Bar "Pilih Komponen" di bawah navbar tampil saat sepeda sudah terpisah.
  useEffect(() => {
    setExploreBar(exploring);
  }, [exploring]);

  useEffect(() => () => setExploreBar(false), []);

  const choose = (id: string, clientX: number) => { setSide(clientX < window.innerWidth / 2 ? 'right' : 'left'); setSelected(id); };

  return (
    <section ref={track} className="h-[400vh]">
      <div className="sticky top-0 h-dvh overflow-hidden">
        <div className="stage absolute inset-0">
          <Suspense fallback={<p role="status" className="grid h-full place-items-center text-mute">Memuat model 3D…</p>}>
            <ExploreCanvas progress={progress} selected={selected} onSelect={choose} side={side} />
          </Suspense>
        </div>

        <div ref={hero} className="pointer-events-none absolute inset-x-0 bottom-0 px-5 pb-20 md:px-10 lg:top-0 lg:flex lg:w-2/5 lg:flex-col lg:justify-center lg:pb-0 [&_a]:pointer-events-auto">
          <h1 className="wide text-3xl leading-none font-extrabold tracking-tight md:text-5xl">Kenali sepeda sampai komponennya.</h1>
          <p className="mt-4 max-w-md text-mute md:text-lg">Gulir ke bawah untuk memisahkan road bike aero karbon ini, lalu klik bagiannya.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/#explore" className="btn-primary">Jelajahi sepeda</Link>
            <Link to="/marketplace" className="btn-ghost">Lihat marketplace</Link>
          </div>
          <p className="mt-4 text-mute">Sudah punya akun? <Link to="/login" className="text-chalk underline">Masuk</Link></p>
        </div>

        <p className={`pointer-events-none absolute inset-x-0 top-40 text-center text-mute transition-opacity duration-500 md:top-28 ${exploring && !selected ? 'opacity-100' : 'opacity-0'}`}>Klik bagian sepeda untuk melihat katalognya.</p>

        {/* Tidak terlihat; hanya muncul saat dinavigasi dengan keyboard. */}
        {exploring && (
          <div className="absolute top-40 left-5 z-20 md:top-28">
            {bicycleParts.map((p) => <button key={p.id} className="sr-only focus:not-sr-only" onClick={() => choose(p.id, 0)}>{p.name}</button>)}
          </div>
        )}

        <CatalogPanel partId={selected} side={side} onClose={() => setSelected(null)} />
      </div>
    </section>
  );
}

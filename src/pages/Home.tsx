import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { bicycleParts } from '../data/bicycle-parts';
import CatalogPanel, { type Side } from '../components/CatalogPanel';
import { useTitle } from '../hooks/useTitle';

gsap.registerPlugin(ScrollTrigger);
const ExploreCanvas = lazy(() => import('../features/bicycle-3d/ExploreCanvas'));

export default function Home() {
  useTitle('BIKEVERSE — Bike Better');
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

  const choose = (id: string, clientX: number) => { setSide(clientX < window.innerWidth / 2 ? 'right' : 'left'); setSelected(id); };
  const headingOpen = exploring && !selected;

  return (
    <section ref={track} className="h-[400vh]">
      <div className="sticky top-0 h-dvh overflow-hidden">
        <div className="stage absolute inset-0">
          <Suspense fallback={<p role="status" className="grid h-full place-items-center text-mute">Memuat model 3D…</p>}>
            <ExploreCanvas progress={progress} selected={selected} onSelect={choose} side={side} />
          </Suspense>
        </div>

        <div ref={hero} className="pointer-events-none absolute inset-x-0 bottom-0 px-5 pb-20 md:px-10 lg:top-0 lg:flex lg:w-2/5 lg:flex-col lg:justify-center lg:pb-0 [&_a]:pointer-events-auto">
          <h1 className="wide text-4xl leading-[0.9] font-extrabold tracking-tight uppercase md:text-6xl">
            Bike<br />
            <span className="text-lime">Better.</span>
          </h1>
          <p className="mt-4 max-w-md text-mute md:text-lg">Gulir ke bawah untuk memisahkan road bike aero karbon ini, lalu klik bagiannya.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/#explore" className="btn-primary">Jelajahi sepeda</Link>
            <Link to="/marketplace" className="btn-ghost">Lihat marketplace</Link>
          </div>
          <p className="mt-4 text-mute">Sudah punya akun? <Link to="/login" className="text-chalk underline">Masuk</Link></p>
        </div>

        {/* Judul bagian explore, terpisah di bawah navbar. */}
        <div
          aria-hidden={!headingOpen}
          className={`explore-head ${headingOpen ? 'open' : ''} pointer-events-none absolute inset-x-0 top-[132px] z-10 px-5 md:top-[85px] md:px-10`}
        >
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between md:gap-8">
            <div>
              <p className="item delay-1 flex items-center gap-2 text-[11px] font-bold tracking-[0.2em] text-lime uppercase">
                <span className="slash flex gap-1" aria-hidden="true">
                  <i className="h-2.5 w-1 -skew-x-[20deg] bg-lime" />
                  <i className="h-2.5 w-1 -skew-x-[20deg] bg-lime" />
                  <i className="h-2.5 w-1 -skew-x-[20deg] bg-lime" />
                </span>
                Road Bike Aero
              </p>
              <h2 className="wide item delay-2 mt-2 text-2xl leading-none font-extrabold tracking-tight uppercase md:text-4xl">
                Pilih <span className="text-lime">Komponen.</span>
              </h2>
            </div>
            <p className="item delay-3 max-w-xs text-sm text-mute md:pb-1 md:text-right">
              Klik komponen pada sepeda untuk melihat pilihan spare part-nya.
            </p>
          </div>
        </div>

        {/* Tidak terlihat; hanya muncul saat dinavigasi dengan keyboard. */}
        {exploring && (
          <div className="absolute top-52 left-5 z-20 md:top-44">
            {bicycleParts.map((p) => <button key={p.id} className="sr-only focus:not-sr-only" onClick={() => choose(p.id, 0)}>{p.name}</button>)}
          </div>
        )}

        <CatalogPanel partId={selected} side={side} onClose={() => setSelected(null)} />
      </div>
    </section>
  );
}

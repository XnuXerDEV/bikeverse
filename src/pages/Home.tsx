import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { bicycleParts } from '../data/bicycle-parts';
import { products } from '../data/products';
import CatalogPanel, { type Side } from '../components/CatalogPanel';
import ProductCard from '../components/ui/ProductCard';
import { exploreProgress, landingPhase } from '../features/landing/sequence';
import { useTitle } from '../hooks/useTitle';

gsap.registerPlugin(ScrollTrigger);
const ExploreCanvas = lazy(() => import('../features/bicycle-3d/ExploreCanvas'));

/** Di perangkat mouse, scroll vertikal menggeser kartu produk; di layar sentuh, kartu diusap dengan jari. */
const CARD_QUERY = '(min-width: 1024px) and (hover: hover) and (pointer: fine)';

function useScrollDrivenCards() {
  const [on, setOn] = useState(() => window.matchMedia(CARD_QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(CARD_QUERY);
    const update = () => setOn(mq.matches);
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return on;
}

export default function Home() {
  useTitle('BIKEVERSE — Bike Better');
  const track = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const [exploring, setExploring] = useState(false);
  const [entered, setEntered] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [side, setSide] = useState<Side>('right');
  const [headerH, setHeaderH] = useState(69);
  const hero = useRef<HTMLDivElement>(null);
  const market = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const scrollCards = useScrollDrivenCards();
  const { hash, key } = useLocation();

  useLayoutEffect(() => {
    const apply = (value: number) => {
      progress.current = value;
      const phase = landingPhase(value, scrollCards);
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // Teks beranda memudar dan bergeser mengikuti scroll, tanpa hilang mendadak.
      const heroEl = hero.current;
      if (heroEl) {
        heroEl.style.opacity = String(phase.heroFade);
        heroEl.style.transform = reduced ? 'none' : `translateX(${-60 * (1 - phase.heroFade)}px)`;
        heroEl.style.visibility = phase.heroFade === 0 ? 'hidden' : 'visible';
      }

      // Marketplace masuk dari kanan bersamaan dengan sepeda keluar ke kiri.
      const marketEl = market.current;
      if (marketEl) {
        const enter = reduced ? (phase.entered ? 1 : 0) : phase.enter;
        marketEl.style.transform = `translate3d(${(1 - enter) * 100}%, 0, 0)`;
      }

      // Kartu produk digeser oleh scroll vertikal (desktop).
      if (scrollCards && row.current && viewport.current) {
        const shift = Math.max(0, row.current.scrollWidth - viewport.current.clientWidth);
        row.current.style.transform = `translate3d(${-phase.cards * shift}px, 0, 0)`;
      }

      setExploring(phase.exploring);
      setEntered(phase.entered);
      if (phase.closed) setSelected(null);
    };

    const trigger = ScrollTrigger.create({
      trigger: track.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => apply(self.progress),
      onRefresh: (self) => apply(self.progress),
    });
    apply(trigger.progress);
    return () => trigger.kill();
  }, [scrollCards]);

  // "Explore" di navigasi langsung menggulir ke posisi komponen terpisah.
  useEffect(() => {
    const el = track.current!;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const target = hash === '#explore';
    const top = target
      ? el.offsetTop + (el.offsetHeight - window.innerHeight) * exploreProgress(window.matchMedia(CARD_QUERY).matches)
      : 0;
    window.scrollTo({ top, behavior: target && !reduced ? 'smooth' : 'auto' });
  }, [hash, key]);

  useEffect(() => {
    const close = (e: KeyboardEvent) => { if (e.key === 'Escape') setSelected(null); };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, []);

  // Header bisa membungkus jadi beberapa baris di layar sempit; konten marketplace mengikuti tingginya.
  useLayoutEffect(() => {
    const header = document.querySelector('header');
    if (!header) return;
    const measure = () => setHeaderH(Math.round(header.getBoundingClientRect().height));
    measure();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  const choose = (id: string, clientX: number) => {
    if (!landingPhase(progress.current, scrollCards).exploring) return;
    setSide(clientX < window.innerWidth / 2 ? 'right' : 'left');
    setSelected(id);
  };
  const headingOpen = exploring && !selected;

  return (
    <section ref={track} style={{ height: scrollCards ? '900vh' : '560vh' }}>
      <div className="sticky top-0 h-dvh overflow-hidden">
        <div className="stage absolute inset-0">
          <Suspense fallback={<p role="status" className="grid h-full place-items-center text-mute">Memuat model 3D…</p>}>
            <ExploreCanvas progress={progress} selected={selected} onSelect={choose} side={side} scrollCards={scrollCards} />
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

        {/* Section marketplace yang masuk dari kanan lalu kartunya bergeser mengikuti scroll. */}
        <section
          ref={market}
          aria-labelledby="marketplace-heading"
          aria-hidden={!entered}
          inert={!entered}
          className={`market-layer absolute inset-0 z-30 flex flex-col bg-asphalt ${entered ? 'pointer-events-auto' : 'pointer-events-none'}`}
        >
          <div
            style={{ paddingTop: headerH + 14 }}
            className="mx-auto flex h-full w-full max-w-[1600px] flex-col px-5 pb-4 md:px-10 md:pb-7"
          >
            <div className="flex shrink-0 flex-wrap items-end justify-between gap-x-6 gap-y-3">
              <div>
                <p className="flex items-center gap-2 text-[11px] font-bold tracking-[0.2em] text-lime uppercase">
                  <span className="flex gap-1" aria-hidden="true">
                    <i className="h-2.5 w-1 -skew-x-[20deg] bg-lime" />
                    <i className="h-2.5 w-1 -skew-x-[20deg] bg-lime" />
                    <i className="h-2.5 w-1 -skew-x-[20deg] bg-lime" />
                  </span>
                  Marketplace
                </p>
                <h2 id="marketplace-heading" className="wide mt-2 text-2xl leading-none font-extrabold tracking-tight uppercase md:text-4xl">
                  Spare Part <span className="text-lime">Pilihan.</span>
                </h2>
                <p className="mt-2 hidden max-w-md text-sm text-mute sm:block">
                  Spare part road bike pilihan untuk mengganti komponen yang kamu jelajahi di atas.
                </p>
              </div>
              <Link to="/marketplace" className="btn-primary shrink-0">Lihat semua</Link>
            </div>

            <div ref={viewport} className="relative mt-4 min-h-0 flex-1 overflow-hidden md:mt-6">
              <div
                ref={row}
                className={
                  scrollCards
                    ? 'flex h-full w-max items-center gap-3 will-change-transform md:gap-4'
                    : 'flex h-full items-center gap-3 overflow-x-auto pb-2 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:gap-4'
                }
              >
                {products.map((p) => (
                  <div
                    key={p.id}
                    className={
                      scrollCards
                        ? 'w-[260px] shrink-0 xl:w-[280px]'
                        : 'w-[min(62vw,240px,30dvh)] shrink-0 snap-start'
                    }
                  >
                    <ProductCard product={p} />
                  </div>
                ))}
              </div>
            </div>

            <p className="mt-2 shrink-0 text-xs text-mute md:text-sm">
              {scrollCards
                ? 'Gulir untuk menggeser kartu produk ke samping →'
                : 'Geser kartu produk dengan jari untuk melihat semuanya →'}
            </p>
          </div>
        </section>
      </div>
    </section>
  );
}

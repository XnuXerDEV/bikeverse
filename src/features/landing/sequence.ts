/**
 * Peta posisi scroll landing page (0..1) ke tiap fase animasi.
 *
 * Urutan: hero utuh → komponen terurai → jeda eksplorasi → komponen menyatu lagi,
 * sepeda keluar ke kiri & marketplace masuk dari kanan → kartu produk digeser horizontal.
 * Semua nilai murni terhadap `progress` sehingga otomatis berjalan mundur saat scroll ke atas.
 */
export const LANDING = {
  heroEnd: 0.08,
  explodeEnd: 0.28,
  holdEnd: 0.5,
  reassembleEnd: 0.6,
  exitStart: 0.58,
  transitionEnd: 0.68,
} as const;

/** Posisi tengah jeda eksplorasi (dipakai untuk tautan /#explore). */
export const EXPLORE_FOCUS = 0.39;

export type LandingPhase = {
  /** 0..1 masuknya sepeda dari posisi hero ke tengah layar. */
  intro: number;
  /** Opasitas teks hero (1 → 0). */
  heroFade: number;
  /** 0..1 komponen terpisah; kembali ke 0 saat menyatu lagi. */
  explode: number;
  /** 0..1 sepeda utuh keluar layar ke kiri. */
  exit: number;
  /** 0..1 section marketplace masuk dari kanan. */
  enter: number;
  /** 0..1 kartu produk bergeser horizontal (0 di perangkat sentuh). */
  cards: number;
  /** Komponen boleh diklik & judul explore tampil. */
  exploring: boolean;
  /** Marketplace sudah menempati seluruh layar. */
  entered: boolean;
  /** Transisi sudah dimulai; panel katalog harus ditutup. */
  closed: boolean;
};

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

const smooth = (x: number, from: number, to: number) => {
  const t = clamp01((x - from) / (to - from));
  return t * t * (3 - 2 * t);
};

/**
 * @param progress posisi scroll bagian sticky (0..1)
 * @param scrollCards true di perangkat mouse: kartu digeser oleh scroll vertikal.
 *   false di layar sentuh: fase horizontal dipadatkan supaya kartu bisa diusap dengan jari
 *   lalu scroll langsung berlanjut ke footer.
 */
export function landingPhase(progress: number, scrollCards = true): LandingPhase {
  const p = clamp01(progress);
  // Di layar sentuh seluruh fase explore selesai tepat saat track habis (p = 1).
  const q = scrollCards ? p : p * LANDING.transitionEnd;

  const explode = smooth(q, LANDING.heroEnd, LANDING.explodeEnd) * (1 - smooth(q, LANDING.holdEnd, LANDING.reassembleEnd));
  // Sepeda baru bergeser setelah komponen hampir menyatu, bersamaan marketplace masuk.
  const exit = smooth(q, LANDING.exitStart, LANDING.transitionEnd);
  const enter = smooth(q, LANDING.exitStart, LANDING.transitionEnd);
  const cards = scrollCards ? clamp01((p - LANDING.transitionEnd) / (1 - LANDING.transitionEnd)) : 0;

  return {
    intro: smooth(q, 0, LANDING.heroEnd),
    heroFade: 1 - clamp01(q / LANDING.heroEnd),
    explode,
    exit,
    enter,
    cards,
    exploring: q >= LANDING.explodeEnd && q < LANDING.holdEnd,
    entered: q >= LANDING.transitionEnd,
    closed: q >= LANDING.holdEnd,
  };
}

/** Progress track yang perlu dituju tautan /#explore agar komponen terurai & bisa diklik. */
export function exploreProgress(scrollCards = true): number {
  return scrollCards ? EXPLORE_FOCUS : EXPLORE_FOCUS / LANDING.transitionEnd;
}

import { describe, expect, it } from 'vitest';
import { EXPLORE_FOCUS, LANDING, exploreProgress, landingPhase } from './sequence';

const middle = (a: number, b: number) => (a + b) / 2;

describe('landingPhase (desktop, kartu digeser scroll)', () => {
  it('mulai dari hero: teks tampil, sepeda utuh, marketplace di luar layar', () => {
    const s = landingPhase(0);
    expect(s).toMatchObject({
      heroFade: 1,
      explode: 0,
      exit: 0,
      enter: 0,
      cards: 0,
      exploring: false,
      entered: false,
      closed: false,
    });
  });

  it('komponen terurai penuh lalu diberi jeda yang cukup untuk diklik', () => {
    const startHold = landingPhase(LANDING.explodeEnd);
    const midHold = landingPhase(middle(LANDING.explodeEnd, LANDING.holdEnd));
    const endHold = landingPhase(LANDING.holdEnd - 0.001);
    for (const s of [startHold, midHold, endHold]) {
      expect(s.explode).toBe(1);
      expect(s.exploring).toBe(true);
      expect(s.heroFade).toBe(0);
      expect(s.entered).toBe(false);
      expect(s.exit).toBe(0);
      expect(s.enter).toBe(0);
    }
    expect(midHold.closed).toBe(false);
  });

  it('transisi dimulai: panel katalog ditutup, komponen menyatu, sepeda keluar, marketplace masuk', () => {
    const start = landingPhase(LANDING.holdEnd);
    expect(start.closed).toBe(true);
    expect(start.exploring).toBe(false);

    const mid = landingPhase(middle(LANDING.exitStart, LANDING.transitionEnd));
    expect(mid.explode).toBe(0);
    expect(mid.exit).toBeGreaterThan(0);
    expect(mid.exit).toBeLessThan(1);
    expect(mid.enter).toBeCloseTo(mid.exit);
    expect(mid.entered).toBe(false);
    expect(mid.cards).toBe(0);

    // Saat sepeda mulai keluar, komponen sudah menyatu.
    const exitStart = landingPhase(LANDING.exitStart);
    expect(exitStart.explode).toBeLessThan(0.25);
    expect(exitStart.exit).toBe(0);

    const done = landingPhase(LANDING.transitionEnd);
    expect(done.explode).toBe(0);
    expect(done.exit).toBe(1);
    expect(done.enter).toBe(1);
    expect(done.entered).toBe(true);
    expect(done.cards).toBe(0);
  });

  it('kartu produk bergeser horizontal setelah marketplace masuk penuh', () => {
    expect(landingPhase(LANDING.transitionEnd).cards).toBeCloseTo(0);
    expect(landingPhase(middle(LANDING.transitionEnd, 1)).cards).toBeCloseTo(0.5);
    expect(landingPhase(1).cards).toBe(1);
  });

  it('berjalan mundur simetris saat scroll ke atas', () => {
    const a = landingPhase(0.35);
    const b = landingPhase(0.6);
    expect(landingPhase(0.35)).toEqual(a);
    expect(landingPhase(0.6)).toEqual(b);
    // Nilai monoton di segmen transisi.
    let prev = landingPhase(LANDING.exitStart).exit;
    for (let p = LANDING.exitStart + 0.01; p <= LANDING.transitionEnd; p += 0.01) {
      const cur = landingPhase(p).exit;
      expect(cur).toBeGreaterThanOrEqual(prev);
      prev = cur;
    }
  });

  it('tautan /#explore menuju jeda eksplorasi', () => {
    const p = exploreProgress(true);
    expect(p).toBe(EXPLORE_FOCUS);
    const s = landingPhase(p);
    expect(s.explode).toBe(1);
    expect(s.exploring).toBe(true);
  });
});

describe('landingPhase (layar sentuh, kartu diusap dengan jari)', () => {
  it('tidak memakai progress kartu horizontal; transisi selesai tepat di akhir track', () => {
    expect(landingPhase(0.5, false).cards).toBe(0);
    expect(landingPhase(1, false)).toMatchObject({
      explode: 0,
      exit: 1,
      enter: 1,
      cards: 0,
      entered: true,
      exploring: false,
    });
    expect(landingPhase(0.999, false).entered).toBe(false);
  });

  it('jeda eksplorasi tetap ada di tengah track', () => {
    const s = landingPhase(exploreProgress(false), false);
    expect(s.explode).toBe(1);
    expect(s.exploring).toBe(true);
    expect(s.entered).toBe(false);
  });
});

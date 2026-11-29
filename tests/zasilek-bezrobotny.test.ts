import { describe, expect, it } from 'vitest';
import { kwotyNa, obliczZasilek } from '../src/lib/zasilek-bezrobotny';

describe('zasiłek dla bezrobotnych', () => {
  it('kwoty od 1.06.2026 (M.P. 2026 poz. 268): 1783,90 i 1400,90 zł; wcześniej 1662,00 i 1305,20 zł', () => {
    expect(kwotyNa('2026-12-01').pierwsze).toBe(1783.9);
    expect(kwotyNa('2026-05-31').kolejne).toBe(1305.2);
  });
  it('100%: na rękę 1623,35 zł i 1274,82 zł (zdrowotna 9%, z PIT-2 bez podatku)', () => {
    const w = obliczZasilek({ data: '2026-12-01', staz20: false, dni: 180, pit2: true });
    expect(w.pierwsze.netto).toBe(1623.35);
    expect(w.kolejne.netto).toBe(1274.82);
    expect(w.suma.brutto).toBe(9554.4);
  });
  it('120% przy 20 latach stażu: 2140,68 zł brutto, 1948,02 zł na rękę', () => {
    const w = obliczZasilek({ data: '2026-12-01', staz20: true, dni: 180, pit2: true });
    expect(w.pierwsze.brutto).toBe(2140.68);
    expect(w.pierwsze.netto).toBe(1948.02);
  });
  it('bez PIT-2 zaliczka 12%: 1784 × 12% = 214 zł', () => {
    expect(obliczZasilek({ data: '2026-12-01', staz20: false, dni: 180, pit2: false }).pierwsze.podatek).toBe(214);
  });
  it('365 dni: 3 miesiące wyższej kwoty i 275 dni niższej', () => {
    const w = obliczZasilek({ data: '2026-12-01', staz20: false, dni: 365, pit2: true });
    expect(w.suma.brutto).toBe(18193.28);
  });
  it('porozumienie stron: 90 dni bez zasiłku, okres 180 dni skrócony do 90 (art. 225 ust. 3)', () => {
    const w = obliczZasilek({ data: '2026-12-01', staz20: false, dni: 180, pit2: true, porozumienie: true });
    expect(w.dniPlatne).toBe(90);
    expect(w.suma.brutto).toBe(5351.7);
  });
});

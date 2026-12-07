import { describe, it, expect } from 'vitest';
import { gotowkowy, harmonogram, oblicz, rataZBalonem } from '../src/lib/samochodowy';
import { procent2 } from '../src/lib/rrso';

const baza = { cena: 40000, wklad: 0, okres: 60, oprocentowanie: 9.59, prowizja: 7.5, kredytowana: true };

describe('kredyt samochodowy', () => {
  it('zgodność z ofertą z rankingu: 40 000 zł, 60 rat, 9,59%, prowizja 7,5% w kredycie → rata 904,97 zł, RRSO 13,52%', () => {
    const w = oblicz(baza, 14.5);
    expect(w.rata).toBe(904.97);
    expect(procent2(w.rrso)).toBe(13.52);
    expect(Math.abs(w.doZaplaty - 54298.32)).toBeLessThan(0.5);
  });
  it('kredyt gotówkowy 40 000 zł, 7,73%, bez prowizji → RRSO 8,01%', () => {
    const g = gotowkowy(40000, 60, 7.73, 0, false);
    expect(Math.abs(g.rata - 805.89)).toBeLessThanOrEqual(0.01);
    expect(procent2(g.rrso)).toBe(8.01);
  });
  it('rata balonowa: saldo przed ostatnią płatnością ≈ balon', () => {
    const plan = harmonogram(80000, 8, 36, 30000);
    expect(plan[0].rata).toBeCloseTo(rataZBalonem(80000, 8, 36, 30000), 2);
    expect(Math.abs(plan[34].saldo - 30000 - plan[0].kapital)).toBeLessThan(plan[0].rata);
    expect(plan[35].saldo).toBe(0);
    expect(plan[35].rata).toBeGreaterThan(30000);
  });
  it('50/50 bez odsetek z prowizją z góry', () => {
    const w = oblicz({ cena: 100000, wklad: 50000, okres: 12, oprocentowanie: 0, prowizja: 4, kredytowana: false, balon: 50000 }, 14.5);
    expect(w.rata).toBe(0);
    expect(w.ostatnia).toBe(50000);
    expect(w.koszt).toBe(2000);
    expect(w.rrso).toBeCloseTo(50000 / 48000 - 1, 6);
  });
  it('AC, PCC i limity', () => {
    const w = oblicz({ ...baza, ac: 2000, odOsobyPrywatnej: true }, 14.5);
    expect(w.kosztAc).toBe(10000);
    expect(w.rrsoZAc).toBeGreaterThan(w.rrso);
    expect(w.pcc).toBe(800);
    expect(oblicz({ ...baza, cena: 2500 , odOsobyPrywatnej: true}, 14.5).pcc).toBe(0);
    expect(w.mpkk).toBe(18000);
    expect(w.ponadMpkk).toBe(0);
    expect(oblicz({ ...baza, oprocentowanie: 15 }, 14.5).ponadOdsetki).toBe(true);
    expect(w.roczne).toHaveLength(5);
    expect(w.roczne[4].saldo).toBe(0);
  });
});

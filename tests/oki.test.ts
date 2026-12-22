import { describe, expect, it } from 'vitest';
import { podatekOki, podstawaOki, porownajOki, sredniaRoczna, stawkaOki } from '../src/lib/oki';

const baza = { oszczednosci: 0, polskie: 0, zagraniczne: 0, stopaO: 4, stopaP: 7, stopaZ: 7, lata: 1, stopaNbp: 3.75 };

describe('konto OKI', () => {
  it('przykłady Ministerstwa Finansów: 0, 17, 9 i 51 zł', () => {
    expect(podatekOki({ oszczednosci: 25000, polskie: 75000, zagraniczne: 0 })).toBe(0);
    expect(podatekOki({ oszczednosci: 25000, polskie: 77000, zagraniczne: 0 })).toBe(17);
    expect(podatekOki({ oszczednosci: 26000, polskie: 0, zagraniczne: 0 })).toBe(9);
    expect(podatekOki({ oszczednosci: 25750, polskie: 80250, zagraniczne: 0 })).toBe(51);
  });
  it('zagraniczne bez zwolnienia nawet przy wolnym limicie', () => {
    expect(podatekOki({ oszczednosci: 25000, polskie: 60000, zagraniczne: 40000 })).toBe(340);
    expect(podstawaOki({ oszczednosci: 10000, polskie: 95000, zagraniczne: 0 })).toEqual({ oszczednosci: 0, polskie: 5000, zagraniczne: 0, zwolnione: 100000 });
  });
  it('stawka od 2028 r.: 19% stopy NBP w dół, co najmniej 0,1%', () => {
    expect(stawkaOki(3.75)).toBeCloseTo(0.0071, 8);
    expect(stawkaOki(3)).toBeCloseTo(0.0057, 8);
    expect(stawkaOki(5.75)).toBeCloseTo(0.0109, 8);
    expect(stawkaOki(0.1)).toBeCloseTo(0.001, 8);
  });
  it('średnia w skali 365 dni', () => {
    expect(Math.round(sredniaRoczna(150000, 184))).toBe(75616);
    expect(Math.round(sredniaRoczna(100000, 90))).toBe(24658);
  });
  it('polskie akcje wygrywają na OKI, globalny ETF przy 7% przegrywa po ok. 24 latach', () => {
    const roz = (lata: number) => { const r = porownajOki({ ...baza, zagraniczne: 100000, lata }); return r.okiRazem - r.zwykleRazem; };
    expect(Math.round(roz(10))).toBe(5026);
    expect(roz(22)).toBeGreaterThan(0);
    expect(roz(25)).toBeLessThan(0);
    const p = porownajOki({ ...baza, polskie: 100000, lata: 20 });
    expect(Math.round(p.okiRazem - p.zwykleRazem)).toBe(31560);
  });
  it('strata: na zwykłym koncie bez podatku, na OKI podatek od nadwyżki zostaje', () => {
    const r = porownajOki({ ...baza, polskie: 200000, stopaP: -20 });
    expect(r.podatekBelki).toBe(0);
    expect(r.podatekRok1).toBe(680);
    expect(r.okiRazem).toBeLessThan(r.zwykleRazem);
  });
});

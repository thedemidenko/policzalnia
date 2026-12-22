import { describe, expect, it } from 'vitest';
import { emeryturaNiemcy, punktyZaRok, wiekEmerytalny } from '../src/lib/emerytura-niemcy';

const baza = { rokUrodzenia: 1960, lataNiemcy: 10, lataPolska: 25, brutto: 3000, od63: false, polskaZl: 0, kurs: 4.43 };

describe('emerytura z Niemiec', () => {
  it('wiek emerytalny według §235 SGB VI', () => {
    expect(wiekEmerytalny(1958)).toBe(66 * 12);
    expect(wiekEmerytalny(1960)).toBe(66 * 12 + 4);
    expect(wiekEmerytalny(1961)).toBe(66 * 12 + 6);
    expect(wiekEmerytalny(1963)).toBe(66 * 12 + 10);
    expect(wiekEmerytalny(1970)).toBe(67 * 12);
  });

  it('punkty: przeciętna pensja = 1, najwyżej 1,95 przy granicy składek', () => {
    expect(punktyZaRok(51944 / 12)).toBeCloseTo(1, 6);
    expect(punktyZaRok(20000)).toBeCloseTo(101400 / 51944, 6);
    expect(emeryturaNiemcy({ ...baza, brutto: 51944 / 12 }).brutto).toBe(425.2);
    expect(emeryturaNiemcy(baza).brutto).toBe(294.69);
  });

  it('staż: poniżej roku Niemcy nie płacą, rok w Niemczech + 4 lata w Polsce wystarczą', () => {
    expect(emeryturaNiemcy({ ...baza, lataNiemcy: 0.5 }).status).toBe('ponizej-roku');
    expect(emeryturaNiemcy({ ...baza, lataNiemcy: 2, lataPolska: 2 }).status).toBe('brak-stazu');
    expect(emeryturaNiemcy({ ...baza, lataNiemcy: 1, lataPolska: 4 }).status).toBe('ok');
  });

  it('od 63 lat: 35 lat stażu i 0,3% mniej za każdy miesiąc', () => {
    const r = emeryturaNiemcy({ ...baza, od63: true });
    expect(r.wiek).toBe(63 * 12);
    expect(r.potracenie).toBeCloseTo(0.12, 6); // 40 miesięcy
    expect(emeryturaNiemcy({ ...baza, od63: true, lataPolska: 20 }).wiek).toBe(66 * 12 + 4);
    expect(emeryturaNiemcy({ ...baza, rokUrodzenia: 1964, od63: true }).potracenie).toBeCloseTo(0.144, 6);
  });

  it('składka zdrowotna 9% tylko przy polskiej emeryturze', () => {
    expect(emeryturaNiemcy(baza).zdrowotna).toBe(0);
    expect(emeryturaNiemcy({ ...baza, polskaZl: 3000 }).zdrowotna).toBe(26.52);
  });

  it('podatek: bez wniosku od pierwszego euro, na wniosek 0, a przy wyższej emeryturze z ZUS wniosek nie przysługuje', () => {
    const r = emeryturaNiemcy({ ...baza, polskaZl: 3000 });
    expect(r.podatekOgraniczony).toBe(476); // zve 2868 €: (914,51 × 0,2868 + 1400) × 0,2868
    expect(r.podatekNaWniosek).toBe(0);
    expect(emeryturaNiemcy({ ...baza, polskaZl: 4500 }).podatekNaWniosek).toBeNull();
  });

  it('progresja: razem ponad 12 348 € podatek pojawia się mimo wniosku', () => {
    const r = emeryturaNiemcy({ ...baza, lataNiemcy: 20, brutto: 4000, polskaZl: 3300 });
    expect(r.podatekNaWniosek!).toBeGreaterThan(0);
    expect(r.podatekNaWniosek!).toBeLessThan(r.podatekOgraniczony);
  });
});

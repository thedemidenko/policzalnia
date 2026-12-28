import { describe, expect, it } from 'vitest';
import { kosztyEgzekucji, mandatPredkosc, mandatTerminy } from '../src/lib/mandat';
describe('mandat', () => {
  it('stawki i punkty na granicach przedziałów', () => {
    const w = (v: number, r = false) => { const x = mandatPredkosc(v, r, 'inna')!; return [x.kwota, x.punkty]; };
    expect([1, 10, 11, 15, 16, 20, 21, 25, 26, 30].map((v) => w(v))).toEqual([[50, 1], [50, 1], [100, 2], [100, 2], [200, 3], [200, 3], [300, 5], [300, 5], [400, 7], [400, 7]]);
    expect([31, 40, 41, 50, 51, 60, 61, 70, 71, 120].map((v) => w(v))).toEqual([[800, 9], [800, 9], [1000, 11], [1000, 11], [1500, 13], [1500, 13], [2000, 14], [2000, 14], [2500, 15], [2500, 15]]);
  });
  it('recydywa podwaja dopiero od 31 km/h', () => {
    expect(mandatPredkosc(30, true, 'inna')).toMatchObject({ kwota: 400, podwojenie: false });
    expect([31, 41, 51, 61, 71].map((v) => mandatPredkosc(v, true, 'inna')!.kwota)).toEqual([1600, 2000, 3000, 4000, 5000]);
  });
  it('zatrzymanie prawa jazdy ponad 50 km/h, nie na autostradzie', () => {
    expect(mandatPredkosc(50, false, 'zabudowany')!.zatrzymanie).toBe(false);
    expect(mandatPredkosc(51, false, 'zabudowany')!.zatrzymanie).toBe(true);
    expect(mandatPredkosc(51, false, 'jednojezdniowa')!.zatrzymanie).toBe(true);
    expect(mandatPredkosc(80, false, 'inna')!.zatrzymanie).toBe(false);
    expect(mandatPredkosc(0, false, 'inna')).toBeNull();
  });
  it('terminy: 7 i 14 dni, trzy lata od odbioru', () => {
    expect(mandatTerminy('kredytowany', '2027-01-11', 500)).toMatchObject({ zaplata: '2027-01-18', przedawnienie: '2030-01-11' });
    expect(mandatTerminy('zaoczny', '2027-01-11', 500)).toEqual({ zaplata: '2027-01-25', przedawnienie: null, koszty: null });
    expect(mandatTerminy('kredytowany', '2028-02-29', 500).przedawnienie).toBe('2031-02-28');
  });
  it('koszty egzekucji z tabeli poradnika', () => {
    expect([100, 500, 1500, 2500].map((k) => kosztyEgzekucji(k).razem)).toEqual([227.6, 667.6, 1767.6, 2867.6]);
  });
});

import { describe, expect, it } from 'vitest';
import { cenaBiletu, ktoDostanie, oszczednosci } from '../src/lib/karta-duzej-rodziny';
import { obliczZasilek } from '../src/lib/zasilek-bezrobotny';
describe('Karta Dużej Rodziny', () => {
  it('troje dzieci do 18 lat – karta dla wszystkich', () => expect(ktoDostanie({ do18: 3, uczaceLubOrzeczenie: 0, pozostale: 0 })).toEqual({ razem: 3, rodzice: true, dzieci: 3 }));
  it('dwoje młodszych i student – karta dla wszystkich', () => expect(ktoDostanie({ do18: 2, uczaceLubOrzeczenie: 1, pozostale: 0 }).dzieci).toBe(3));
  it('dwoje młodszych i dorosłe pracujące – tylko rodzice', () => expect(ktoDostanie({ do18: 2, uczaceLubOrzeczenie: 0, pozostale: 1 })).toMatchObject({ rodzice: true, dzieci: 0 }));
  it('troje samodzielnych dzieci – rodzice dostają kartę', () => expect(ktoDostanie({ do18: 0, uczaceLubOrzeczenie: 0, pozostale: 3 })).toMatchObject({ rodzice: true, dzieci: 0 }));
  it('dwoje dzieci – brak karty', () => expect(ktoDostanie({ do18: 2, uczaceLubOrzeczenie: 0, pozostale: 0 })).toMatchObject({ rodzice: false, dzieci: 0 }));
  it('bilety za 100 zł z wykresu', () => expect([cenaBiletu(100), cenaBiletu(100, 0, true), cenaBiletu(100, 0.37), cenaBiletu(100, 0.37, true), cenaBiletu(100, 0.51, true)]).toEqual([100, 70, 63, 44.1, 34.3]));
  it('przykład rodziny 2+3: 389 zł bez karty, 220,50 zł z kartą', () => { expect(2 * cenaBiletu(100) + 3 * cenaBiletu(100, 0.37)).toBe(389); expect(5 * cenaBiletu(100, 0.37, true)).toBeCloseTo(220.5, 2); });
  it('roczne oszczędności', () => { expect(oszczednosci(1000, 120, 600)).toEqual({ kolej: 370, paliwo: 115.2, sklep: 360, razem: 845.2 }); expect(oszczednosci(-5, 0, 0).razem).toBe(0); });
  it('rok zasiłku zamiast 180 dni – ile więcej na rękę', () => { const f = (dni: number) => obliczZasilek({ data: '2027-01-04', staz20: false, dni, pit2: true } as never).suma.netto; expect(Math.round(f(365) - f(180))).toBe(7861); });
});

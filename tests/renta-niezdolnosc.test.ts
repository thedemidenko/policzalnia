import { describe, expect, it } from 'vitest';
import { obliczRente, wymaganyStaz } from '../src/lib/renta-niezdolnosc';

describe('renta z tytułu niezdolności do pracy (art. 62)', () => {
  it('40 lat, 18 lat składkowych, 2 nieskładkowe, wskaźnik 100%: 24% KB + 1,3%×18 + 0,7%×2 + 0,7%×5', () => {
    const w = obliczRente({ wskaznik: 100, skladkowe: 18, nieskladkowe: 2, wiek: 40 });
    // 1864,81 + 7770,04×(0,234 + 0,014 + 0,035) = 1864,81 + 1818,19 + 108,78 + 271,95
    expect(w.czesci.bazowa).toBe(1864.81);
    expect(w.czesci.skladkowe).toBe(1818.19);
    expect(w.lataHipotetyczne).toBe(5);
    expect(w.brutto).toBe(4063.73);
  });
  it('częściowa – 75%', () => {
    expect(obliczRente({ wskaznik: 100, skladkowe: 18, nieskladkowe: 2, wiek: 40, czesciowa: true }).brutto).toBe(3047.8);
  });
  it('hipotetyczne lata tylko do 60. roku życia; nieskładkowe najwyżej 1/3 składkowych', () => {
    const w = obliczRente({ wskaznik: 100, skladkowe: 6, nieskladkowe: 6, wiek: 57 });
    expect(w.nieskladkoweUwzglednione).toBe(2);
    expect(w.lataHipotetyczne).toBe(3);
  });
  it('niska renta podnoszona do najniższej', () => {
    const w = obliczRente({ wskaznik: 10, skladkowe: 5, wiek: 58, czesciowa: true });
    expect(w.podwyzszona).toBe(true);
    expect(w.brutto).toBe(1483.87);
  });
  it('wymagany staż wg wieku (art. 58)', () => expect([19, 21, 24, 28, 45].map(wymaganyStaz)).toEqual([1, 2, 3, 4, 5]));
});

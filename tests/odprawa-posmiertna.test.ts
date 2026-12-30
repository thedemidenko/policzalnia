import { describe, expect, it } from 'vitest';
import { podzialOdprawy } from '../src/lib/odprawa-posmiertna';
import { obliczOdprawe } from '../src/lib/odprawa';

const baza = { pensja: 8000, staz: 'od10' as const, malzonek: true, dzieci: 2, rodzice: 0, polisa: 0 };
describe('odprawa pośmiertna – podział', () => {
  it('równe części, jedna osoba dostaje połowę', () => {
    expect(podzialOdprawy(baza)).toEqual({ osob: 3, pelna: 24000, razem: 24000, naOsobe: 8000, poPolisie: 8000 });
    expect(podzialOdprawy({ ...baza, dzieci: 0 })).toMatchObject({ osob: 1, razem: 12000, naOsobe: 12000 });
    expect(podzialOdprawy({ ...baza, dzieci: 1 })).toMatchObject({ osob: 2, razem: 24000, naOsobe: 12000 });
  });
  it('nikt nie jest uprawniony: zero', () => {
    expect(podzialOdprawy({ ...baza, malzonek: false, dzieci: 0 })).toMatchObject({ osob: 0, razem: 0, naOsobe: 0, poPolisie: 0 });
  });
  it('polisa opłacona przez firmę: dopłata do różnicy', () => {
    expect(podzialOdprawy({ ...baza, polisa: 5000 }).poPolisie).toBe(3000);
    expect(podzialOdprawy({ ...baza, polisa: 20000 }).poPolisie).toBe(0);
  });
  it('kwoty z tabeli i zgodność z kalkulatorem odprawy', () => {
    for (const [staz, start, pelna] of [['do10', '2020-01-02', 8000], ['od10', '2014-01-02', 24000], ['od15', '2008-01-02', 48000]] as const) {
      expect(podzialOdprawy({ ...baza, staz }).pelna).toBe(pelna);
      for (const n of [1, 2, 4]) {
        const k = obliczOdprawe({ rodzaj: 'posmiertna', wynagrodzenie: 8000, start, koniec: '2026-12-30', uprawnieni: n });
        expect(podzialOdprawy({ ...baza, staz, dzieci: n - 1 }).naOsobe).toBe(k.naOsobe);
      }
    }
  });
});

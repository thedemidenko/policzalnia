import { describe, expect, it } from 'vitest';
import { obliczDodatekStazowy, procentStazowy, ZASADY } from '../src/lib/dodatek-stazowy';

describe('procent dodatku', () => {
  it('samorząd / urzędy / służba cywilna: 0% do 5 lat, 5% po 5 latach, +1% rocznie, 20% po 20 latach', () => {
    const z = ZASADY.samorzad;
    expect([4, 5, 6, 12, 20, 35].map((l) => procentStazowy(l, z))).toEqual([0, 5, 6, 12, 20, 20]);
  });
  it('nauczyciel: 1% za każdy rok od 4. roku pracy – po 3 latach 3%, po 20 latach 20%', () => {
    const z = ZASADY.nauczyciel;
    expect([2, 3, 4, 10, 20, 25].map((l) => procentStazowy(l, z))).toEqual([0, 3, 4, 10, 20, 20]);
  });
});

describe('kwota i kolejny próg', () => {
  it('samorząd, 6000 zł, 8 lat 5 mies.: 8% = 480 zł, za 7 mies. 9% = 540 zł, 20% za 12 lat 7 mies.', () => {
    const w = obliczDodatekStazowy({ grupa: 'samorzad', zasadnicze: 6000, lata: 8, miesiace: 5 });
    expect(w.procent).toBe(8);
    expect(w.dodatek).toBe(480);
    expect(w.rocznie).toBe(5760);
    expect(w.nastepny).toEqual({ zaMiesiecy: 7, procent: 9, dodatek: 540 });
    expect(w.maksZaMiesiecy).toBe(12 * 12 - 5);
  });
  it('przed progiem – dodatek 0, następny po 5 latach', () => {
    const w = obliczDodatekStazowy({ grupa: 'urzad', zasadnicze: 5000, lata: 4, miesiace: 2 });
    expect(w.dodatek).toBe(0);
    expect(w.nastepny).toEqual({ zaMiesiecy: 10, procent: 5, dodatek: 250 });
  });
  it('maksimum – brak kolejnego progu', () => {
    const w = obliczDodatekStazowy({ grupa: 'sluzba', zasadnicze: 7000, lata: 25 });
    expect(w.procent).toBe(20);
    expect(w.nastepny).toBeNull();
    expect(w.maksZaMiesiecy).toBe(0);
  });
  it('własne zasady: od 2 lat 2%, +1%, maks. 10%', () => {
    const w = obliczDodatekStazowy({ grupa: 'wlasne', zasadnicze: 5000, lata: 6, wlasne: { odLat: 2, start: 2, krok: 1, maks: 10 } });
    expect(w.procent).toBe(6);
    expect(w.dodatek).toBe(300);
  });
  it('na rękę – ok. 70% dodatku', () => {
    const w = obliczDodatekStazowy({ grupa: 'samorzad', zasadnicze: 6000, lata: 10, rok: 2027 });
    expect(w.dodatek).toBe(600);
    expect(w.netto).toBeGreaterThan(400);
    expect(w.netto).toBeLessThan(440);
  });
});

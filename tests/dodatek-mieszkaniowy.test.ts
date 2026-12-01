import { describe, it, expect } from 'vitest';
import { obliczDodatek, normatywna } from '../src/lib/dodatek-mieszkaniowy';

describe('dodatek mieszkaniowy', () => {
  it('normatywna powierzchnia', () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8].map((n) => normatywna(n))).toEqual([35, 40, 45, 55, 65, 70, 75, 80]);
    expect(normatywna(2, true)).toBe(55);
  });
  it('emerytka sama, 38 m², dochód 2500 zł, opłaty 900 zł', () => {
    const r = obliczDodatek({ osoby: 1, dochod: 2500, powierzchnia: 38, wydatki: 900 });
    // wydatki na 35 m²: 900/38*35 = 828,95; udział 15% = 375; dodatek 453,95 (< 70% = 580,27)
    expect(r.dodatek).toBe(453.95);
  });
  it('limit 70%', () => {
    const r = obliczDodatek({ osoby: 1, dochod: 500, powierzchnia: 30, wydatki: 800 });
    expect(r.dodatek).toBe(560);
  });
  it('za duże mieszkanie', () => {
    expect(obliczDodatek({ osoby: 1, dochod: 2000, powierzchnia: 46, wydatki: 900 }).powod).toBe('powierzchnia');
    expect(obliczDodatek({ osoby: 1, dochod: 2000, powierzchnia: 46, wydatki: 900, pokoje60: true }).dodatek).toBeGreaterThan(0);
  });
  it('dochód ponad próg – pomniejszenie o nadwyżkę', () => {
    // 1 osoba: próg 3561,42; dochód 3700 → nadwyżka 138,58
    const r = obliczDodatek({ osoby: 1, dochod: 3700, powierzchnia: 35, wydatki: 1200 });
    expect(r.dodatek).toBe(Math.round((1200 - 555 - 138.58) * 100) / 100);
  });
});

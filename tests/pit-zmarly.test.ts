import { describe, it, expect } from 'vitest';
import { wdowaPit, dochodZmarlego } from '../src/lib/pit-zmarly';

describe('PIT za zmarłego – rozliczenie wdowy/wdowca', () => {
  it('emerytura zmarłego: przychód, zaliczki ZUS i brak składek społecznych', () => {
    const o = dochodZmarlego(2026, { rodzaj: 'emerytura', brutto: 3000, miesiecy: 4 });
    expect(o.przychod).toBe(12000);
    expect(o.zaliczki).toBe(4 * 60); // 3000 × 12% − 300 = 60 zł
    expect(o.spoleczne ?? 0).toBe(0);
  });

  it('pensja zmarłego tylko za miesiące przed śmiercią', () => {
    const o = dochodZmarlego(2026, { rodzaj: 'etat', brutto: 6000, miesiecy: 3 });
    expect(o.przychod).toBe(18000);
    expect(o.koszty).toBe(750);
  });

  it('wysoka pensja żyjącego + niski dochód zmarłego = mniejszy podatek', () => {
    const w = wdowaPit({ rok: 2026, brutto: 15000, zmarly: { rodzaj: 'emerytura', brutto: 2500, miesiecy: 3 } });
    expect(w.mozna).toBe(true);
    // zmarły w kwocie wolnej (7500 zł dochodu) + wyjście żyjącego z progu 32%
    expect(w.oszczednosc).toBeGreaterThan(3000);
  });

  it('podobne dochody w pierwszym progu – brak korzyści', () => {
    const w = wdowaPit({ rok: 2026, brutto: 6000, zmarly: { rodzaj: 'etat', brutto: 6000, miesiecy: 12 } });
    expect(Math.abs(w.oszczednosc)).toBeLessThanOrEqual(1); // różnica z zaokrągleń
  });

  it('zmarły nie miał dochodu – zysk z niewykorzystanej kwoty wolnej', () => {
    const w = wdowaPit({ rok: 2026, brutto: 7000, zmarly: { rodzaj: 'emerytura', brutto: 0, miesiecy: 0 } });
    expect(w.oszczednosc).toBe(3600);
  });
});

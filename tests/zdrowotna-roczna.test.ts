import { describe, expect, it } from 'vitest';
import { parametryRoku, rozliczZdrowotna } from '../src/lib/zdrowotna-roczna';

describe('roczne rozliczenie zdrowotnej za 2026 r.', () => {
  it('parametry 2026: minimum 9% × 4806 = 432,54 zł; ryczałt 498,35 / 830,58 / 1495,04 zł', () => {
    const p = parametryRoku(2026);
    expect(p.min).toBe(432.54);
    expect(p.ryczalt).toEqual([498.35, 830.58, 1495.04]);
  });
  it('skala: dochód 120 000 zł → 10 800 zł; wpłacono 9000 zł → dopłata 1800 zł', () => {
    const w = rozliczZdrowotna({ forma: 'skala', rok: 2026, kwota: 120000, zaplacono: 9000 });
    expect(w.nalezna).toBe(10800);
    expect(w.roznica).toBe(1800);
  });
  it('liniowy: dochód 200 000 zł → 9800 zł; odliczenie do limitu 14 100 zł', () => {
    const w = rozliczZdrowotna({ forma: 'liniowy', rok: 2026, kwota: 200000, zaplacono: 10500 });
    expect(w.nalezna).toBe(9800);
    expect(w.roznica).toBe(-700);
    expect(w.odliczenie).toBe(9800);
  });
  it('skala z niskim dochodem – minimum 12 × 432,54 = 5190,48 zł', () => {
    expect(rozliczZdrowotna({ forma: 'skala', rok: 2026, kwota: 30000, zaplacono: 5190.48 }).nalezna).toBe(5190.48);
  });
  it('ryczałt: przychód 80 000 zł → 12 × 830,58 = 9966,96 zł; wpłacono 8 miesięcy po 498,35 i 4 po 830,58', () => {
    const w = rozliczZdrowotna({ forma: 'ryczalt', rok: 2026, kwota: 80000, zaplacono: 8 * 498.35 + 4 * 830.58 });
    expect(w.nalezna).toBe(9966.96);
    expect(w.roznica).toBe(2657.84);
  });
});

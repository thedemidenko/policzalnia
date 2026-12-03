import { describe, expect, it } from 'vitest';
import { rozliczPit11 } from '../src/lib/pit-11';

describe('PIT-11 → PIT-37 za 2026', () => {
  it('6000 zł × 12 bez PIT-2: zwrot 3597 zł (zgodnie z obliczRok)', () => {
    expect(rozliczPit11({ przychod: 72000, koszty: 3000, skladki: 9871.2, zaliczka: 7092 })).toMatchObject({ podstawa: 59129, podatek: 3495, wynik: 3597 });
  });
  it('z PIT-2: dopłata 3 zł', () => expect(rozliczPit11({ przychod: 72000, koszty: 3000, skladki: 9871.2, zaliczka: 3492 }).wynik).toBe(-3));
  it('dochód w kwocie wolnej – zwrot całej zaliczki', () => expect(rozliczPit11({ przychod: 30000, koszty: 3000, skladki: 4113, zaliczka: 500 })).toMatchObject({ podatek: 0, wynik: 500 }));
});

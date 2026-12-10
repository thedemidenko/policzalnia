import { describe, expect, test } from 'vitest';
import { pit36l, limitZdrowotnej } from '../src/lib/pit36l';

describe('PIT-36L (21) – pozycje zeznania', () => {
  test('limit zdrowotnej 2026 i 2027', () => {
    expect(limitZdrowotnej(2026)).toBe(14100);
    expect(limitZdrowotnej(2027)).toBe(15100);
  });

  test('typowa firma: 240 tys. przychodu, zdrowotna poniżej limitu', () => {
    const z = pit36l({ przychod: 240000, koszty: 40000, spoleczne: 20000, zdrowotna: 9800, zaliczkiNalezne: 32000 });
    expect(z.p30).toBe(200000);
    expect(z.p40).toBe(20000);
    expect(z.p41).toBe(9800);
    expect(z.p50).toBe(170200);
    expect(z.p73).toBe(170200);
    expect(z.p74).toBe(32338);
    expect(z.p81).toBe(32338);
    expect(z.p83).toBe(338);
    expect(z.p145).toBe(338);
    expect(z.wynik).toBe(-338);
    expect(z.opp).toBe(485);
  });

  test('zdrowotna ponad limit – odliczenie tylko do 14 100 zł', () => {
    const z = pit36l({ przychod: 600000, koszty: 100000, spoleczne: 20000, zdrowotna: 25000, zaliczkiNalezne: 87000 });
    expect(z.p41).toBe(14100);
    expect(z.zdrowotnaPrzepada).toBe(10900);
  });

  test('zdrowotna częściowo w kosztach – limit wspólny', () => {
    const z = pit36l({ przychod: 300000, koszty: 50000, zdrowotnaWKosztach: 6000, zdrowotna: 9000, spoleczne: 20000, zaliczkiNalezne: 0 });
    expect(z.p41).toBe(8100);
  });

  test('strata w roku – zero podatku, odliczenia nie schodzą poniżej zera', () => {
    const z = pit36l({ przychod: 50000, koszty: 70000, spoleczne: 20000, zdrowotna: 5000, zaliczkiNalezne: 0 });
    expect(z.p30).toBe(0);
    expect(z.p31).toBe(20000);
    expect(z.p40).toBe(0);
    expect(z.p81).toBe(0);
    expect(z.wynik).toBe(0);
  });

  test('IKZE i strata z lat ubiegłych, zaliczki wpłacone wyższe niż należne', () => {
    const z = pit36l({ przychod: 150000, koszty: 30000, spoleczne: 20000, zdrowotna: 6000, strata: 10000, pitO: 10000, zaliczkiNalezne: 14000, zaliczkiWplacone: 15000 });
    expect(z.p39).toBe(10000);
    expect(z.p42).toBe(10000);
    expect(z.p50).toBe(74000);
    expect(z.p81).toBe(14060);
    expect(z.p83).toBe(60);
    expect(z.p146).toBe(940);
  });
});

describe('PIT-36L – przykład z poradnika', () => {
  test('240 tys. przychodu, zdrowotna 4,9% od 180 tys., zaliczki 32 300 zł', () => {
    const z = pit36l({ przychod: 240000, koszty: 40000, spoleczne: 20000, zdrowotna: 8820, zaliczkiNalezne: 32300 });
    expect(z.p50).toBe(171180);
    expect(z.p74).toBe(32524.2);
    expect(z.p81).toBe(32524);
    expect(z.p145).toBe(224);
    expect(z.opp).toBe(487.8);
  });
  test('600 tys. przychodu – zdrowotna 23 520 zł, odliczenie 14 100 zł', () => {
    const z = pit36l({ przychod: 600000, koszty: 100000, spoleczne: 20000, zdrowotna: 23520, zaliczkiNalezne: 0 });
    expect(z.p41).toBe(14100);
    expect(z.zdrowotnaPrzepada).toBe(9420);
    expect(z.p81).toBe(88521);
  });
});

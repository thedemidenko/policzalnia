import { describe, expect, test } from 'vitest';
import { splata, wplataNa, progMalenia } from '../src/lib/karta-kredytowa';

describe('karta kredytowa', () => {
  test('spłata minimalna 3% (min. 50 zł) – 10 000 zł przy 14,5%', () => {
    const w = splata({ saldo: 10000, oproc: 14.5, minProc: 3, minKwota: 50 });
    expect(w.splacony).toBe(true);
    expect(w.miesiace).toBe(141);
    expect(w.odsetki).toBeCloseTo(5987.47, 2);
    expect(w.pierwsza).toBeCloseTo(303.62, 2);
    expect(w.wplaty).toBeCloseTo(10000 + w.odsetki, 1);
  });
  test('wpłata na termin spłaca dokładnie w n miesięcy', () => {
    for (const n of [6, 12, 24, 36, 60]) expect(splata({ saldo: 7300, oproc: 14.5, stala: wplataNa(7300, 14.5, n) }).miesiace).toBe(n);
    expect(wplataNa(10000, 14.5, 24)).toBe(482.5);
  });
  test('wpłata poniżej odsetek – dług nie maleje', () => {
    expect(progMalenia(10000, 14.5)).toBeCloseTo(120.83, 2);
    const w = splata({ saldo: 10000, oproc: 14.5, stala: 100 });
    expect(w.splacony).toBe(false);
    expect(w.miesiace).toBe(Infinity);
  });
  test('zero procent – sama spłata kapitału', () => {
    const w = splata({ saldo: 1000, oproc: 0, stala: 100 });
    expect(w.miesiace).toBe(10);
    expect(w.odsetki).toBe(0);
  });
});

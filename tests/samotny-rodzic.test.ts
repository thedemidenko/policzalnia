import { describe, expect, test } from 'vitest';
import { obliczWspolne } from '../src/lib/wspolne-rozliczenie';
import { obliczRok } from '../src/lib/wynagrodzenie';

// Liczby z poradnika /poradniki/samotny-rodzic-pit/
const zPensji = (brutto: number, dzieci: number) => {
  const r = obliczRok({ rok: 2026, brutto, pit2: 300 });
  return obliczWspolne({ rok: 2026, tryb: 'samotny', dzieci, a: { przychod: r.suma.brutto, koszty: r.suma.koszty, spoleczne: r.suma.spoleczne, zdrowotna: r.suma.zdrowotna, zaliczki: r.suma.zaliczka } });
};

describe('samotny rodzic – przykłady z poradnika', () => {
  test('6000 zł brutto, jedno dziecko: zwrot 1109 zł osobno, 4604 zł jako samotny rodzic', () => {
    const w = zPensji(6000, 1);
    expect(Math.round(w.osobno.saldo)).toBe(1109);
    expect(Math.round(w.razem.saldo)).toBe(4604);
    expect(w.razem.ulgaZwrot).toBe(1112.04);
    expect(w.oszczednosc).toBe(3495);
  });
  test('12 000 zł brutto, jedno dziecko – ulga przepada (limit 112 000 zł), zysk 3852 zł', () => {
    const w = zPensji(12000, 1);
    expect(w.ulga).toBe(0);
    expect(w.oszczednosc).toBe(3852);
  });
  test('maksymalna korzyść 27 600 zł od dochodu 240 000 zł', () => {
    for (const [d, osz] of [[60000, 3600], [120000, 3600], [200000, 19600], [240000, 27600], [300000, 27600]]) {
      const w = obliczWspolne({ rok: 2026, tryb: 'samotny', dzieci: 2, a: { przychod: d } });
      expect(w.osobno.podatekPrzedUlga - w.razem.podatekPrzedUlga).toBe(osz);
    }
  });
});

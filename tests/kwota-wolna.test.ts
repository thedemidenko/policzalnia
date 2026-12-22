import { describe, expect, test } from 'vitest';
import { podatekSkala, efektKwotyWolnej, emerytura, wspolneRozliczenie, pensjaBezPodatku, etat, KWOTA_WOLNA, KWOTA_ZMNIEJSZAJACA } from '../src/lib/kwota-wolna';

describe('kwota wolna od podatku', () => {
  test('skala: 30 000 zł bez podatku, 120 000 zł – 10 800 zł, nadwyżka 32%', () => {
    expect(KWOTA_ZMNIEJSZAJACA / 0.12).toBe(KWOTA_WOLNA);
    expect(podatekSkala(30000)).toBe(0);
    expect(podatekSkala(60000)).toBe(3600);
    expect(podatekSkala(120000)).toBe(10800);
    expect(podatekSkala(150000)).toBe(20400);
  });

  test('efekt kwoty wolnej: 12% dochodu, najwyżej 3600 zł', () => {
    expect(efektKwotyWolnej(10000)).toBe(1200);
    expect(efektKwotyWolnej(30000)).toBe(3600);
    expect(efektKwotyWolnej(500000)).toBe(3600);
    expect(efektKwotyWolnej(-5)).toBe(0);
  });

  test('emerytura: do 2500 zł brutto bez zaliczki, powyżej 12% minus 300 zł', () => {
    expect(emerytura(2500).zaliczka).toBe(0);
    expect(emerytura(2500).netto).toBe(2275);
    expect(emerytura(3500).zaliczka).toBe(120);
    expect(emerytura(3500).podatekRoczny).toBe(1440);
    expect(emerytura(3500, 0).zaliczka).toBe(420);
  });

  test('wspólne rozliczenie z małżonkiem bez dochodów daje drugą kwotę wolną', () => {
    expect(wspolneRozliczenie(60000, 0)).toEqual({ odrebnie: 3600, wspolnie: 0, zysk: 3600 });
    expect(wspolneRozliczenie(100000, 0).zysk).toBe(3600);
    expect(wspolneRozliczenie(60000, 20000).zysk).toBe(1200);
  });

  test('etat 2027: płaca minimalna 4950 zł, PIT-2 300 zł i podział na dwóch płatników', () => {
    const a = etat(2027, 4950);
    expect(a.dochod).toBe(48256);
    expect(a.podatek).toBe(2191);
    expect(a.zaliczkaBezPit2 - a.zaliczkaStyczen).toBe(300);
    const b = etat(2027, 4950, 150);
    expect(b.zaliczkaBezPit2 - b.zaliczkaStyczen).toBe(150);
    expect(b.roznicaZeznanie).toBeGreaterThan(1700);
    expect(pensjaBezPodatku(2027)).toBe(3187);
  });
});

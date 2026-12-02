import { describe, expect, it } from 'vitest';
import { godzinyPelnegoEtatu, minimalnaGodzinowaEtat, podsumujRok, sredniaGodzin, zGodzinowej, zMiesiecznej } from '../src/lib/stawka-godzinowa';

describe('wymiar czasu pracy (KP art. 130)', () => {
  it('2027: 2008 godzin, od 144 h w maju do 176 h', () => {
    expect([1, 5, 7, 12].map((m) => godzinyPelnegoEtatu(2027, m))).toEqual([152, 144, 176, 168]);
    expect(sredniaGodzin(2027)).toBe(167.33);
  });
  it('2026: styczeń 160 h, lipiec 184 h', () => {
    expect(godzinyPelnegoEtatu(2026, 1)).toBe(160);
    expect(godzinyPelnegoEtatu(2026, 7)).toBe(184);
  });
});

describe('pensja → stawka (zgodność z ordio.com: 7000 zł, styczeń 2026)', () => {
  it('7000 zł / 160 h = 43,75 zł brutto, 31,89 zł na rękę za godzinę', () => {
    const s = zMiesiecznej(7000, { rok: 2026, umowa: 'uop' })[0];
    expect(s.stawka).toBe(43.75);
    expect(s.netto).toBe(5101.67);
    expect(s.nettoZaGodzine).toBe(31.89);
  });
  it('płaca minimalna 2027 za godzinę: styczeń 32,57 zł, maj 34,38 zł, lipiec 28,13 zł', () => {
    expect([1, 5, 7].map((m) => minimalnaGodzinowaEtat(2027, m))).toEqual([32.57, 34.38, 28.13]);
  });
  it('pół etatu – godziny o połowę', () => {
    expect(zMiesiecznej(3000, { rok: 2027, umowa: 'uop', etat: 0.5 })[4].godziny).toBe(72);
  });
});

describe('stawka → pensja: różne wypłaty w różnych miesiącach', () => {
  it('40 zł/h w 2027: maj 5760 zł, lipiec 7040 zł, rok 80 320 zł', () => {
    const m = zGodzinowej(40, { rok: 2027, umowa: 'uop' });
    expect(m[4].brutto).toBe(5760);
    expect(m[6].brutto).toBe(7040);
    expect(podsumujRok(m).brutto).toBe(80320);
  });
  it('30 zł/h na etacie w maju 2027 = 4320 zł < 4950 – wyrównanie 630 zł (art. 7)', () => {
    const maj = zGodzinowej(30, { rok: 2027, umowa: 'uop' })[4];
    expect(maj.wyrownanie).toBe(630);
    expect(maj.brutto).toBe(4950);
  });
  it('zlecenie poniżej 32,30 zł w 2027 – ostrzeżenie', () => {
    const m = zGodzinowej(30, { rok: 2027, umowa: 'zlecenie', godzinyZlecenia: 100 })[0];
    expect(m.ponizejMinimum).toBe(true);
    expect(m.brutto).toBe(3000);
    expect(m.wyrownanie).toBe(0);
  });
});

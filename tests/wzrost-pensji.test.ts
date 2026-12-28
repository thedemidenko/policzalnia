import { describe, expect, it } from 'vitest';
import med from '../src/data/mediana.json';
import { csvWzrost, cytat, INFLACJA_POLROCZA, klasa, POLSKA, powiat, RANKING, realnie, WOJEWODZKIE, WOJEWODZTWA, zmianaProc } from '../src/lib/wzrost-pensji';

describe('gdzie rosną pensje', () => {
  it('liczy wzrost i wzrost ponad inflację', () => {
    expect(zmianaProc(110, 100)).toBeCloseTo(10, 9);
    expect(realnie(10, 10)).toBeCloseTo(0, 9);
    expect(realnie(5, 3)).toBeCloseTo(1.9417, 3);
    expect(INFLACJA_POLROCZA).toBeCloseTo(2.667, 2);
  });
  it('ma 380 powiatów z rozsądnymi danymi', () => {
    expect(RANKING).toHaveLength(380);
    for (const p of RANKING) { expect(p.teraz, p.nazwa).toBeGreaterThan(5500); expect(p.proc, p.nazwa).toBeGreaterThan(0); expect(p.proc, p.nazwa).toBeLessThan(15); }
    expect(RANKING.filter((p) => p.miesiecy < 6).map((p) => p.nazwa)).toEqual(['kielecki']);
  });
  it('skrajne wyniki, na których opiera się tekst', () => {
    expect(RANKING[0].nazwa).toBe('włoszczowski');
    expect(RANKING[379].nazwa).toBe('Jastrzębie-Zdrój');
    expect(RANKING.slice(-4).every((p) => p.woj === 'śląskie')).toBe(true);
    expect(RANKING.every((p) => p.realnie > 0)).toBe(true);
    expect(POLSKA.proc).toBeCloseTo(6.95, 1);
  });
  it('Warszawa zgadza się z tablicą GUS za czerwiec 2026 (mediana.json)', () => {
    const cze = (med.powiaty as [string, string, string, number][]).find((p) => p[0] === 'Warszawa')![3];
    expect(Math.abs(powiat('1465').teraz / cze - 1)).toBeLessThan(0.05);
  });
  it('klasy, miasta, województwa, cytat, CSV', () => {
    expect([4.94, 4.96, 6.44, 7.46, 10].map(klasa)).toEqual([0, 1, 2, 5, 5]);
    expect(WOJEWODZKIE).toHaveLength(18);
    expect(WOJEWODZTWA).toHaveLength(16);
    expect(cytat(powiat('2467'))).toContain('Jastrzębie-Zdrój (woj. śląskie)');
    const w = csvWzrost().trim().split('\r\n');
    expect(w).toHaveLength(381); expect(new Set(w.map((x) => x.split(';').length))).toEqual(new Set([12]));
  });
});

import { describe, expect, it } from 'vitest';
import mapa from '../src/data/mapa-powiaty.json';
import { csvRanking, cytat, klasa, lataPracy, mediana, POWIATY, powiat, RANKING, WOJEWODZKIE } from '../src/lib/mieszkanie-lata';

describe('ile lat pracy na mieszkanie', () => {
  it('liczy lata: 50 m² po 12 000 zł przy 5000 zł na rękę = 10 lat', () => {
    expect(lataPracy(12000, 5000)).toBe(10);
    expect(lataPracy(12000, 5000, 100)).toBe(20);
    expect(lataPracy(12000, 5000, 50, 25)).toBe(40);
    expect(lataPracy(12000, 0)).toBeNaN();
  });
  it('ma 380 powiatów, każdy z ceną, pensją i kształtem na mapie', () => {
    expect(POWIATY).toHaveLength(380);
    expect(new Set(POWIATY.map((p) => p.t)).size).toBe(380);
    for (const p of POWIATY) {
      expect(p.cena, p.nazwa).toBeGreaterThan(1500);
      expect(p.netto, p.nazwa).toBeGreaterThan(3500);
      expect((mapa.pow as Record<string, string>)[p.t], p.nazwa).toMatch(/^M\d/);
    }
  });
  it('poza rankingiem są tylko powiaty z mniej niż 30 transakcjami', () => {
    expect(RANKING.every((p) => p.transakcje >= 30)).toBe(true);
    expect(POWIATY.filter((p) => p.miejsce === 0).every((p) => p.transakcje < 30)).toBe(true);
    expect(RANKING.map((p) => p.miejsce)).toEqual(RANKING.map((_, i) => i + 1));
  });
  it('zgadza się z niezależnym wyliczeniem (Warszawa, tatrzański, górowski)', () => {
    expect(powiat('1465').lata).toBeCloseTo(9.24, 1);
    expect(powiat('1217').lata).toBeCloseTo(15.15, 1);
    expect(powiat('0204').lata).toBeCloseTo(2.58, 1);
    expect(RANKING[0].nazwa).toBe('tatrzański');
  });
  it('miasta wojewódzkie mają właściwe kody', () => {
    expect(WOJEWODZKIE.map((p) => p.nazwa).sort((a, b) => a.localeCompare(b, 'pl'))).toEqual(['Białystok', 'Bydgoszcz', 'Gdańsk', 'Gorzów Wielkopolski', 'Katowice', 'Kielce', 'Kraków', 'Lublin', 'Łódź', 'Olsztyn', 'Opole', 'Poznań', 'Rzeszów', 'Szczecin', 'Toruń', 'Warszawa', 'Wrocław', 'Zielona Góra']);
  });
  it('klasy mapy, mediana, cytat i CSV', () => {
    expect([3.94, 3.96, 6.99, 8.94, 9, 15].map(klasa)).toEqual([0, 1, 4, 4, 5, 5]);
    expect(mediana([3, 1, 2, 10])).toBe(2.5);
    expect(cytat(powiat('1465'), 9.24, 50)).toContain('Warszawa (woj. mazowieckie): na mieszkanie o powierzchni 50 m²');
    expect(cytat(powiat('2009'), 3.2, 50)).toContain('niepewny');
    const w = csvRanking().trim().split('\r\n');
    expect(w).toHaveLength(381);
    expect(new Set(w.map((x) => x.split(';').length))).toEqual(new Set([12]));
  });
});

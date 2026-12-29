import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { odnowienia, odsetkiDzienne, planLimitu } from '../src/lib/limit-w-koncie';
import { odsetkiMaksymalne } from '../src/lib/karta-kredytowa';
import { oblicz } from '../src/lib/gotowkowy';
const md = readFileSync('src/content/poradniki/jak-splacic-kredyt-odnawialny.md', 'utf8');
const plan = (dlug: number, miesiace: number, limit = dlug) => planLimitu({ dlug, limit, oproc: 14.5, prowizja: 2.5, miesiace });
const pln = (n: number) => { const z = String(Math.round(n)); return z.length > 4 ? z.replace(/(\d{3})$/, ' $1') : z; };
describe('spłata kredytu odnawialnego', () => {
  it('oprocentowanie z poradnika to obecne odsetki maksymalne', () => {
    expect(odsetkiMaksymalne('2026-12-29')).toBe(14.5);
  });
  it('tabela miesięcznych kwot', () => {
    for (const d of [3000, 5000, 10000, 20000]) {
      const [a, b, c] = [6, 12, 24].map((m) => pln(plan(d, m).wplata));
      expect(md).toContain(`| ${pln(d)} zł | ${a} zł | **${b} zł** | ${c} zł |`);
    }
  });
  it('odsetki i koszt bez zmian', () => {
    expect([6, 12, 24].map((m) => Math.round(plan(10000, m).odsetki))).toEqual([427, 803, 1580]);
    expect(plan(10000, 12).kosztBezZmian).toBe(1450);
    expect(plan(5000, 12)).toMatchObject({ prowizje: 0, kosztBezZmian: 725, rocznie: 850 });
    expect(Math.round(plan(5000, 12).odsetki)).toBe(401);
  });
  it('prowizja za odnowienie: od limitu, raz na rok, nie w miesiącu końca spłaty', () => {
    expect([3, 12, 13, 24, 25, 36].map(odnowienia)).toEqual([0, 0, 1, 1, 2, 2]);
    expect(plan(10000, 24, 20000).prowizje).toBe(500);
    expect(plan(10000, 24, 5000).prowizje).toBe(250); // limit nie niższy niż dług
  });
  it('odsetki dzienne z tabeli', () => {
    const t = (k: number) => [10, 30].map((d) => odsetkiDzienne(k, 14.5, d).toFixed(2).replace('.', ','));
    for (const k of [1000, 5000, 10000]) expect(md).toContain(`| ${pln(k)} zł | ${t(k)[0]} zł | ${t(k)[1]} zł |`);
    expect(Math.round(10000 * 0.04 * 0.81)).toBe(324);
  });
  it('wykres: limit a kredyt gotówkowy', () => {
    const g = (prowizja: number) => Math.round(oblicz({ kwota: 10000, miesiace: 24, oprocentowanie: 10, prowizja }).koszt);
    expect([g(0), g(5), g(8)]).toEqual([1075, 1575, 1875]);
    expect(Math.round(plan(10000, 24).koszt)).toBe(1830);
  });
});

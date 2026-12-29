import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { terminKontroli } from '../src/lib/kontrola-l4';
import { obliczL4 } from '../src/lib/l4';
const md = readFileSync('src/content/poradniki/kontrola-l4.md', 'utf8');
const pln = (n: number) => { const z = String(Math.round(n)); return z.length > 4 ? z.replace(/(\d{3})$/, ' $1') : z; };
const wiersz = (b: number) => `| ${pln(b)} zł | ${[7, 14, 30].map((d) => `${pln(obliczL4({ forma: 'uop', brutto: b, dni: d }).razem)} zł`).join(' | ')} |`;
describe('kontrola L4', () => {
  it('terminy w dniach', () => {
    expect(terminKontroli('adres', '2027-01-30')).toBe('2027-02-02');
    expect(terminKontroli('protokol', '2026-12-29')).toBe('2027-01-05');
    expect(terminKontroli('inna', '2027-02-20')).toBe('2027-03-06');
    expect(terminKontroli('wezwanie', '2027-01-11')).toBe('2027-01-11');
    expect(terminKontroli('nieobecnosc', '2027-01-11')).toBeNull();
  });
  it('odwołanie: miesiąc, sobota i święto przechodzą na dzień roboczy', () => {
    expect(terminKontroli('decyzja', '2027-01-12')).toBe('2027-02-12');
    expect(terminKontroli('decyzja', '2027-01-31')).toBe('2027-03-01'); // 28.02 to niedziela
    expect(terminKontroli('decyzja', '2026-12-01')).toBe('2027-01-04'); // 1.01 święto, potem weekend
  });
  it('tabela kwot zgodna z kalkulatorem L4', () => { for (const b of [4950, 6000, 8000, 10000]) expect(md).toContain(wiersz(b)); });
  it('dane ZUS: udział i średnia', () => {
    expect(Math.round(15.7 / 318.7 * 100)).toBe(5);
    expect(Math.round(27.2e6 / 15.7e3 / 10) * 10).toBe(1730);
    expect(Math.round((111.6 + 108.1 + 99) * 10) / 10).toBe(318.7);
  });
});

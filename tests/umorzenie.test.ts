import { describe, expect, it } from 'vitest';
import { podatekOdUmorzenia, type Umorzenie } from '../src/lib/umorzenie';

describe('podatek od umorzonego kredytu', () => {
  it('kredyt mieszkaniowy sprzed 15.01.2015 – bez podatku', () => {
    expect(podatekOdUmorzenia('hipoteka', 150000, 80000)).toMatchObject({ wolne: 150000, opodatkowane: 0, podatek: 0, stawki: '' });
  });
  it('ta sama kwota bez zaniechania: 40 000 zł (przykład z poradnika)', () => {
    expect(podatekOdUmorzenia('inny', 150000, 80000)).toMatchObject({ podatek: 40000, stawki: '12% i 32%' });
  });
  it('kredyt częściowo na inny cel – proporcjonalnie (85% na mieszkanie)', () => {
    expect(podatekOdUmorzenia('hipoteka', 100000, 60000, 0.85)).toMatchObject({ wolne: 85000, opodatkowane: 15000, podatek: 1800, stawki: '12%' });
  });
  it('tabela z poradnika', () => {
    const t = (d: number) => [20000, 50000, 100000].map((k) => podatekOdUmorzenia('inny', k, d).podatek);
    expect(t(0)).toEqual([0, 2400, 8400]);
    expect(t(60000)).toEqual([2400, 6000, 20000]);
    expect(t(100000)).toEqual([2400, 12000, 28000]);
    expect(t(150000)).toEqual([6400, 16000, 32000]);
  });
  it('bez innych dochodów działa kwota wolna', () => {
    expect(podatekOdUmorzenia('inny', 30000, 0)).toMatchObject({ podatek: 0, stawki: 'kwota wolna' });
  });
  it('zwrot nadpłaty, upadłość i przedawnienie – bez podatku', () => {
    for (const r of ['zwrot', 'upadlosc', 'przedawnienie'] as Umorzenie[]) expect(podatekOdUmorzenia(r, 90000, 200000).podatek).toBe(0);
  });
});

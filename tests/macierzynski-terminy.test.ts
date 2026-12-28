import { describe, expect, it } from 'vitest';
import { terminyMacierzynskiego as t } from '../src/lib/macierzynski-terminy';
import { obliczMacierzynski, podstawaZasilku } from '../src/lib/macierzynski';
const data = (r: ReturnType<typeof t>, id: string) => r.terminy.find((x) => x.id === id)?.data;

describe('terminy urlopu macierzyńskiego', () => {
  it('jedno dziecko, poród 10 maja 2027 r.', () => {
    const r = t({ porod: '2027-05-10', dzieci: 1, przed: 0 });
    expect(r.start).toBe('2027-05-10'); expect(r.koniec).toBe('2027-09-26'); expect(r.rodzicielski).toBe('2027-09-27');
    expect(data(r, 'wniosek-815')).toBe('2027-05-31'); expect(data(r, 'powrot')).toBe('2027-08-16');
    expect(data(r, 'wniosek-taty')).toBe('2027-08-02'); expect(data(r, 'wniosek-rodz')).toBe('2027-09-06'); expect(data(r, 'wniosek-przed')).toBeUndefined();
  });
  it('koniec zgadza się z kalkulatorem urlopu', () => {
    for (const dzieci of [1, 2, 3, 4, 5] as const) for (const przed of [0, 3, 6]) {
      const k = obliczMacierzynski({ porod: '2027-05-10', dzieci, przed, wariant: '10070', podstawaMamy: 5000 });
      expect(t({ porod: '2027-05-10', dzieci, przed }).koniec).toBe(k.okresy[0].do);
    }
  });
  it('dwa tygodnie przed porodem', () => {
    const r = t({ porod: '2027-05-10', dzieci: 1, przed: 2 });
    expect(r.start).toBe('2027-04-26'); expect(data(r, 'wniosek-przed')).toBe('2027-04-12'); expect(r.koniec).toBe('2027-09-12'); expect(r.poPorodzie).toBe(18);
  });
  it('przy 6 tygodniach przed porodem i jednym dziecku nie zostaje nic dla taty', () => {
    const r = t({ porod: '2027-05-10', dzieci: 1, przed: 6 });
    expect(r.poPorodzie).toBe(14); expect(data(r, 'powrot')).toBeUndefined();
    expect(data(t({ porod: '2027-05-10', dzieci: 2, przed: 6 }), 'powrot')).toBe('2027-08-16');
  });
  it('81,5% wygrywa, gdy wspólne tygodnie bierze tata z wyższą pensją', () => {
    const p = (tata: number) => obliczMacierzynski({ porod: '2027-05-10', dzieci: 1, wariant: '815', podstawaMamy: podstawaZasilku(6000), podstawaTaty: podstawaZasilku(tata), rodzicielskiMamy: 9, tataWspolne: 23 }).porownanie;
    expect(p(12000).wariant815).toBeGreaterThan(p(12000).wariant10070); expect(p(5000).wariant815).toBeLessThan(p(5000).wariant10070);
  });
  it('liczby z poradnika: 100% i 70% kontra 81,5% przy 7000 zł', () => {
    const p = (dzieci: 1 | 2, rodzicielskiMamy: number) => { const r = obliczMacierzynski({ porod: '2027-05-10', dzieci, wariant: '815', podstawaMamy: podstawaZasilku(7000), rodzicielskiMamy }).porownanie; return [Math.round(r.wariant10070), Math.round(r.wariant815)]; };
    expect(p(1, 32)).toEqual([59759, 59730]); expect(p(1, 16)).toEqual([43973, 41352]); expect(p(1, 8)).toEqual([36081, 32163]);
    expect(p(2, 34)).toEqual([77235, 74663]); expect(p(1, 0)).toEqual([28188, 28188]);
  });
});

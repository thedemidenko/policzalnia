import { describe, expect, it } from 'vitest';
import { godzinyMiesiaca, pensja, procentWyslugi, srednie, stawka } from '../src/lib/nauczyciel';
const d = { stopien: 'dyplomowany' as const, mgr: true, lata: 10, wychowawca: false, wies: false };
describe('wynagrodzenie nauczycieli', () => {
  it('stawki 2027 to prognoza +3% z zaokrągleniem do złotego', () => {
    expect((['poczatkujacy', 'mianowany', 'dyplomowany'] as const).map((s) => [stawka(2027, s, true), stawka(2027, s, false)])).toEqual([[5467, 5333], [5633, 5470], [6589, 5734]]);
  });
  it('średnie ustawowe 2026 i 2027', () => {
    expect((['poczatkujacy', 'mianowany', 'dyplomowany'] as const).map((s) => [srednie(2026, s), srednie(2027, s)])).toEqual([[6872.47, 7078.65], [8060.92, 8302.75], [10300.06, 10609.07]]);
  });
  it('wysługa: nic do 3 lat, potem 1% za rok, najwyżej 20%', () => { expect([0, 2, 3, 10, 20, 35].map(procentWyslugi)).toEqual([0, 0, 3, 10, 20, 20]); });
  it('miesięczne godziny pensum', () => { expect([18, 20, 22, 25, 26, 30].map(godzinyMiesiaca)).toEqual([75, 83, 92, 104, 108, 125]); });
  it('dyplomowany z 10 latami stażu w 2026 r.', () => { expect(pensja(2026, d)).toMatchObject({ brutto: 7036.7, godzina: 85.29 }); expect(pensja(2026, d).netto).toBeCloseTo(5126.4, 0); });
  it('wychowawstwo i dodatek wiejski', () => { expect(pensja(2027, { ...d, wychowawca: true, wies: true })).toMatchObject({ zasadnicza: 6589, wysluga: 658.9, wiejski: 658.9, wychowawstwo: 300, brutto: 8206.8 }); });
});

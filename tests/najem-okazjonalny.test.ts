import { describe, expect, test } from 'vitest';
import { kosztyOproznienia, najemOkazjonalny, taksaOswiadczenia, zwrotKaucji } from '../src/lib/najem-okazjonalny';

const b = { czynsz: 3000, krotnosc: 2, rok: 2026, wypisy: 2, stronAktu: 3, podpisWlasciciela: true, start: '2027-01-01' };

describe('najem okazjonalny', () => {
  test('taksa – 1/10 płacy minimalnej', () => {
    expect(taksaOswiadczenia(2026)).toBe(480.6);
    expect(taksaOswiadczenia(2027)).toBe(495);
  });
  test('koszty u notariusza z VAT', () => {
    const w = najemOkazjonalny(b);
    expect(w.pozycje.map((p) => p.brutto)).toEqual([591.14, 88.56, 73.8]);
    expect(w.notariusz).toBe(753.5);
    expect(najemOkazjonalny({ ...b, rok: 2027, wypisy: 0, podpisWlasciciela: false }).notariusz).toBe(608.85);
  });
  test('kaucja – limit 6 czynszów, zwykły najem 12', () => {
    const w = najemOkazjonalny({ ...b, krotnosc: 9 });
    expect(w.kaucja).toBe(18000);
    expect(w.kaucjaMaks).toBe(18000);
    expect(w.kaucjaMaksZwykly).toBe(36000);
  });
  test('terminy: zgłoszenie do US w 14 dni, umowa najwyżej 10 lat', () => {
    const w = najemOkazjonalny(b);
    expect(w.terminUS).toBe('2027-01-15');
    expect(w.najdluzejDo).toBe('2036-12-31');
    expect(najemOkazjonalny({ ...b, start: '' }).terminUS).toBe('');
  });
  test('waloryzacja kaucji i koszty opróżnienia', () => {
    expect(zwrotKaucji(6000, 3000, 3300)).toEqual({ zwaloryzowana: 6600, doZwrotu: 6600 });
    expect(zwrotKaucji(6000, 3000, 2800, 1000)).toEqual({ zwaloryzowana: 6000, doZwrotu: 5000 });
    expect(kosztyOproznienia().razem).toBe(1623.8);
  });
});

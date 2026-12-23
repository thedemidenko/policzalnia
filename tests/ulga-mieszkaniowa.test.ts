import { describe, expect, it } from 'vitest';
import { obliczUlge as u, odsetkiPoTerminie, terminPit39, terminWydatkow } from '../src/lib/ulga-mieszkaniowa';
const b = { przychod: 500000, koszty: 380000 };
describe('ulga mieszkaniowa', () => {
  it('tabela z poradnika', () => expect([0, 120000, 250000, 400000, 500000].map((zakup) => u({ ...b, zakup }).podatek)).toEqual([22800, 17328, 11400, 4560, 0]));
  it('zakup, kredyt i remont sumują się', () => expect(u({ ...b, zakup: 100000, kredyt: 100000, remont: 50000 })).toMatchObject({ uznane: 250000, brak: 250000, podatek: 11400 }));
  it('meble wolnostojące nie zmieniają podatku', () => expect(u({ ...b, zakup: 250000, nieuznane: 90000 }).podatek).toBe(11400));
  it('wydatki powyżej ceny sprzedaży nie dają więcej', () => expect(u({ ...b, zakup: 900000 })).toMatchObject({ uznane: 500000, brak: 0, podatek: 0 }));
  it('sprzedaż ze stratą – brak podatku', () => expect(u({ przychod: 300000, koszty: 380000 })).toMatchObject({ dochod: 0, podatek: 0, podatekBezUlgi: 0 }));
  it('każde 10 000 zł przy darowiźnie obniża podatek o 1900 zł (wykres)', () => {
    for (const [koszty, ile] of [[450000, 190], [380000, 456], [250000, 950], [0, 1900]]) expect(u({ przychod: 500000, koszty }).podatek - u({ przychod: 500000, koszty, zakup: 10000 }).podatek).toBe(ile);
  });
  it('terminy', () => { expect(terminWydatkow(2023)).toBe('2026-12-31'); expect(terminWydatkow(2027)).toBe('2030-12-31'); expect(terminPit39(2026)).toBe('2027-04-30'); });
  it('odsetki po terminie z przykładu', () => { expect(odsetkiPoTerminie(22800, 2023, '2027-01-31')).toBe(7847); expect(odsetkiPoTerminie(0, 2023, '2027-01-31')).toBe(0); });
});

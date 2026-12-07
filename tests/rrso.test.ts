import { describe, it, expect } from 'vitest';
import { jednorazowa, lataMiedzy, limityJednorazowej, limityRat, mpkk, procent2, rrso, zHarmonogramu, zRat } from '../src/lib/rrso';
import { rataRowna } from '../src/lib/hipoteczny';

describe('RRSO', () => {
  it('wzór z załącznika – prosty przykład', () => {
    // 1000 zł, spłata 1200 zł po 1,5 roku → 1,2^(1/1,5) − 1
    expect(rrso([{ t: 0, kwota: 1000 }, { t: 1.5, kwota: -1200 }])).toBeCloseTo(Math.pow(1.2, 1 / 1.5) - 1, 10);
    expect(rrso([{ t: 0, kwota: 1000 }])).toBeNaN();
  });
  it('zgodność z kalkulatorem kredytu gotówkowego (30 000 zł, 48 rat po 753,69 zł → 9,92%)', () => {
    const w = zRat({ kwota: 30000, rata: 753.69, liczba: 48 });
    expect(procent2(w.rrso)).toBe(9.92);
    expect(w.koszt).toBe(6177.12);
    expect(w.stopaRat * 100).toBeCloseTo(9.5, 2);
  });
  it('raty 0% – bez opłat RRSO 0, z prowizją z góry rośnie', () => {
    expect(procent2(zRat({ kwota: 3000, rata: 100, liczba: 30 }).rrso)).toBe(0);
    const z = zRat({ kwota: 3000, rata: 100, liczba: 30, oplataZGory: 150 });
    expect(z.koszt).toBe(150);
    expect(z.rrso).toBeGreaterThan(0.04);
    expect(z.rrso).toBeLessThan(0.05);
  });
  it('rozdzielenie odsetek i kosztów pozaodsetkowych przy znanym oprocentowaniu', () => {
    const rata = Math.round(rataRowna(11000, 0.1 / 12, 24) * 100) / 100;
    const w = zRat({ kwota: 10000, rata, liczba: 24, nominalne: 10, oplataMies: 20 });
    expect(Math.abs(w.kapital! - 11000)).toBeLessThan(1);
    expect(Math.abs(w.pozaodsetkowe! - (1000 + 480))).toBeLessThan(1);
    expect(w.odsetki! + w.kapital!).toBeCloseTo(rata * 24, 1);
  });
  it('chwilówka i limity art. 36a', () => {
    const j = jednorazowa(1000, 1100, 30);
    expect(j.koszt).toBe(100);
    expect(j.rrso).toBeCloseTo(Math.pow(1.1, 365 / 30) - 1, 10);
    expect(mpkk(1000, 29)).toBe(50);
    expect(mpkk(1000, 30)).toBe(108.22);
    expect(mpkk(10000, 365 * 5)).toBe(4500);
    const l = limityJednorazowej(1000, 30, 14.5);
    expect(l.odsetkiMax).toBe(11.92);
    expect(l.kosztMax).toBe(120.14);
  });
  it('limity dla rat: najwyższe legalne RRSO > odsetek maksymalnych', () => {
    const l = limityRat(10000, 24, 14.5);
    expect(l.mpkk).toBe(3000);
    expect(l.rrsoMax).toBeGreaterThan(0.145);
    expect(l.kosztMax).toBeCloseTo(3000 + l.odsetkiMax, 2);
  });
  it('lata między datami: rocznice i lata przestępne', () => {
    expect(lataMiedzy('2026-01-15', '2027-01-15')).toBe(1);
    expect(lataMiedzy('2027-01-01', '2027-07-02')).toBeCloseTo(182 / 365, 12);
    expect(lataMiedzy('2028-01-01', '2028-07-01')).toBeCloseTo(182 / 366, 12);
    expect(lataMiedzy('2028-02-29', '2029-02-28')).toBe(1);
  });
  it('harmonogram z datami', () => {
    const h = zHarmonogramu([{ data: '2027-01-10', kwota: 1000 }, { data: '2027-01-10', kwota: -50 }, { data: '2028-01-10', kwota: -1100 }]);
    expect(h.koszt).toBe(150);
    expect(h.dni).toBe(365);
    expect(h.rrso).toBeCloseTo(1100 / 950 - 1, 8);
  });
});

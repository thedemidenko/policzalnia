import { describe, expect, it } from 'vitest';
import { miesiaceOdprawy, obliczOdprawe, pensjeEmerytalnej } from '../src/lib/odprawa';

const s = (lata: number, miesiace = 0, dni = 0) => ({ lata, miesiace, dni });

describe('liczba miesięcznych wynagrodzeń', () => {
  it('zwolnienie: < 2 lata – 1, od 2 do 8 lat – 2, ponad 8 lat – 3', () => {
    expect(miesiaceOdprawy('zwolnienie', s(1, 11, 30))).toBe(1);
    expect(miesiaceOdprawy('zwolnienie', s(2))).toBe(2);
    expect(miesiaceOdprawy('zwolnienie', s(8))).toBe(2);
    expect(miesiaceOdprawy('zwolnienie', s(8, 0, 1))).toBe(3);
  });
  it('pośmiertna: < 10 lat – 1, ≥ 10 lat – 3, ≥ 15 lat – 6', () => {
    expect(miesiaceOdprawy('posmiertna', s(9, 11))).toBe(1);
    expect(miesiaceOdprawy('posmiertna', s(10))).toBe(3);
    expect(miesiaceOdprawy('posmiertna', s(15))).toBe(6);
  });
  it('emerytalna zawsze 1', () => expect(miesiaceOdprawy('emerytalna', s(40))).toBe(1));
});

describe('kwoty', () => {
  it('emerytalna 6000 zł: zaliczka 12% = 720 zł, na rękę 5280 zł (bez ZUS)', () => {
    const w = obliczOdprawe({ rodzaj: 'emerytalna', wynagrodzenie: 6000, start: '1990-01-01', koniec: '2027-03-31' });
    expect(w.brutto).toBe(6000);
    expect(w.podatek).toBe(720);
    expect(w.netto).toBe(5280);
  });
  it('zwolnienie po 10 latach przy 30 000 zł: 90 000 zł → limit 15 × 4950 = 74 250 zł (2027)', () => {
    const w = obliczOdprawe({ rodzaj: 'zwolnienie', wynagrodzenie: 30000, start: '2016-01-01', koniec: '2027-01-31' });
    expect(w.miesiecy).toBe(3);
    expect(w.pelna).toBe(90000);
    expect(w.limit).toBe(74250);
    expect(w.brutto).toBe(74250);
  });
  it('limit w 2026 r.: 15 × 4806 = 72 090 zł', () => {
    expect(obliczOdprawe({ rodzaj: 'zwolnienie', wynagrodzenie: 30000, start: '2010-01-01', koniec: '2026-12-31' }).limit).toBe(72090);
  });
  it('pośmiertna po 16 latach, 7000 zł: 42 000 zł; jedna osoba – połowa 21 000 zł; trzy osoby – po 14 000 zł, bez podatku', () => {
    expect(obliczOdprawe({ rodzaj: 'posmiertna', wynagrodzenie: 7000, start: '2010-01-01', koniec: '2026-06-30', uprawnieni: 1 }).brutto).toBe(21000);
    const w = obliczOdprawe({ rodzaj: 'posmiertna', wynagrodzenie: 7000, start: '2010-01-01', koniec: '2026-06-30', uprawnieni: 3 });
    expect(w.brutto).toBe(42000);
    expect(w.naOsobe).toBe(14000);
    expect(w.podatek).toBe(0);
  });
});

describe('odprawa emerytalna – przepisy szczególne', () => {
  it('progi stażu', () => {
    expect(pensjeEmerytalnej('kp', 40)).toBe(1);
    expect([9, 10, 14, 15, 19, 20].map((l) => pensjeEmerytalnej('samorzad', l))).toEqual([1, 2, 2, 3, 3, 6]);
    expect(pensjeEmerytalnej('nauczyciel', 25)).toBe(6);
    expect(pensjeEmerytalnej('sc', 5)).toBe(3);
    expect(pensjeEmerytalnej('sc', 20)).toBe(6);
  });
});

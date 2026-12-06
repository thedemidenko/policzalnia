import { describe, it, expect } from 'vitest';
import { terminSpadku, kosztOdrzucenia, kosztStwierdzenia, testWydziedziczenia } from '../src/lib/spadek';

describe('terminSpadku', () => {
  it('6 miesięcy – ten sam dzień miesiąca', () => {
    expect(terminSpadku('2026-03-10')).toEqual({ koniec: '2026-09-10', przesuniety: false });
  });
  it('brak dnia w miesiącu – ostatni dzień (art. 112)', () => {
    expect(terminSpadku('2026-08-31').koniec).toBe('2027-03-01'); // 28.02.2027 to niedziela → poniedziałek
  });
  it('sobota → poniedziałek (art. 115)', () => {
    const t = terminSpadku('2026-06-05'); // 5.12.2026 = sobota
    expect(t).toEqual({ koniec: '2026-12-07', przesuniety: true });
  });
});

describe('koszty', () => {
  it('odrzucenie u notariusza: 100 zł + 2 str. wypisu + VAT', () => {
    expect(kosztOdrzucenia(1, 'notariusz').naOsobe).toBe(152.52);
    expect(kosztOdrzucenia(3, 'sad').razem).toBe(300);
  });
  it('poświadczenie dziedziczenia: 2 spadkobierców razem, bez testamentu', () => {
    const x = kosztStwierdzenia({ spadkobiercy: 2, testament: 'brak', razem: true });
    expect(x.netto).toBe(200 + 200 + 2 * 4 * 12);
    expect(x.notariusz).toBe(610.08);
    expect(x.sad).toBe(100);
  });
  it('projekt protokołu, gdy nie wszyscy przyjdą', () => {
    const x = kosztStwierdzenia({ spadkobiercy: 3, testament: 'windykacyjny', razem: false });
    expect(x.netto).toBe(200 + 200 + 200 + 100 + 300 + 3 * 4 * 12);
  });
});

describe('testWydziedziczenia', () => {
  it('testament ręczny z powodem z katalogu – skuteczne', () => {
    expect(testWydziedziczenia({ forma: 'wlasnoreczny', przyczynaWpisana: true, przyczyna: 'obowiazki', przebaczenie: false, maDzieci: false }).skuteczne).toBe(true);
  });
  it('wydruk albo przebaczenie – nieskuteczne', () => {
    expect(testWydziedziczenia({ forma: 'komputer', przyczynaWpisana: true, przyczyna: 'obowiazki', przebaczenie: false, maDzieci: false }).skuteczne).toBe(false);
    expect(testWydziedziczenia({ forma: 'notarialny', przyczynaWpisana: true, przyczyna: 'zasady', przebaczenie: true, maDzieci: true }).bledy.length).toBe(1);
  });
});

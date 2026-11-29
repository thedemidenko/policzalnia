import { describe, expect, it } from 'vitest';
import { obliczSprzedaz } from '../src/lib/sprzedaz-mieszkania';

describe('podatek od sprzedaży mieszkania', () => {
  it('5 lat od końca roku nabycia: kupione w 2021 r. – bez podatku od 2027 r.', () => {
    expect(obliczSprzedaz({ cena: 600000, nabycie: 'kupno', rokNabycia: 2021, rokSprzedazy: 2026, kosztNabycia: 400000 }).poPieciuLatach).toBe(false);
    const w = obliczSprzedaz({ cena: 600000, nabycie: 'kupno', rokNabycia: 2021, rokSprzedazy: 2027, kosztNabycia: 400000 });
    expect(w.poPieciuLatach).toBe(true);
    expect(w.podatek).toBe(0);
  });
  it('kupno 450 000, sprzedaż 600 000 minus 15 000 kosztów: dochód 135 000, podatek 19% = 25 650 zł', () => {
    const w = obliczSprzedaz({ cena: 600000, kosztyZbycia: 15000, nabycie: 'kupno', rokNabycia: 2023, rokSprzedazy: 2026, kosztNabycia: 450000 });
    expect(w.dochod).toBe(135000);
    expect(w.podatek).toBe(25650);
  });
  it('ulga mieszkaniowa: połowa przychodu wydana na nowe mieszkanie – połowa dochodu zwolniona', () => {
    const w = obliczSprzedaz({ cena: 600000, nabycie: 'kupno', rokNabycia: 2023, rokSprzedazy: 2026, kosztNabycia: 400000, wydatkiMieszkaniowe: 300000 });
    expect(w.zwolniony).toBe(100000);
    expect(w.podatek).toBe(19000);
    expect(obliczSprzedaz({ cena: 600000, nabycie: 'kupno', rokNabycia: 2023, rokSprzedazy: 2026, kosztNabycia: 400000, wydatkiMieszkaniowe: 600000 }).podatek).toBe(0);
  });
  it('darowizna: kosztem tylko nakłady i podatek od darowizny', () => {
    const w = obliczSprzedaz({ cena: 500000, nabycie: 'darowizna', rokNabycia: 2024, rokSprzedazy: 2026, naklady: 30000, podatekSD: 0 });
    expect(w.dochod).toBe(470000);
    expect(w.podatek).toBe(89300);
  });
  it('spadek – 5 lat liczone od nabycia przez spadkodawcę (np. 2010)', () => {
    expect(obliczSprzedaz({ cena: 500000, nabycie: 'spadek', rokNabycia: 2010, rokSprzedazy: 2026 }).podatek).toBe(0);
  });
});

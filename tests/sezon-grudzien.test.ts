import { describe, it, expect } from 'vitest';
import { koniecRoku } from '../src/lib/koniec-roku';
import { zwrot, dodajMiesiace } from '../src/lib/konsument';

describe('koniecRoku', () => {
  const baza = { dzialalnosc: false, dochod: 100000, ikzeWplacone: 0, ikzeDoplata: 0, darowizna: 0, internet: 0 };
  it('skala 12%: IKZE do limitu, internet do 760 zł', () => {
    const w = koniecRoku({ ...baza, forma: 'skala12', ikzeWplacone: 5000, ikzeDoplata: 20000, internet: 1000 });
    expect(w.limitIkze).toBe(11304);
    expect(w.ikzeWolne).toBe(6304);
    expect(w.pozycje[0].odliczenie).toBe(6304);
    expect(w.pozycje[2].odliczenie).toBe(760);
    expect(w.razem).toBe(Math.round((6304 + 760) * 0.12 * 100) / 100);
  });
  it('JDG ma wyższy limit IKZE', () => {
    expect(koniecRoku({ ...baza, forma: 'liniowy', dzialalnosc: true }).limitIkze).toBe(16956);
  });
  it('liniowy: bez internetu, darowizna tylko na kształcenie zawodowe', () => {
    const w = koniecRoku({ ...baza, forma: 'liniowy', darowizna: 1000, internet: 500 });
    expect(w.darowiznaOk).toBe(false);
    expect(w.razem).toBe(0);
    const s = koniecRoku({ ...baza, forma: 'liniowy', darowizna: 1000, darowiznaSzkola: true });
    expect(s.pozycje[1].oszczednosc).toBe(190);
  });
  it('darowizny do 6% dochodu', () => {
    const w = koniecRoku({ ...baza, forma: 'skala32', dochod: 10000, darowizna: 5000 });
    expect(w.limitDarowizn).toBe(600);
    expect(w.pozycje[1].oszczednosc).toBe(192);
  });
  it('ryczałt 12%', () => {
    expect(koniecRoku({ ...baza, forma: 'ryczalt', stawkaRyczaltu: 12, ikzeDoplata: 1000 }).razem).toBe(120);
  });
});

describe('zwrot', () => {
  it('internet: 14 dni od odbioru, reklamacja 2 lata', () => {
    expect(zwrot({ kanal: 'internet', data: '2026-12-20', towar: 'zwykly' })).toEqual({
      ustawowy: '2027-01-03', sklepowy: null, reklamacjaDo: '2028-12-20', wyjatek: false,
    });
  });
  it('brak pouczenia: +12 miesięcy', () => {
    expect(zwrot({ kanal: 'internet', data: '2026-12-20', towar: 'zwykly', pouczenie: false }).ustawowy).toBe('2028-01-03');
  });
  it('sklep stacjonarny: tylko regulamin', () => {
    const w = zwrot({ kanal: 'stacjonarny', data: '2026-12-20', towar: 'zwykly', regulamin: 30 });
    expect(w.ustawowy).toBeNull();
    expect(w.sklepowy).toBe('2027-01-19');
  });
  it('wyjątki z art. 38', () => {
    expect(zwrot({ kanal: 'internet', data: '2026-12-20', towar: 'higiena' }).ustawowy).toBeNull();
  });
  it('dodajMiesiace – koniec miesiąca', () => {
    expect(dodajMiesiace('2026-08-31', 6)).toBe('2027-02-28');
    expect(dodajMiesiace('2026-02-28', 24)).toBe('2028-02-28');
  });
});

import { describe, expect, test } from 'vitest';
import { swiadczenieRodzicielskie, terminWniosku } from '../src/lib/swiadczenie-rodzicielskie';

describe('świadczenie rodzicielskie (art. 17c ustawy o świadczeniach rodzinnych)', () => {
  test('jedno dziecko – 52 tygodnie od dnia porodu, niepełne miesiące proporcjonalnie, w górę do 10 gr', () => {
    const w = swiadczenieRodzicielskie({ porod: '2026-01-15' });
    expect(w.tygodnie).toBe(52);
    expect(w.do).toBe('2027-01-13');
    expect(w.miesiace[0]).toMatchObject({ miesiac: '2026-01', dni: 17, kwota: 548.4 });
    expect(w.miesiace.at(-1)).toMatchObject({ miesiac: '2027-01', dni: 13, kwota: 419.4 });
    expect(w.miesiace.length).toBe(13);
    expect(w.suma).toBe(11967.8);
    expect(w.utracone).toBe(0);
  });

  test('bliźnięta – 65 tygodni, wcześniak – wydłużenie o tygodnie w szpitalu', () => {
    expect(swiadczenieRodzicielskie({ porod: '2026-03-01', dzieci: 2 }).tygodnie).toBe(65);
    expect(swiadczenieRodzicielskie({ porod: '2026-03-01', dzieci: 7 }).tygodnie).toBe(71);
    const w = swiadczenieRodzicielskie({ porod: '2026-03-01', wydluzenie: 6 });
    expect(w.tygodnie).toBe(58);
    expect(w.do).toBe('2027-04-10');
  });

  test('termin 3 miesięcy – koniec miesiąca, gdy brak tego dnia', () => {
    expect(terminWniosku('2026-01-15')).toBe('2026-04-15');
    expect(terminWniosku('2026-11-30')).toBe('2027-02-28');
  });

  test('wniosek po terminie – od miesiąca wniosku, wcześniejsze miesiące przepadają', () => {
    const w = swiadczenieRodzicielskie({ porod: '2026-01-15', wniosek: '2026-05-20' });
    expect(w.wTerminie).toBe(false);
    expect(w.utracone).toBe(3548.4);
    expect(w.suma).toBe(8419.4);
    const ok = swiadczenieRodzicielskie({ porod: '2026-01-15', wniosek: '2026-04-15' });
    expect(ok.wTerminie).toBe(true);
    expect(ok.utracone).toBe(0);
  });

  test('matka z zasiłkiem dla bezrobotnych – różnica do 1000 zł', () => {
    const w = swiadczenieRodzicielskie({ porod: '2026-02-01', zasilekBezrobotny: 1450 * 0.88 });
    expect(w.kwotaMiesieczna).toBe(0);
    const v = swiadczenieRodzicielskie({ porod: '2026-02-01', zasilekBezrobotny: 650 });
    expect(v.kwotaMiesieczna).toBe(350);
    expect(v.miesiace[0]).toMatchObject({ miesiac: '2026-02', dni: 28, kwota: 350 });
  });
});

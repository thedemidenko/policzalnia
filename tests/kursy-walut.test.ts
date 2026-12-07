import { describe, it, expect } from 'vitest';
import { dodajDni, kawalkiZakresu, liczbaZTekstu, parsujListe, ponad5proc, przelicz, roznicaKursowa, wybierzNotowanie, zakresDla } from '../src/lib/kursy-walut';

const not = [
  { data: '2026-12-02', kurs: 4.40 },
  { data: '2026-12-03', kurs: 4.41 },
  { data: '2026-12-04', kurs: 4.42 },
  { data: '2026-12-07', kurs: 4.44 },
];

describe('kursy walut NBP', () => {
  it('kurs z ostatniego dnia roboczego przed datą', () => {
    expect(wybierzNotowanie(not, '2026-12-07')!.data).toBe('2026-12-04'); // poniedziałek → piątek
    expect(wybierzNotowanie(not, '2026-12-06')!.data).toBe('2026-12-04'); // niedziela
    expect(wybierzNotowanie(not, '2026-12-07', 'z-dnia')!.data).toBe('2026-12-07');
    expect(wybierzNotowanie(not, '2026-12-02')).toBeNull();
    expect(dodajDni('2026-03-01', -1)).toBe('2026-02-28');
    expect(zakresDla('2026-12-07', 'a')).toEqual({ od: '2026-11-23', do: '2026-12-06' });
    expect(zakresDla('2026-12-07', 'b', 'z-dnia')).toEqual({ od: '2026-11-16', do: '2026-12-07' });
  });
  it('różnice kursowe – przychód i koszt, płatności częściowe', () => {
    const p = roznicaKursowa('przychod', 1000, 4.30, [{ kwota: 600, kurs: 4.35 }, { kwota: 300, kurs: 4.25 }]);
    expect(p.wartoscNbp).toBe(4300);
    expect(p.pozycje[0].roznica).toBe(30);
    expect(p.pozycje[1].roznica).toBe(-15);
    expect(p.roznica).toBe(15);
    expect(p.nieoplacone).toBe(100);
    const k = roznicaKursowa('koszt', 1000, 4.30, [{ kwota: 1000, kurs: 4.20 }]);
    expect(k.roznica).toBe(100); // zapłacono mniej złotych – dodatnia
    expect(roznicaKursowa('koszt', 1000, 4.30, [{ kwota: 1000, kurs: 4.40 }]).roznica).toBe(-100);
    expect(przelicz(123.45, 4.4395)).toBe(548.06);
  });
  it('reguła 5%', () => {
    expect(ponad5proc(4.62, 4.40)).toBe(false);
    expect(ponad5proc(4.63, 4.40)).toBe(true);
    expect(ponad5proc(4.17, 4.40)).toBe(true);
  });
  it('liczby w różnych zapisach', () => {
    expect(liczbaZTekstu('1 234,56')).toBe(1234.56);
    expect(liczbaZTekstu('1,234.56')).toBe(1234.56);
    expect(liczbaZTekstu('1234.5')).toBe(1234.5);
    expect(liczbaZTekstu('1.234.567')).toBe(1234567);
    expect(liczbaZTekstu('−50,5')).toBe(-50.5);
    expect(liczbaZTekstu('abc')).toBeNull();
  });
  it('wklejona lista transakcji', () => {
    const kody = new Set(['USD', 'EUR']);
    const { wiersze, bledy } = parsujListe('2026-03-16;1250,50;USD;zakup AAPL\n15.04.2026\t-300\tEUR\tdywidenda\n\nbez daty 100\n2026-02-30;10', kody);
    expect(wiersze).toHaveLength(2);
    expect(wiersze[0]).toEqual({ linia: 1, data: '2026-03-16', kwota: 1250.5, waluta: 'USD', opis: 'zakup AAPL' });
    expect(wiersze[1]).toMatchObject({ data: '2026-04-15', kwota: -300, waluta: 'EUR', opis: 'dywidenda' });
    expect(bledy).toEqual([4, 5]);
    expect(parsujListe('2026-05-04 99.90 USD', kody).wiersze[0]).toMatchObject({ kwota: 99.9, waluta: 'USD' });
  });
  it('podział zakresu na kawałki ≤ 90 dni', () => {
    const k = kawalkiZakresu('2026-01-01', '2026-12-31');
    expect(k[0]).toEqual({ od: '2026-01-01', do: '2026-03-31' });
    expect(k.at(-1)!.do).toBe('2026-12-31');
    expect(k).toHaveLength(5);
  });
});

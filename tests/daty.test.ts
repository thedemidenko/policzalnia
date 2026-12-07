import { describe, it, expect } from 'vitest';
import { dodaj, dodajMiesiace, lataMiesiaceDni, oDacie, poprawna, roznica, terminKc, tydzienIso, ukonczenie, wiek } from '../src/lib/daty';

describe('kalkulator dat', () => {
  it('różnica między datami – styczeń 2026', () => {
    const r = roznica('2026-01-31', '2026-01-01');
    expect(r.dni).toBe(30);
    expect(r.dniWlacznie).toBe(31);
    expect([r.tygodnie, r.resztaDni]).toEqual([4, 2]);
    expect([r.robocze, r.soboty, r.niedziele, r.swieta]).toEqual([20, 5, 4, 2]);
    expect(r.bezRoboczych).toBe(false);
    expect(roznica('1990-05-10', '2026-12-07').bezRoboczych).toBe(true);
  });
  it('lata, miesiące, dni – koniec miesiąca jak w art. 112 KC', () => {
    expect(lataMiesiaceDni('2024-01-31', '2024-03-01')).toEqual({ lata: 0, miesiace: 1, dni: 1 });
    expect(lataMiesiaceDni('2024-01-31', '2024-02-29')).toEqual({ lata: 0, miesiace: 1, dni: 0 });
    expect(lataMiesiaceDni('2020-06-15', '2026-12-07')).toEqual({ lata: 6, miesiace: 5, dni: 22 });
    expect(lataMiesiaceDni('2026-12-07', '2026-12-07')).toEqual({ lata: 0, miesiace: 0, dni: 0 });
  });
  it('dodawanie i odejmowanie', () => {
    expect(dodajMiesiace('2027-01-31', 1)).toBe('2027-02-28');
    expect(dodajMiesiace('2028-01-31', 1)).toBe('2028-02-29');
    expect(dodajMiesiace('2027-03-31', -1)).toBe('2027-02-28');
    expect(dodaj('2026-12-07', 100, 'dni')).toBe('2027-03-17');
    expect(dodaj('2026-12-07', -2, 'tygodnie')).toBe('2026-11-23');
    expect(dodaj('2024-02-29', 1, 'lata')).toBe('2025-02-28');
  });
  it('termin wg KC – art. 111, 112, 114, 115', () => {
    // 1 miesiąc od 31.01.2027 → 28.02.2027 (niedziela) → poniedziałek 1.03.2027
    expect(terminKc('2027-01-31', 1, 'miesiace')).toEqual({ koniec: '2027-02-28', koniecRoboczy: '2027-03-01', przesuniety: true, koniecMiesiaca: true });
    // 14 dni od 11.12.2026 → 25.12 (Boże Narodzenie) → 26.12 (sobota, święto) → 27.12 (niedziela) → 28.12
    expect(terminKc('2026-12-11', 14, 'dni')).toMatchObject({ koniec: '2026-12-25', koniecRoboczy: '2026-12-28' });
    // 7 dni od środy → środa, bez przesunięcia
    expect(terminKc('2026-12-02', 7, 'dni')).toMatchObject({ koniec: '2026-12-09', przesuniety: false });
    // art. 114: 2 miesiące = 60 dni
    expect(terminKc('2027-01-01', 2, 'miesiace', false).koniec).toBe('2027-03-02');
    expect(terminKc('2027-01-01', 1, 'lata', false).koniec).toBe('2028-01-01');
  });
  it('wiek i ukończenie lat (29 lutego)', () => {
    const w = wiek('1990-05-10', '2026-12-07');
    expect([w.lata, w.miesiace, w.dni]).toEqual([36, 6, 27]);
    expect(w.nastepne).toBe('2027-05-10');
    expect(w.zaIleDni).toBe(154);
    expect(w.dniZycia).toBe(13360);
    expect(ukonczenie('2008-02-29', 18)).toBe('2026-02-28');
    expect(ukonczenie('2000-12-07', 26)).toBe('2026-12-07');
    const u = wiek('2000-12-07', '2026-12-07');
    expect([u.lata, u.dzisUrodziny, u.zaIleDni]).toEqual([26, true, 0]);
    const p = wiek('2004-02-29', '2027-02-28');
    expect([p.lata, p.miesiace, p.dni, p.dzisUrodziny]).toEqual([23, 0, 0, true]);
  });
  it('tydzień ISO i informacje o dacie', () => {
    expect(tydzienIso('2026-01-01')).toEqual({ rok: 2026, tydzien: 1 });
    expect(tydzienIso('2027-01-01')).toEqual({ rok: 2026, tydzien: 53 });
    expect(tydzienIso('2024-12-30')).toEqual({ rok: 2025, tydzien: 1 });
    expect(tydzienIso('2021-01-03')).toEqual({ rok: 2020, tydzien: 53 });
    expect(tydzienIso('2026-12-07')).toEqual({ rok: 2026, tydzien: 50 });
    const o = oDacie('2026-12-07');
    expect([o.dzienTygodnia, o.dzienRoku, o.dniDoKonca, o.kwartal, o.przestepny]).toEqual([1, 341, 24, 4, false]);
    expect(oDacie('2026-11-11').swieto).toBe('Narodowe Święto Niepodległości');
    expect(poprawna('2027-02-29')).toBe(false);
    expect(poprawna('2028-02-29')).toBe(true);
  });
});

import { describe, expect, it } from 'vitest';
import { dodajMiesiace, koniecOkresu, obliczWypowiedzenie, osiagniety, staz } from '../src/lib/wypowiedzenie';

describe('liczenie końca okresu (art. 30 § 2¹ KP)', () => {
  it('2 tygodnie: doręczenie w czwartek 2.01.2025 → od niedzieli 5.01 do soboty 18.01.2025 (przykład Infor)', () => {
    expect(koniecOkresu('2025-01-02', { typ: 'tyg', n: 2 })).toBe('2025-01-18');
  });
  it('2 tygodnie: środa 20.06.2018 → sobota 7.07.2018', () => {
    expect(koniecOkresu('2018-06-20', { typ: 'tyg', n: 2 })).toBe('2018-07-07');
  });
  it('doręczenie w niedzielę – okres biegnie od następnej niedzieli', () => {
    expect(koniecOkresu('2026-12-06', { typ: 'tyg', n: 2 })).toBe('2026-12-26');
  });
  it('1 miesiąc: 15.01.2027 → 28.02.2027; 31.01.2027 → 28.02.2027; 3 miesiące: 30.11.2026 → 28.02.2027', () => {
    expect(koniecOkresu('2027-01-15', { typ: 'mies', n: 1 })).toBe('2027-02-28');
    expect(koniecOkresu('2027-01-31', { typ: 'mies', n: 1 })).toBe('2027-02-28');
    expect(koniecOkresu('2026-11-30', { typ: 'mies', n: 3 })).toBe('2027-02-28');
  });
  it('3 dni robocze bez niedziel i świąt: piątek 4.12.2026 → sobota i poniedziałek, wtorek 8.12.2026', () => {
    expect(koniecOkresu('2026-12-04', { typ: 'dni', n: 3 })).toBe('2026-12-08');
  });
  it('3 dni robocze z Wigilią (święto od 2025 r.) i świętami: 22.12.2026 → 23, 28, 29 grudnia', () => {
    expect(koniecOkresu('2026-12-22', { typ: 'dni', n: 3 })).toBe('2026-12-29');
  });
});

describe('staż u pracodawcy', () => {
  it('od 1.06.2026 pełne 6 miesięcy 30.11.2026', () => {
    expect(osiagniety('2026-06-01', '2026-11-29', 6)).toBe(false);
    expect(osiagniety('2026-06-01', '2026-11-30', 6)).toBe(true);
    expect(staz('2026-06-01', '2026-11-30')).toEqual({ lata: 0, miesiace: 6, dni: 0 });
    expect(staz('2026-06-01', '2026-12-10')).toEqual({ lata: 0, miesiace: 6, dni: 10 });
  });
  it('dodajMiesiace: 31.08 + 6 = 28.02', () => {
    expect(dodajMiesiace('2026-08-31', 6)).toBe('2027-02-28');
  });
});

describe('okres wypowiedzenia (art. 36 KP)', () => {
  it('staż 2 lata → 1 miesiąc', () => {
    const w = obliczWypowiedzenie({ rodzaj: 'nieokreslony', start: '2024-10-01', doreczenie: '2026-12-01', kto: 'pracownik' });
    expect(w.nazwa).toBe('1 miesiąc');
    expect(w.koniec).toBe('2027-01-31');
  });
  it('staż 6 miesięcy osiągnięty w trakcie 2 tygodni → wydłużenie do 1 miesiąca', () => {
    const w = obliczWypowiedzenie({ rodzaj: 'nieokreslony', start: '2026-06-10', doreczenie: '2026-11-30', kto: 'pracodawca' });
    expect(w.wydluzony).toBe(true);
    expect(w.nazwa).toBe('1 miesiąc');
    expect(w.koniec).toBe('2026-12-31');
    expect(w.dniNaPoszukiwanie).toBe(2);
  });
  it('3 lata w trakcie 1 miesiąca → 3 miesiące', () => {
    const w = obliczWypowiedzenie({ rodzaj: 'nieokreslony', start: '2024-01-15', doreczenie: '2026-12-20', kto: 'pracownik' });
    expect(w.nazwa).toBe('3 miesiące');
    expect(w.koniec).toBe('2027-03-31');
  });
  it('odpowiedzialność materialna: krótki staż → 1 miesiąc', () => {
    const w = obliczWypowiedzenie({ rodzaj: 'nieokreslony', start: '2026-10-01', doreczenie: '2026-11-10', kto: 'pracownik', materialna: true });
    expect(w.nazwa).toBe('1 miesiąc');
  });
  it('skrócenie 3 miesięcy do 1 miesiąca (art. 36¹) i 3 dni na poszukiwanie pracy', () => {
    const w = obliczWypowiedzenie({ rodzaj: 'nieokreslony', start: '2015-01-01', doreczenie: '2026-12-10', kto: 'pracodawca', skrocenie: true });
    expect(w.skrocony).toBe(true);
    expect(w.koniec).toBe('2027-03-31');
    expect(w.rozwiazanie).toBe('2027-01-31');
    expect(w.dniNaPoszukiwanie).toBe(3);
  });
  it('umowa na czas określony kończy się wcześniej niż wypowiedzenie', () => {
    const w = obliczWypowiedzenie({ rodzaj: 'okreslony', start: '2025-01-01', doreczenie: '2026-12-10', kto: 'pracodawca', koniecUmowy: '2026-12-31' });
    expect(w.koniec).toBe('2027-01-31');
    expect(w.rozwiazanie).toBe('2026-12-31');
    expect(w.wczesniejKoniecUmowy).toBe(true);
  });
  it('okres próbny 3 miesiące → 2 tygodnie; próbny do 2 tygodni → 3 dni robocze', () => {
    expect(obliczWypowiedzenie({ rodzaj: 'probny', probny: '3mies', start: '2026-11-01', doreczenie: '2026-12-02', kto: 'pracodawca' }).nazwa).toBe('2 tygodnie');
    expect(obliczWypowiedzenie({ rodzaj: 'probny', probny: 'do2tyg', start: '2026-12-01', doreczenie: '2026-12-04', kto: 'pracownik' }).koniec).toBe('2026-12-08');
  });
});

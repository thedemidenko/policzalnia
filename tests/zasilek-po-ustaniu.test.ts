import { describe, expect, test } from 'vitest';
import { zasilekPoUstaniu, limitPodstawy } from '../src/lib/zasilek-po-ustaniu';

const baza = { brutto: 6000, placaMinimalna: 4806 };

describe('zasiłek chorobowy po ustaniu zatrudnienia', () => {
  test('L4 trwa w chwili końca umowy – ZUS płaci do 91 dni', () => {
    const w = zasilekPoUstaniu({ ...baza, koniecUmowy: '2026-12-31', poczatekL4: '2026-12-15', koniecL4: '2027-06-30' });
    expect(w.dniPo).toBe(181);
    expect(w.dniPlatne).toBe(91);
    expect(w.dniBez).toBe(90);
    expect(w.koniecWyplaty).toBe('2027-04-01');
    // podstawa 6000 − 13,71% = 5177,40; 80% / 30 = 138,06 zł dziennie
    expect(w.podstawa).toBe(5177.4);
    expect(w.stawkaDzienna).toBe(138.06);
    expect(w.brutto).toBe(12563.46);
    expect(w.zaliczka).toBe(1508);
  });
  test('okres zasiłkowy wykorzystany wcześniej skraca wypłatę', () => {
    const w = zasilekPoUstaniu({ ...baza, koniecUmowy: '2026-12-31', poczatekL4: '2026-12-01', koniecL4: '2027-03-31', wczesniej: 120 });
    // 182 − 120 − 31 dni w grudniu = 31 dni po ustaniu
    expect(w.dniPlatne).toBe(31);
  });
  test('choroba 10 dni po końcu umowy, 30 dni – przysługuje', () => {
    const w = zasilekPoUstaniu({ ...baza, koniecUmowy: '2026-11-30', poczatekL4: '2026-12-10', koniecL4: '2027-01-08' });
    expect(w.przysluguje).toBe(true);
    expect(w.dniPlatne).toBe(30);
  });
  test('choroba po końcu umowy krótsza niż 30 dni – nie przysługuje', () => {
    const w = zasilekPoUstaniu({ ...baza, koniecUmowy: '2026-11-30', poczatekL4: '2026-12-10', koniecL4: '2026-12-30' });
    expect(w.przysluguje).toBe(false);
  });
  test('choroba 15 dni po końcu umowy – nie przysługuje, chyba że zakaźna', () => {
    expect(zasilekPoUstaniu({ ...baza, koniecUmowy: '2026-11-30', poczatekL4: '2026-12-15', koniecL4: '2027-01-31' }).przysluguje).toBe(false);
    expect(zasilekPoUstaniu({ ...baza, koniecUmowy: '2026-11-30', poczatekL4: '2026-12-15', koniecL4: '2027-01-31', zakazna: true }).przysluguje).toBe(true);
    expect(zasilekPoUstaniu({ ...baza, koniecUmowy: '2026-11-30', poczatekL4: '2027-03-01', koniecL4: '2027-04-30', zakazna: true }).przysluguje).toBe(false);
  });
  test('ciąża – bez limitu 91 dni, 100%, do 270 dni', () => {
    const w = zasilekPoUstaniu({ ...baza, koniecUmowy: '2026-12-31', poczatekL4: '2026-12-01', koniecL4: '2027-08-31', przyczyna: 'ciaza' });
    expect(w.procent).toBe(100);
    expect(w.dniPlatne).toBe(270 - 31);
  });
  test('limit podstawy 100% przeciętnego wynagrodzenia', () => {
    const w = zasilekPoUstaniu({ brutto: 15000, koniecUmowy: '2026-12-31', poczatekL4: '2026-12-20', koniecL4: '2027-02-28' });
    expect(w.podstawaPrzedLimitem).toBe(12943.5);
    expect(w.podstawa).toBe(9317.01);
    expect(limitPodstawy('2026-10-15').kwota).toBe(9233.13);
    expect(limitPodstawy('2027-03-10').niepewne).toBe(true);
  });
  test('wyłączenia', () => {
    expect(zasilekPoUstaniu({ ...baza, koniecUmowy: '2026-12-31', poczatekL4: '2026-12-15', koniecL4: '2027-02-28', wykluczenie: true }).przysluguje).toBe(false);
    expect(zasilekPoUstaniu({ ...baza, koniecUmowy: '2026-12-31', poczatekL4: '2026-12-15', koniecL4: '2027-02-28', bezWyczekiwania: true }).przysluguje).toBe(false);
  });
});

import { describe, expect, it } from 'vitest';
import { koniecPrawaDoLeczenia, pelneMiesiace, utraconaPensja, wypoczynkowyPoPowrocie as wyp } from '../src/lib/urlop-bezplatny';

describe('urlop bezpłatny', () => {
  it('pełne miesiące: kalendarzowe, a reszta po 30 dni', () => {
    expect(pelneMiesiace('2027-04-01', '2027-05-31')).toBe(2);
    expect(pelneMiesiace('2027-02-01', '2027-02-28')).toBe(1);
    expect(pelneMiesiace('2027-03-15', '2027-04-14')).toBe(1); // 17 + 14 = 31 dni
    expect(pelneMiesiace('2027-03-15', '2027-04-12')).toBe(0); // 29 dni
  });
  it('dwa miesiące w ciągu roku: 26 dni → 22, 20 dni → 17', () => {
    expect(wyp('2027-04-01', '2027-05-31', 26)).toEqual({ rok: 2027, dni: 22, minus: 4 });
    expect(wyp('2027-04-01', '2027-05-31', 20).dni).toBe(17);
  });
  it('urlop krótszy niż miesiąc nie zmniejsza wypoczynkowego', () => {
    expect(wyp('2027-06-07', '2027-06-25', 26)).toEqual({ rok: 2027, dni: 26, minus: 0 });
  });
  it('powrót w następnym roku: liczą się miesiące od powrotu', () => {
    expect(wyp('2026-10-01', '2027-04-30', 26).dni).toBe(18); // maj–grudzień: 8/12 × 26 = 17,33
    expect(wyp('2027-01-01', '2027-06-30', 20).dni).toBe(10);
  });
  it('pensja: cały miesiąc i część miesiąca według godzin', () => {
    expect(utraconaPensja(6000, '2027-04-01', '2027-04-30').kwota).toBe(6000);
    const w = utraconaPensja(6000, '2027-06-07', '2027-06-11');
    expect(w.dniRobocze).toBe(5);
    expect(w.kwota).toBe(1363.6); // czerwiec 2027: 176 h, 34,09 zł × 40 h
  });
  it('leczenie na NFZ kończy się po 30 dniach urlopu', () => {
    expect(koniecPrawaDoLeczenia('2027-04-01', '2027-05-31')).toBe('2027-05-01');
    expect(koniecPrawaDoLeczenia('2027-04-01', '2027-04-30')).toBeNull();
  });
  it('odwrócone daty dają zero', () => {
    expect(utraconaPensja(6000, '2027-05-01', '2027-04-01')).toEqual({ kwota: 0, dniRobocze: 0 });
    expect(pelneMiesiace('2027-05-01', '2027-04-01')).toBe(0);
  });
});

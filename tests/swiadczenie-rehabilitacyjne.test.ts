import { describe, expect, it } from 'vitest';
import { swiadczenieRehabilitacyjne as sr, wspolczynnikWaloryzacji } from '../src/lib/swiadczenie-rehabilitacyjne';

describe('świadczenie rehabilitacyjne', () => {
  it('6000 zł brutto: 90% przez 3 miesiące, potem 75%', () => {
    const r = sr({ brutto: 6000, poczatekL4: '2026-07-15' });
    expect(r.podstawa).toBe(5177.4);
    expect([r.dzien1, r.dzien2]).toEqual([155.32, 129.44]);
    expect([r.mies1, r.mies2]).toEqual([4659.6, 3883.2]);
    expect([r.netto1, r.netto2]).toEqual([4100.6, 3417.2]);
    expect(r.razem).toBe(48927.6);
  });
  it('daty: 182 dni zasiłku, wniosek 6 tygodni wcześniej, najwyżej 360 dni', () => {
    const r = sr({ brutto: 6000, poczatekL4: '2026-07-15' });
    expect(r.koniecZasilku).toBe('2027-01-12');
    expect(r.start).toBe('2027-01-13');
    expect(r.wniosekDo).toBe('2026-12-01');
    expect(r.najpozniejszyKoniec).toBe('2028-01-07');
  });
  it('ciąża: 100% i 270 dni zasiłku; gruźlica: 270 dni, ale 90/75%', () => {
    const c = sr({ brutto: 6000, poczatekL4: '2026-07-15', przyczyna: 'ciaza' });
    expect([c.okresZasilkowy, c.stawka1, c.stawka2]).toEqual([270, 100, 100]);
    const g = sr({ brutto: 6000, poczatekL4: '2026-07-15', przyczyna: 'gruzlica' });
    expect([g.okresZasilkowy, g.stawka1, g.stawka2]).toEqual([270, 90, 75]);
  });
  it('wypadek przy pracy 100%, wypadek w drodze 90/75%', () => {
    expect(sr({ brutto: 6000, poczatekL4: '2026-07-15', przyczyna: 'wypadek' }).stawka2).toBe(100);
    const d = sr({ brutto: 6000, poczatekL4: '2026-07-15', przyczyna: 'droga' });
    expect([d.stawka1, d.stawka2]).toEqual([90, 75]);
  });
  it('waloryzacja: IV kw. 2026 +0,4%, I kw. 2027 bez zmian, dalej nieznana', () => {
    expect(wspolczynnikWaloryzacji('2026-12-31')).toEqual({ mnoznik: 1.004, znany: true });
    expect(wspolczynnikWaloryzacji('2027-01-01')).toEqual({ mnoznik: 1, znany: true });
    expect(wspolczynnikWaloryzacji('2027-04-01')).toEqual({ mnoznik: 1, znany: false });
  });
  it('po końcu umowy podstawa najwyżej 9317,01 zł', () => {
    const r = sr({ brutto: 15000, poczatekL4: '2026-07-15', poUmowie: true });
    expect(r.podstawa).toBe(9317.01);
    expect(r.obcieta).toBe(true);
    expect(sr({ brutto: 15000, poczatekL4: '2026-07-15' }).podstawa).toBe(12943.5);
  });
  it('pełny etat: podstawa nie niższa niż płaca minimalna minus 13,71%', () => {
    const r = sr({ brutto: 4806, poczatekL4: '2026-07-15', placaMinimalna: 4950 });
    expect(r.podstawa).toBe(4271.35);
    expect([r.mies1, r.mies2]).toEqual([3844.2, 3203.7]);
  });
  it('krótsze przyznanie: 2 miesiące w całości po 90%', () => {
    const r = sr({ brutto: 6000, poczatekL4: '2026-07-15', miesiace: 2 });
    expect([r.dni1, r.dni2]).toEqual([60, 0]);
    expect(r.koniec).toBe('2027-03-13');
  });
});

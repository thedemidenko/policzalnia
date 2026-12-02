import { describe, expect, it } from 'vitest';
import { dniKalendarzowe, dniWolneWLimicie, obliczZasilekOpiekunczy } from '../src/lib/zasilek-opiekunczy';

describe('kwota zasiłku – 80% podstawy (art. 35), podstawa − 13,71%', () => {
  it('6000 zł brutto: podstawa 5177,40, za dzień 138,06 zł, 5 dni = 690,30 zł', () => {
    const w = obliczZasilekOpiekunczy({ forma: 'uop', brutto: 6000, dni: 5, opieka: 'dziecko' });
    expect(w.podstawa).toBe(5177.4);
    expect(w.stawkaDzienna).toBe(138.06);
    expect(w.zasilek).toBe(690.3);
    expect(w.zaliczka).toBe(83);
    expect(w.netto).toBe(607.3);
  });
  it('pensja maleje o 1/30 za każdy dzień zasiłku (§ 11 rozporządzenia): 6000 zł × 5/30 = 1000 zł', () => {
    expect(obliczZasilekOpiekunczy({ forma: 'uop', brutto: 6000, dni: 5, opieka: 'dziecko' }).potraceniePensji).toBe(1000);
  });
  it('strata na rękę jest mniejsza niż różnica brutto – zasiłek bez składek', () => {
    const w = obliczZasilekOpiekunczy({ forma: 'uop', brutto: 6000, dni: 5, opieka: 'dziecko', rok: 2026 });
    expect(w.strataNetto).toBeGreaterThan(0);
    expect(w.strataNetto).toBeLessThan(200);
  });
  it('zlecenie i JDG – bez porównania z pensją', () => {
    const w = obliczZasilekOpiekunczy({ forma: 'jdg', brutto: 5000, dni: 10, opieka: 'rodzina' });
    expect(w.potraceniePensji).toBeUndefined();
    expect(w.stawkaDzienna).toBe(r(5000));
  });
});
const r = (b: number) => Math.round(Math.round(b * 0.8629 / 30 * 100) / 100 * 0.8 * 100) / 100;

describe('limity dni (art. 33)', () => {
  it('60 dni na dzieci do 8/14 lat, 30 na dziecko z orzeczeniem 14–18, 14 na innych członków rodziny', () => {
    expect(dniWolneWLimicie('dziecko')).toBe(60);
    expect(dniWolneWLimicie('niepelnosprawne')).toBe(30);
    expect(dniWolneWLimicie('rodzina')).toBe(14);
  });
  it('wspólna pula 60 dni – dni na rodzinę zmniejszają pulę na dzieci', () => {
    expect(dniWolneWLimicie('dziecko', { dziecko: 50, rodzina: 6 })).toBe(4);
    expect(dniWolneWLimicie('rodzina', { dziecko: 50 })).toBe(10);
  });
  it('bez dzieci do 14 lat – łącznie 30 dni na dziecko z orzeczeniem i rodzinę', () => {
    expect(dniWolneWLimicie('rodzina', { niepelnosprawne: 20 }, false)).toBe(10);
    expect(dniWolneWLimicie('rodzina', { niepelnosprawne: 20 }, true)).toBe(14);
  });
  it('dni ponad limit nie są płatne', () => {
    const w = obliczZasilekOpiekunczy({ forma: 'uop', brutto: 6000, dni: 20, opieka: 'rodzina' });
    expect(w.dniPlatne).toBe(14);
    expect(w.dniPonadLimit).toBe(6);
  });
});

describe('dni kalendarzowe', () => {
  it('piątek–poniedziałek to 4 dni zasiłku, w tym 2 weekendowe', () => {
    expect(dniKalendarzowe('2027-01-15', '2027-01-18')).toEqual({ dni: 4, weekendowe: 2 });
  });
  it('błędny zakres', () => expect(dniKalendarzowe('2027-01-18', '2027-01-15').dni).toBe(0));
});

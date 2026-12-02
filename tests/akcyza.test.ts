import { describe, expect, it } from 'vitest';
import { obliczAkcyze, stawkaAkcyzy } from '../src/lib/akcyza';

describe('stawki (art. 105, 109a, 163a)', () => {
  it('spalinowy: 3,1% do 2000 cm³, 18,6% powyżej', () => {
    expect(stawkaAkcyzy('spalinowy', 2000).stawka).toBe(0.031);
    expect(stawkaAkcyzy('spalinowy', 2001).stawka).toBe(0.186);
  });
  it('hybryda bez wtyczki: 1,55% do 2000, 9,3% do 3500, 18,6% powyżej', () => {
    expect([1800, 2500, 3600].map((p) => stawkaAkcyzy('hev', p).stawka)).toEqual([0.0155, 0.093, 0.186]);
  });
  it('plug-in: 0% do 2000 cm³ do końca 2029, potem 3,1%; 9,3% do 3500', () => {
    expect(stawkaAkcyzy('phev', 1998, '2029-12-31').stawka).toBe(0);
    expect(stawkaAkcyzy('phev', 1998, '2030-01-01').stawka).toBe(0.031);
    expect(stawkaAkcyzy('phev', 2995).stawka).toBe(0.093);
  });
  it('elektryk – zwolniony', () => expect(stawkaAkcyzy('ev', 0).zwolnienie).not.toBeNull());
});

describe('kwota i terminy', () => {
  it('auto za 12 500 € po kursie 4,2711, 1.6 benzyna: podstawa 53 389 zł, akcyza 1655 zł', () => {
    const w = obliczAkcyze({ cena: 12500, kurs: 4.2711, naped: 'spalinowy', pojemnosc: 1598, data: '2027-03-01' });
    expect(w.podstawa).toBe(53389);
    expect(w.akcyza).toBe(1655);
    expect(w.deklaracja).toBe('2027-03-15');
    expect(w.zaplata).toBe('2027-03-31');
  });
  it('3.0 diesel za 80 000 zł – 18,6% = 14 880 zł', () => expect(obliczAkcyze({ cena: 80000, naped: 'spalinowy', pojemnosc: 2993 }).akcyza).toBe(14880));
});

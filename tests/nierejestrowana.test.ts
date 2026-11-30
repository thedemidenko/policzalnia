import { describe, expect, it } from 'vitest';
import { limitKwartalny, podatekNierejestrowana, sprawdzKwartal } from '../src/lib/nierejestrowana';

describe('działalność nierejestrowana – limit 225% płacy minimalnej na kwartał', () => {
  it('2026: 225% × 4806 zł = 10 813,50 zł; 2027: 225% × 4950 zł = 11 137,50 zł', () => {
    expect(limitKwartalny(2026)).toBe(10813.5);
    expect(limitKwartalny(2027)).toBe(11137.5);
  });
  it('przekroczenie liczone narastająco w kwartale', () => {
    expect(sprawdzKwartal(2027, [3000, 4000, 4000]).przekroczenie).toBe(-1);
    expect(sprawdzKwartal(2027, [3000, 4000, 4137.5]).przekroczenie).toBe(-1); // równo limit – OK
    expect(sprawdzKwartal(2027, [3000, 4000, 4137.51]).przekroczenie).toBe(2);
    expect(sprawdzKwartal(2027, [12000, 0, 0]).przekroczenie).toBe(0);
  });
});

describe('PIT od działalności nierejestrowanej', () => {
  it('bez innych dochodów: kwota wolna 30 000 zł', () => {
    expect(podatekNierejestrowana(2027, 25000, 'brak')).toBe(0);
    expect(podatekNierejestrowana(2027, 40000, 'brak')).toBe(1200);
  });
  it('obok etatu: 12% albo 32% od całego dochodu', () => {
    expect(podatekNierejestrowana(2027, 25000, 'prog12')).toBe(3000);
    expect(podatekNierejestrowana(2027, 25000, 'prog32')).toBe(8000);
  });
});

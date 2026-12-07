import { describe, it, expect } from 'vitest';
import { podatekZfss } from '../src/lib/wczasy-pod-grusza';

describe('wczasy pod gruszą – podatek', () => {
  it('do 1000 zł bez podatku', () => {
    const w = podatekZfss({ kwota: 800 });
    expect(w).toMatchObject({ zwolnione: 800, opodatkowane: 0, podatek: 0, naReke: 800, zostaje: 200 });
  });
  it('nadwyżka ponad 1000 zł – 12%', () => {
    const w = podatekZfss({ kwota: 2000 });
    expect(w).toMatchObject({ zwolnione: 1000, opodatkowane: 1000, podatek: 120, naReke: 1880, zostaje: 0 });
  });
  it('limit zużyty wcześniej w roku', () => {
    const w = podatekZfss({ kwota: 1500, wczesniej: 600 });
    expect(w).toMatchObject({ zwolnione: 400, opodatkowane: 1100, podatek: 132 });
  });
  it('stawka 32%', () => {
    expect(podatekZfss({ kwota: 2000, stawka: 0.32 }).podatek).toBe(320);
  });
  it('bon – opodatkowany w całości, nie zużywa limitu', () => {
    const w = podatekZfss({ kwota: 2000, forma: 'bon' });
    expect(w).toMatchObject({ zwolnione: 0, opodatkowane: 2000, podatek: 240, naReke: 1760, zostaje: 1000 });
  });
  it('kolonia dziecka – bez limitu', () => {
    const w = podatekZfss({ kwota: 3000, forma: 'kolonia', wczesniej: 1000 });
    expect(w).toMatchObject({ zwolnione: 3000, podatek: 0, naReke: 3000 });
  });
  it('emeryt – 4500 zł, nadwyżka 10%', () => {
    expect(podatekZfss({ kwota: 2000, osoba: 'emeryt' })).toMatchObject({ zwolnione: 2000, podatek: 0, zostaje: 2500 });
    expect(podatekZfss({ kwota: 2000, osoba: 'emeryt', wczesniej: 4000 })).toMatchObject({ zwolnione: 500, opodatkowane: 1500, podatek: 150, naReke: 1850 });
  });
});
